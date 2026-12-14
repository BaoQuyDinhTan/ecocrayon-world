import type { WalkableSurface } from './modelTypes'

/**
 * Derived vertical traversal constants (Stage 11 spec §2.5). The player has no
 * jump, gravity or slope physics: walkable surfaces lift and settle the feet,
 * and the saved ground pose stays flat.
 */

export const PLAYER_HEIGHT = 1.7
export const MAX_STEP_UP = 0.3
export const MAX_STEP_DOWN = 0.5

/** The footprint radius used to sample surfaces under the player circle. */
export const SURFACE_SAMPLE_RADIUS = 0.4

const EPSILON = 1e-9

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function overlapsFootprint(surface: WalkableSurface, x: number, z: number): boolean {
  const dx = Math.max(Math.abs(x - surface.shape.x) - surface.shape.hw, 0)
  const dz = Math.max(Math.abs(z - surface.shape.z) - surface.shape.hd, 0)
  return Math.hypot(dx, dz) <= SURFACE_SAMPLE_RADIUS + EPSILON
}

/**
 * The feet height supported at `(x, z)` for a player whose current feet are at
 * `currentY`. Candidates are surfaces under the footprint whose top is at most
 * one `MAX_STEP_UP` above the feet; the highest wins. Walking off a drop larger
 * than `MAX_STEP_DOWN` settles to the ground rather than floating.
 */
export function surfaceHeightAt(
  x: number,
  z: number,
  surfaces: readonly WalkableSurface[],
  currentY: number,
): number {
  const pointX = finiteOrZero(x)
  const pointZ = finiteOrZero(z)
  const feet = finiteOrZero(currentY)
  const ceiling = feet + MAX_STEP_UP

  let best = 0
  for (const surface of surfaces) {
    if (!Number.isFinite(surface.top)) continue
    if (surface.top > ceiling + EPSILON) continue
    if (surface.top <= best) continue
    if (!overlapsFootprint(surface, pointX, pointZ)) continue
    best = surface.top
  }

  // There is no fall animation: even a drop beyond MAX_STEP_DOWN snaps to the
  // highest lower surface under the footprint, or to the ground when none is.
  return Math.max(0, best)
}
