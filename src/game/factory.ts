import { FACTORY_STEP_ORDER } from './invariants'
import { awardAll } from './rewards'
import type { FactoryStepId, SaveState } from './types'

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

/** Wall slab thickness; inner faces sit half a thickness inside the bounds. */
export const FACTORY_WALL_THICKNESS = 0.3

/** Stand footprint half extents, shared by collision, camera and render. */
export const FACTORY_STATION_HALF_WIDTH = 0.65
export const FACTORY_STATION_HALF_DEPTH = 0.5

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

/** The next step the fixed process prefix accepts, or null when complete. */
export function nextStep(state: SaveState): FactoryStepId | null {
  return FACTORY_STEP_ORDER[state.progress.factoryStepsDone.length] ?? null
}

/**
 * Rollout gate for stations whose E action is wired. Every station in the
 * frozen process is interactive; the sensor and the HUD share this list so a
 * current station never offers a dead E action. It aliases the normative
 * order itself, which its owner freezes, so there is no second list that could
 * drift.
 */
export const FACTORY_INTERACTIVE_STEPS: readonly FactoryStepId[] = FACTORY_STEP_ORDER

export function isFactoryStepInteractive(step: FactoryStepId): boolean {
  return FACTORY_INTERACTIVE_STEPS.includes(step)
}

/** Transient UI state a station may inspect; never part of `SaveState`. */
export interface FactoryUiState {
  colour: string | null
}

/**
 * Whether a station may accept the E press. Station 6 needs a wax colour that
 * the session owns ephemerally; every other station starts unconditionally.
 */
export function canStartStation(step: FactoryStepId, ui: FactoryUiState): boolean {
  return step === 'mix' ? ui.colour !== null : true
}

/**
 * Advance the factory prefix by one completed step. Only the next step in the
 * normative order is accepted; a skipped or duplicate step returns the same
 * state reference. `receive` requires and consumes the carrot in this one
 * transition (INV4).
 *
 * `pack` is the single owner of the hand-off: it grants the crayon box, the
 * maker badge, and their stars once. The box is then set explicitly so a
 * practice replay whose ledger already holds the grant still shows it.
 */
export function applyFactoryStep(state: SaveState, step: FactoryStepId): SaveState {
  if (step !== nextStep(state)) return state
  if (step === 'receive' && state.inventory.carrots !== 1) return state

  const advanced: SaveState = {
    ...state,
    inventory: step === 'receive'
      ? { ...state.inventory, carrots: 0 }
      : state.inventory,
    progress: {
      ...state.progress,
      factoryStepsDone: [...state.progress.factoryStepsDone, step],
    },
  }
  if (step !== 'pack') return advanced

  const granted = awardAll(advanced, ['item.crayonbox', 'badge.maker'])
  return {
    ...granted,
    inventory: { ...granted.inventory, crayonBoxes: 1 },
  }
}

export type FactoryStepStatus = 'done' | 'current' | 'upcoming'

/** Presentation status for one station under the fixed process prefix. */
export function factoryStepStatus(state: SaveState, step: FactoryStepId): FactoryStepStatus {
  if (state.progress.factoryStepsDone.includes(step)) return 'done'
  return nextStep(state) === step ? 'current' : 'upcoming'
}
