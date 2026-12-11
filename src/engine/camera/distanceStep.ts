import type { CameraResult } from '../../game/types'
import { clampCamera } from './clampCamera'

/** Time constants for the distance transitions, in seconds. */
export const ZOOM_IN_TAU = 0.1
export const ZOOM_OUT_TAU = 0.4

export interface CameraDistanceState {
  /** Damped user-controlled zoom distance. */
  smoothedDesired: number
  /** Rendered spring-arm length. */
  distance: number
}

export interface CameraDistanceStep extends CameraDistanceState {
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
 * Advance the two-stage camera distance by one frame.
 *
 * 1. The user's desired distance (wheel/keyboard) is smoothed itself, so a
 *    wheel zoom is a ~0.1 s pull-in or ~0.4 s push-out even when the ladder's
 *    own rung changes.
 * 2. The ladder target is computed from that smoothed desired distance and the
 *    raycast hit.
 * 3. The rendered distance is damped toward the ladder target with the same
 *    time constants.
 *
 * The only hard cap is the actual raycast hit, never the ladder target: a
 * closing wall may shorten the arm faster than the damping, but the camera can
 * never pass the wall. Reduced motion snaps both stages to their targets.
 */
export function stepCameraDistance(
  previous: CameraDistanceState,
  desired: number,
  hit: number,
  dt: number,
  reducedMotion: boolean,
): CameraDistanceStep {
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0
  const smoothedDesired = reducedMotion
    ? desired
    : damp(previous.smoothedDesired, desired, step)
  const ladder = clampCamera(smoothedDesired, hit)
  const damped = reducedMotion
    ? ladder.distance
    : damp(previous.distance, ladder.distance, step)
  const hitCap = Number.isFinite(hit) ? Math.max(0, hit) : Infinity

  return {
    smoothedDesired,
    distance: Math.min(damped, hitCap),
    ladder,
  }
}
