import type { CameraResult } from '../../game/types'

/**
 * Map the distance to the nearest camera blocker onto the spec §6 ladder.
 *
 * `hit` is the raycast distance from the pivot; `Infinity` means nothing was
 * hit. The returned distance is never beyond `hit`: the third-person rung
 * leaves a 0.3 m skin, the close rung 0.1 m, and the final rungs sit at or
 * inside the hit so the camera can never enter geometry.
 */
export function clampCamera(desired: number, hit: number): CameraResult {
  if (hit >= 1.5) {
    return { distance: Math.min(desired, hit - 0.3), hidePlayer: false, mode: 'third' }
  }
  if (hit >= 0.9) {
    return { distance: Math.max(hit - 0.1, 0.4), hidePlayer: false, mode: 'close' }
  }
  if (hit >= 0.4) {
    return { distance: 0.4, hidePlayer: true, mode: 'close' }
  }
  if (hit >= 0.15) {
    return { distance: 0.15, hidePlayer: true, mode: 'first' }
  }
  // Also the safe fallback for a non-finite hit (NaN): stay at the pivot.
  return { distance: 0, hidePlayer: true, mode: 'first' }
}

/**
 * Keep the rendered camera above the ground floor. Non-finite values (NaN,
 * ±Infinity) collapse to the floor so a bad camera solve can never render a
 * NaN transform.
 */
export function clampCameraHeight(y: number): number {
  if (!Number.isFinite(y)) return 0.4
  return Math.max(0.4, y)
}
