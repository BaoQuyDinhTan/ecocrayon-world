import type { CameraResult } from '../../game/types'
import { clampCamera } from './clampCamera'

/** Time constants for the distance transitions, in seconds. */
export const ZOOM_IN_TAU = 0.1
export const ZOOM_OUT_TAU = 0.4

export interface CameraDistanceStep {
  /** Rendered spring-arm length. */
  distance: number
  /** Ladder result for this frame; hides the avatar before the arm arrives. */
  ladder: CameraResult
}

/** Exponential approach to `target`; faster when pulling in than extending. */
function damp(current: number, target: number, dt: number): number {
  if (dt <= 0) return current
  const tau = target < current ? ZOOM_IN_TAU : ZOOM_OUT_TAU
  return current + (target - current) * (1 - Math.exp(-dt / tau))
}

/**
 * Advance the rendered camera distance by one frame.
 *
 * The ladder is computed directly from the user's desired distance and the
 * raycast hit, then the rendered distance approaches that single target with
 * the spec's ≈0.1 s inward / ≈0.4 s outward damping. Reduced motion snaps the
 * rendered distance to the ladder target.
 *
 * The only hard cap is the actual raycast hit, never the ladder target: it may
 * stop the arm instantaneously so a closing wall cannot be penetrated, but it
 * does not otherwise shorten a damped pull-in. An infinite hit means no cap;
 * a non-finite/NaN hit uses the ladder's safe pivot result.
 */
export function stepCameraDistance(
  previousDistance: number,
  desired: number,
  hit: number,
  dt: number,
  reducedMotion: boolean,
): CameraDistanceStep {
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0
  const ladder = clampCamera(desired, hit)
  const damped = reducedMotion ? ladder.distance : damp(previousDistance, ladder.distance, step)
  const hitCap = hit === Infinity
    ? Infinity
    : Number.isFinite(hit)
      ? Math.max(0, hit)
      : ladder.distance

  return {
    distance: Math.min(damped, hitCap),
    ladder,
  }
}
