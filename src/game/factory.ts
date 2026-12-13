import type { FactoryStepId } from './types'

/**
 * Canonical factory-room geometry (spec §6). It lives in the game layer so
 * practice can stage the factory scene without importing engine code; the
 * engine derives its colliders and camera blockers from these values.
 */

/** The walkable interior: 14 wide (x ∈ [−7, 7]) × 10 deep (z ∈ [−5, 5]). */
export const FACTORY_BOUNDS = { minX: -7, maxX: 7, minZ: -5, maxZ: 5 } as const

/** Door spawn, 0.6 inside the room and facing into it (yaw is not persisted). */
export const FACTORY_SPAWN = { x: 0, z: 4.4, yaw: Math.PI } as const

/** Door back to the village, centred in the south wall at z = 5. */
export const FACTORY_DOOR = { x: 0, z: 5 } as const

export interface FactoryStationPoint {
  id: FactoryStepId
  /** Stand centre in room space (x right, z toward the door). */
  x: number
  z: number
}

/** Eight station stands in one line on the far side of the room. */
export const FACTORY_STATIONS: readonly FactoryStationPoint[] = [
  { id: 'receive', x: -5.6, z: -3.4 },
  { id: 'wash', x: -4, z: -3.4 },
  { id: 'cut', x: -2.4, z: -3.4 },
  { id: 'dry', x: -0.8, z: -3.4 },
  { id: 'grind', x: 0.8, z: -3.4 },
  { id: 'mix', x: 2.4, z: -3.4 },
  { id: 'pour', x: 4, z: -3.4 },
  { id: 'pack', x: 5.6, z: -3.4 },
]

export const FACTORY_INTERACT_RANGE = 2.2
export const FACTORY_INTERACT_HALF_ANGLE = Math.PI / 4

export type FactoryInteraction = 'door' | FactoryStepId

export interface FactoryInteractionPoint {
  at: FactoryInteraction
  x: number
  z: number
}

export const FACTORY_INTERACTABLES: readonly FactoryInteractionPoint[] = [
  { at: 'door', ...FACTORY_DOOR },
  ...FACTORY_STATIONS.map(({ id, x, z }) => ({ at: id, x, z })),
]

const HALF_ANGLE_EPSILON = 1e-9

/**
 * Nearest door or station within the shared 2.2 m reach and 90° facing cone
 * (yaw 0 = +Z, matching `stepPlayer`). The door and station prompts keep the
 * full cone; a non-finite pose safely reports nothing.
 */
export function nearestFactoryInteraction(
  pos: { x: number; z: number },
  yaw: number,
  points: readonly FactoryInteractionPoint[] = FACTORY_INTERACTABLES,
): FactoryInteraction | null {
  if (!Number.isFinite(pos.x) || !Number.isFinite(pos.z) || !Number.isFinite(yaw)) return null

  let nearest: FactoryInteraction | null = null
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const point of points) {
    const dx = point.x - pos.x
    const dz = point.z - pos.z
    const distance = Math.hypot(dx, dz)
    if (!Number.isFinite(distance) || distance > FACTORY_INTERACT_RANGE || distance >= nearestDistance) continue

    if (distance > 0) {
      const delta = Math.atan2(dx, dz) - yaw
      const facing = Math.atan2(Math.sin(delta), Math.cos(delta))
      if (Math.abs(facing) > FACTORY_INTERACT_HALF_ANGLE + HALF_ANGLE_EPSILON) continue
    }

    nearest = point.at
    nearestDistance = distance
  }

  return nearest
}
