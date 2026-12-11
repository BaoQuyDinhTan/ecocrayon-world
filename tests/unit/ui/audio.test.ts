// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { clampVolume, playSfx, type SfxId } from '../../../src/lib/audio'

afterEach(() => vi.unstubAllGlobals())

it.each([[-1, 0], [2, 1], [0.4, 0.4], [NaN, 0], [Infinity, 0]])('clamps %s to %s', (volume, expected) => {
  expect(clampVolume(volume)).toBe(expected)
})

it.each([{ muted: true, volume: 1 }, { muted: false, volume: 0 }])('does not create audio with %j', (settings) => {
  const createContext = vi.fn(class {})
  vi.stubGlobal('AudioContext', createContext)
  playSfx('click', settings)
  expect(createContext).not.toHaveBeenCalled()
})

it('is safe when Web Audio is unavailable', () => {
  vi.stubGlobal('AudioContext', undefined)
  expect(() => playSfx('click', { muted: false, volume: 1 })).not.toThrow()
})

it('lazily schedules an oscillator for each of the five effects', () => {
  const frequency = vi.fn()
  const peakGain = vi.fn()
  const stop = vi.fn()
  const start = vi.fn()
  const createContext = vi.fn()
  class TestAudioContext {
    currentTime = 1
    state = 'running'
    destination = {}
    constructor() {
      createContext()
    }
    createOscillator() {
      return { frequency: { setValueAtTime: frequency }, connect: vi.fn(), start, stop }
    }
    createGain() {
      return { gain: { setValueAtTime: peakGain, linearRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    }
  }
  vi.stubGlobal('AudioContext', TestAudioContext)
  const ids: SfxId[] = ['click', 'correct', 'wrong', 'harvest', 'stamp']
  for (const id of ids) playSfx(id, { muted: false, volume: 2 })
  expect(createContext).toHaveBeenCalledTimes(1)
  expect(new Set(frequency.mock.calls.map(([pitch]) => pitch)).size).toBe(5)
  expect(peakGain).toHaveBeenCalledWith(0.12, 1)
  expect(start).toHaveBeenCalledTimes(5)
  expect(stop).toHaveBeenCalledTimes(5)
})
