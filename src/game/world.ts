import { ZONES, isZoneId } from './data/zones'
import type { SaveState, Vec3, ZoneId } from './types'

export { entryFor } from './data/zones'

/** A physical interact point in the village, tagged with the zone it opens. */
export interface TriggerPoint {
  zone: ZoneId
  x: number
  z: number
}

/** A ground position; `y` is optional because most callers only know x/z. */
export interface GroundPoint {
  x: number
  z: number
  y?: number
}

type SceneId = SaveState['world']['sceneId']

const HALF_ANGLE_EPSILON = 1e-9

function isSceneId(value: unknown): value is SceneId {
  return value === 'village' || value === 'factory'
}

function isGroundPoint(value: unknown): value is GroundPoint {
  if (typeof value !== 'object' || value === null) return false
  const point = value as Partial<GroundPoint>
  return (
    typeof point.x === 'number' &&
    Number.isFinite(point.x) &&
    typeof point.z === 'number' &&
    Number.isFinite(point.z) &&
    (point.y === undefined || (typeof point.y === 'number' && Number.isFinite(point.y)))
  )
}

function writePosition(state: SaveState, sceneId: SceneId, point: GroundPoint): SaveState {
  const position: Vec3 = { x: point.x, y: point.y ?? 0, z: point.z }
  const positions = sceneId === 'village'
    ? { ...state.world.positions, village: position }
    : { ...state.world.positions, factory: position }
  return { ...state, world: { ...state.world, positions } }
}

/** The plaza is always walkable; every other zone is gated by `unlockedZones`. */
export function isUnlocked(state: SaveState, zone: ZoneId): boolean {
  if (zone === 'plaza') return true
  return isZoneId(zone) && state.world.unlockedZones.includes(zone)
}

/** Adds a zone to the monotonic unlock list; a repeated or invalid zone is a no-op. */
export function unlockZone(state: SaveState, zone: ZoneId): SaveState {
  if (!isZoneId(zone) || state.world.unlockedZones.includes(zone)) return state
  return {
    ...state,
    world: {
      ...state.world,
      unlockedZones: [...state.world.unlockedZones, zone],
    },
  }
}

/**
 * Nearest trigger within `maxDist` and inside a 90° facing cone (half-angle
 * `halfAngle`) whose direction is `yaw` (yaw 0 = +Z, matching `stepPlayer`).
 * Ties keep the first trigger in input order; behind-the-player is rejected.
 */
export function nearestTrigger(
  pos: { x: number; z: number },
  yaw: number,
  triggers: readonly TriggerPoint[],
  maxDist = 2.2,
  halfAngle = Math.PI / 4,
): ZoneId | null {
  if (!Number.isFinite(pos.x) || !Number.isFinite(pos.z) || !Number.isFinite(yaw)) return null

  let nearest: ZoneId | null = null
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const trigger of triggers) {
    if (!isZoneId(trigger.zone)) continue
    const dx = trigger.x - pos.x
    const dz = trigger.z - pos.z
    const distance = Math.hypot(dx, dz)
    if (!Number.isFinite(distance) || distance > maxDist || distance >= nearestDistance) continue

    if (distance > 0) {
      const delta = Math.atan2(dx, dz) - yaw
      const facing = Math.atan2(Math.sin(delta), Math.cos(delta))
      if (Math.abs(facing) > halfAngle + HALF_ANGLE_EPSILON) continue
    }

    nearest = trigger.zone
    nearestDistance = distance
  }

  return nearest
}

/**
 * Pure zone entry. Records `fromPos` for the current scene first, then switches
 * scenes only for `entryFor(zone) === 'scene'`; the destination spawn defaults
 * to that scene's saved position. Quest, unlocks, inventory, progress, and
 * rewards are never touched. Callers gate locked zones before writing.
 */
export function enterZone(
  state: SaveState,
  zone: ZoneId,
  fromPos: GroundPoint,
  spawn?: GroundPoint,
): SaveState {
  if (!isZoneId(zone) || !isGroundPoint(fromPos)) return state
  if (spawn !== undefined && !isGroundPoint(spawn)) return state

  const positioned = writePosition(state, state.world.sceneId, fromPos)
  const data = ZONES[zone]
  if (data.entry !== 'scene' || data.scene === undefined) return positioned

  const destination = spawn ?? positioned.world.positions[data.scene]
  const switched: SaveState = {
    ...positioned,
    world: { ...positioned.world, sceneId: data.scene },
  }
  return writePosition(switched, data.scene, destination)
}

/** Pure scene exit: record the exited scene's position, then return to the village. */
export function exitZone(state: SaveState, sceneId: SceneId, pos: GroundPoint): SaveState {
  if (!isSceneId(sceneId) || !isGroundPoint(pos)) return state
  const positioned = writePosition(state, sceneId, pos)
  return { ...positioned, world: { ...positioned.world, sceneId: 'village' } }
}

/**
 * Pure scene switch that records the current scene's position first and reuses
 * the destination scene's saved position. Invalid input is a no-op.
 */
export function setScene(state: SaveState, sceneId: SceneId, pos: GroundPoint): SaveState {
  if (!isSceneId(sceneId) || !isGroundPoint(pos)) return state
  const positioned = writePosition(state, state.world.sceneId, pos)
  return { ...positioned, world: { ...positioned.world, sceneId } }
}

/**
 * Pure restore of a captured scene and ground pose. Unlike `setScene`, the
 * current scene's position is not recorded: the captured pose is authoritative,
 * which is what practice exit needs. Invalid input is a no-op.
 */
export function restoreScene(state: SaveState, sceneId: SceneId, pos: GroundPoint): SaveState {
  if (!isSceneId(sceneId) || !isGroundPoint(pos)) return state
  const switched: SaveState = { ...state, world: { ...state.world, sceneId } }
  return writePosition(switched, sceneId, pos)
}
