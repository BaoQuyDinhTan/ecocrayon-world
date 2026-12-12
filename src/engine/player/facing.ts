const FACING_TAU = 0.09

/** Ease the displayed heading toward the velocity heading along the shortest arc. */
export function easeFacing(yaw: number, target: number, dt: number, reducedMotion: boolean): number {
  if (reducedMotion) return target
  if (!Number.isFinite(dt) || dt <= 0) return yaw
  const difference = target - yaw
  const turn = Math.atan2(Math.sin(difference), Math.cos(difference))
  return yaw + turn * (1 - Math.exp(-dt / FACING_TAU))
}
