// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  assertPaintingSize,
  encodePainting,
  isWebpDataUrl,
  PAINTING_KEY,
  prunePaintings,
  readPainting,
  writePainting,
} from '../../../src/game/paintings'
import { PAINTINGS_STORAGE_KEY } from '../../../src/game/persist'

/** A WebP data URL whose decoded payload is exactly `bytes` long. */
function webpDataUrl(bytes: number): string {
  const padding = (3 - (bytes % 3)) % 3
  const chars = Math.ceil(bytes / 3) * 4 - padding
  return `data:image/webp;base64,${'A'.repeat(chars)}${'='.repeat(padding)}`
}

function fakeCanvas(byteCounts: number[]) {
  const calls: { type: string | undefined; quality: number | undefined }[] = []
  const remaining = [...byteCounts]
  const canvas = {
    toDataURL(type?: string, quality?: number): string {
      calls.push({ type, quality })
      const bytes = remaining.shift()
      if (bytes === undefined) throw new Error('toDataURL called more than configured')
      return webpDataUrl(bytes)
    },
  }
  return { canvas, calls }
}

beforeEach(() => localStorage.clear())

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('encodePainting', () => {
  it('encodes once at the default WebP quality when the result is small enough', () => {
    const { canvas, calls } = fakeCanvas([200_000])
    const encoded = encodePainting(canvas)

    expect(encoded.bytes).toBe(200_000)
    expect(encoded.dataUrl).toBe(webpDataUrl(200_000))
    expect(calls).toEqual([{ type: 'image/webp', quality: 0.8 }])
  })

  it('re-encodes once at a lower quality and reports the reduced size', () => {
    const { canvas, calls } = fakeCanvas([600_000, 300_000])
    const encoded = encodePainting(canvas)

    expect(encoded.bytes).toBeLessThanOrEqual(400_000)
    expect(calls).toHaveLength(2)
    expect(calls[0]).toEqual({ type: 'image/webp', quality: 0.8 })
    expect(calls[1]?.type).toBe('image/webp')
    expect(calls[1]?.quality).toBeLessThan(0.8)
    expect(() => assertPaintingSize(400_001)).toThrow(/400/)
  })

  it('does not re-encode forever when the second result is still too large', () => {
    const { canvas, calls } = fakeCanvas([600_000, 600_000])
    const encoded = encodePainting(canvas)

    expect(encoded.bytes).toBe(600_000)
    expect(calls).toHaveLength(2)
  })
})

describe('painting storage', () => {
  it('uses the existing paintings key rather than the main save', () => {
    expect(PAINTING_KEY).toBe('ecocrayon-paintings-v1')
    expect(PAINTING_KEY).toBe(PAINTINGS_STORAGE_KEY)
  })

  it('validates WebP and size before touching storage', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    expect(() => writePainting('p1', 'data:image/png;base64,x', 128)).toThrow(/webp/i)
    expect(() => writePainting('p1', webpDataUrl(128), 400_001)).toThrow(/400/)
    expect(getItem).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
  })

  it('writes image data to the painting key and never the main save', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const dataUrl = webpDataUrl(128)

    writePainting('p1', dataUrl, 128)

    expect(setItem).toHaveBeenCalledWith(PAINTING_KEY, expect.any(String))
    expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
    expect(readPainting('p1')).toBe(dataUrl)
  })

  it('propagates storage errors instead of hiding a failed write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })

    expect(() => writePainting('p1', webpDataUrl(128), 128)).toThrow(/Full/)
  })

  it('tolerates missing, corrupt and non-string stored data', () => {
    expect(readPainting('p1')).toBeNull()

    localStorage.setItem(PAINTING_KEY, '{bad json')
    expect(readPainting('p1')).toBeNull()

    localStorage.setItem(PAINTING_KEY, JSON.stringify({ p1: 42 }))
    expect(readPainting('p1')).toBeNull()

    localStorage.setItem(PAINTING_KEY, JSON.stringify(['not', 'a', 'map']))
    expect(readPainting('p1')).toBeNull()
  })

  it('prunes only image data for ids that fell out of the cap', () => {
    const kept = webpDataUrl(128)
    writePainting('p0', webpDataUrl(64), 64)
    writePainting('p1', kept, 128)

    prunePaintings(['p1'])

    expect(readPainting('p0')).toBeNull()
    expect(readPainting('p1')).toBe(kept)
  })

  it('removes the painting key when nothing is kept and tolerates an absent key', () => {
    writePainting('p0', webpDataUrl(64), 64)

    prunePaintings([])
    expect(readPainting('p0')).toBeNull()
    expect(localStorage.getItem(PAINTING_KEY)).toBeNull()

    expect(() => prunePaintings(['p1'])).not.toThrow()
    localStorage.setItem(PAINTING_KEY, 'not json')
    expect(() => prunePaintings(['p1'])).not.toThrow()
  })

  it('accepts only a non-empty base64 WebP data URL', () => {
    expect(isWebpDataUrl('data:image/png;base64,x')).toBe(false)
    expect(isWebpDataUrl('data:image/webp;base64,x')).toBe(true)
    expect(isWebpDataUrl('data:image/webp;base64,')).toBe(false)
    expect(isWebpDataUrl('data:image/webp;base64,not base64!')).toBe(false)
  })
})
