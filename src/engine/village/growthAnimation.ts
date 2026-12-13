/** Shared timings and pure curves for the garden growth presentation. */
export const POP_SECONDS = 0.6
export const HARVEST_SECONDS = 0.75

export function shouldPlayHarvest(
  previousPlanted: boolean,
  planted: boolean,
  previousStage: number,
  reducedMotion: boolean,
): boolean {
  return previousPlanted && !planted && previousStage === 3 && !reducedMotion
}

/** Ease-out scale for the planted/watered pop; reduced motion snaps to 1. */
export function popScale(elapsed: number, reducedMotion: boolean): number {
  if (reducedMotion) return 1
  const clamped = Math.min(Math.max(elapsed, 0), POP_SECONDS)
  const progress = clamped / POP_SECONDS
  return 0.6 + 0.4 * (1 - (1 - progress) ** 3)
}

/** Gentle leaf sway; both axes are zero under reduced motion. */
export function swayRotation(time: number, reducedMotion: boolean): { x: number; z: number } {
  if (reducedMotion) return { x: 0, z: 0 }
  return {
    x: Math.cos(time * 1.2) * 0.012,
    z: Math.sin(time * 1.6) * 0.025,
  }
}

export interface HarvestPose {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: number
}

/**
 * The one-shot harvest arc. It travels up and to screen-right (world −X with
 * the default camera looking +Z) toward the reward HUD, shrinking slightly
 * before it hides.
 */
export function harvestPose(progress: number): HarvestPose {
  const t = Math.min(Math.max(progress, 0), 1)
  return {
    position: [-0.9 * t, 0.4 + Math.sin(Math.PI * t) * 1.35 + 0.8 * t, 0.3 * t],
    rotation: [t * 2.5, t * 4, -t * Math.PI * 0.7],
    scale: 1 - t * 0.3,
  }
}
