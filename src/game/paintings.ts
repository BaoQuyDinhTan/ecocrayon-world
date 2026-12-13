import { PAINTINGS_STORAGE_KEY } from './persist'
import type { PaintingMeta, SaveState } from './types'

/**
 * Painting images are stored as a companion map, never inside `SaveState`.
 * The main save keeps only the validated metadata.
 */
export const PAINTING_KEY = PAINTINGS_STORAGE_KEY

export const MAX_PAINTING_BYTES = 400_000
export const MAX_PAINTINGS = 2

const WEBP_PREFIX = 'data:image/webp;base64,'
const BASE64_PAYLOAD = /^[A-Za-z0-9+/]+={0,2}$/u

/** The minimal canvas surface `encodePainting` needs. */
export interface CanvasLike {
  toDataURL(type?: string, quality?: number): string
}

export interface EncodedPainting {
  dataUrl: string
  bytes: number
}

type PaintingImages = Record<string, string>

function readImages(): PaintingImages {
  try {
    const raw = localStorage.getItem(PAINTING_KEY)
    if (raw === null) return Object.create(null) as PaintingImages
    const parsed: unknown = JSON.parse(raw)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return Object.create(null) as PaintingImages
    }
    const images = Object.create(null) as PaintingImages
    for (const [id, value] of Object.entries(parsed)) {
      if (typeof value === 'string') images[id] = value
    }
    return images
  } catch {
    return Object.create(null) as PaintingImages
  }
}

function decodedByteSize(dataUrl: string): number {
  const comma = dataUrl.indexOf(',')
  if (comma < 0) return 0
  const payload = dataUrl.slice(comma + 1)
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding)
}

/** A strict WebP data URL: the exact media prefix plus non-empty base64 data. */
export function isWebpDataUrl(dataUrl: unknown): boolean {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(WEBP_PREFIX)) return false
  return BASE64_PAYLOAD.test(dataUrl.slice(WEBP_PREFIX.length))
}

/** Rejects a painted image above the 400 KB storage cap. */
export function assertPaintingSize(bytes: number): void {
  if (bytes > MAX_PAINTING_BYTES) {
    throw new Error(`Painting exceeds 400 KB (${bytes} bytes)`)
  }
}

/**
 * Encodes a canvas to WebP at `quality` (default 0.8). A result above the cap is
 * re-encoded once at a lower quality; the function never loops.
 */
export function encodePainting(canvas: CanvasLike, quality = 0.8): EncodedPainting {
  const encode = (nextQuality: number): EncodedPainting => {
    const dataUrl = canvas.toDataURL('image/webp', nextQuality)
    return { dataUrl, bytes: decodedByteSize(dataUrl) }
  }

  const first = encode(quality)
  if (first.bytes <= MAX_PAINTING_BYTES) return first

  const lower = Math.round(Math.max(0.1, quality * 0.75) * 100) / 100
  return encode(lower)
}

/**
 * Validates and writes one image under the companion key. Validation happens
 * before any storage access, and storage/quota errors are deliberately allowed
 * to reach the caller so a failed save never looks successful.
 */
export function writePainting(id: string, dataUrl: string, bytes: number): void {
  if (!isWebpDataUrl(dataUrl)) throw new Error('Painting image must be WebP')
  assertPaintingSize(bytes)

  const images = readImages()
  images[id] = dataUrl
  localStorage.setItem(PAINTING_KEY, JSON.stringify(images))
}

/** Reads a stored image, returning null for a missing or unreadable entry. */
export function readPainting(id: string): string | null {
  const value = readImages()[id]
  return typeof value === 'string' ? value : null
}

/**
 * Drops image data for ids no longer referenced by the save metadata. Corrupt
 * or absent storage is treated as empty; a real write error still propagates.
 */
export function prunePaintings(keepIds: string[]): void {
  const keep = new Set(keepIds)
  const images = readImages()
  const kept = Object.create(null) as PaintingImages
  for (const [id, dataUrl] of Object.entries(images)) {
    if (keep.has(id)) kept[id] = dataUrl
  }
  if (Object.keys(kept).length === Object.keys(images).length) return

  if (Object.keys(kept).length === 0) localStorage.removeItem(PAINTING_KEY)
  else localStorage.setItem(PAINTING_KEY, JSON.stringify(kept))
}

/**
 * Metadata-only painting update. It never awards or advances the quest, keeps at
 * most `MAX_PAINTINGS`, replaces the oldest, and treats an existing id as a
 * no-op so a repeated submission is inert.
 */
export function applyPainting(state: SaveState, meta: PaintingMeta): SaveState {
  if (state.paintings.some((painting) => painting.id === meta.id)) return state

  const entry: PaintingMeta = {
    id: meta.id,
    title: meta.title,
    createdAt: meta.createdAt,
  }
  const paintings = [...state.paintings, entry].slice(-MAX_PAINTINGS)
  return { ...state, paintings }
}
