/**
 * The dry station's 2 s bar as a pure state machine. The engine owns the timer
 * in a ref and drives it with the frame delta; keeping the rules here makes the
 * "press again during the bar" rule testable without React or three.
 */
export interface DryTimer {
  readonly phase: 'idle' | 'running' | 'complete'
  readonly elapsed: number
}

/** The bar completes after two seconds of simulated running time. */
export const DRY_SECONDS = 2

/** One frame may contribute at most this much; a background-tab spike cannot skip the bar. */
export const DRY_MAX_DT = 0.05

export function startDry(): DryTimer {
  return { phase: 'idle', elapsed: 0 }
}

/** Start an idle bar; a running or complete bar is the same object (no restart, no skip). */
export function pressDry(timer: DryTimer): DryTimer {
  if (timer.phase !== 'idle') return timer
  return { phase: 'running', elapsed: 0 }
}

/**
 * Advance a running bar by a clamped positive frame delta. Idle and complete
 * bars are returned unchanged, as is a non-positive or non-finite delta.
 */
export function tickDry(timer: DryTimer, dt: number): DryTimer {
  if (timer.phase !== 'running') return timer
  if (!Number.isFinite(dt) || dt <= 0) return timer

  const elapsed = timer.elapsed + Math.min(dt, DRY_MAX_DT)
  if (elapsed >= DRY_SECONDS) return { phase: 'complete', elapsed: DRY_SECONDS }
  return { phase: 'running', elapsed }
}

export function isDryComplete(timer: DryTimer): boolean {
  return timer.phase === 'complete'
}
