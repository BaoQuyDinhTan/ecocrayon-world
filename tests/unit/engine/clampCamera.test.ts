import { expect, it } from 'vitest'
import { clampCamera, clampCameraHeight } from '../../../src/engine/camera/clampCamera'

it.each([
  [3.5, Infinity, 3.5, false, 'third'],
  [3.5, 2.0, 1.7, false, 'third'],
  [3.5, 1.5, 1.2, false, 'third'], // inclusive top of the close rung
  [3.5, 1.2, 1.1, false, 'close'],
  [3.5, 0.9, 0.8, false, 'close'],
  [3.5, 0.7, 0.4, true, 'close'],
  [3.5, 0.4, 0.4, true, 'close'],
  [3.5, 0.3, 0.15, true, 'first'],
  [3.5, 0.15, 0.15, true, 'first'],
  [3.5, 0.149, 0, true, 'first'],
  [3.5, 0.05, 0, true, 'first'],
])('desired %s hit %s', (desired, hit, dist, hide, mode) => {
  const r = clampCamera(desired, hit)
  expect(r.distance).toBeCloseTo(dist, 2)
  expect(r.hidePlayer).toBe(hide)
  expect(r.mode).toBe(mode)
})
it('never places the camera beyond the hit', () => {
  for (const hit of [0.05, 0.1, 0.5, 2.0, 9]) {
    expect(clampCamera(3.5, hit).distance).toBeLessThanOrEqual(hit)
  }
})
it('clamps camera height to the ground floor', () => {
  expect(clampCameraHeight(0)).toBe(0.4)
  expect(clampCameraHeight(0.4)).toBe(0.4)
  expect(clampCameraHeight(1.4)).toBe(1.4)
})
it('never returns a non-finite camera height', () => {
  expect(clampCameraHeight(Number.NaN)).toBe(0.4)
  expect(clampCameraHeight(Number.POSITIVE_INFINITY)).toBe(0.4)
  expect(clampCameraHeight(Number.NEGATIVE_INFINITY)).toBe(0.4)
})
