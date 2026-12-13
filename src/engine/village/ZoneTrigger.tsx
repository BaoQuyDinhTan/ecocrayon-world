import { useFrame } from '@react-three/fiber'
import { useEffect } from 'react'
import { applyActiveEvent, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { isPanelZone } from '../../game/data/zones'
import { gardenActionFor, type GardenAction, type GardenPoint } from '../../game/garden'
import { activeSave, isCompletedZone } from '../../game/practice'
import {
  isUnlocked,
  nearestTrigger,
  type TriggerPoint,
} from '../../game/world'
import { consumeInteract, getPlayerPose } from '../player/pose'
import {
  GARDEN_BED,
  GARDEN_CAN,
  GARDEN_INTERACT_HALF_ANGLE,
  GARDEN_INTERACT_RANGE,
} from './gardenPoints'

/**
 * Task 10 trigger points sit on the actual door/gate faces rather than at the
 * standing anchors, so the pill is reachable at the door itself. Player
 * collision keeps the body 0.4 m off each face, which stays well inside 2.2 m;
 * turning away from the face puts the trigger behind the 90° cone.
 *
 * Derived from `HERO_FOOTPRINTS` (see `worldLayout.ts`):
 * - school: south face z = −17 + 2.5 = −14.5, centred on x = 0
 * - factory: north face z = 15 − 3 = 12, door centred on x = 14
 * - studio: north face z = 15 − 3 = 12, door centred on x = −14
 * - gallery: east face x = −16.5 + 3.5 = −13, door centre z = −3 + 1.9 = −1.1
 * - garden: gate gap at x = 12, centred on z = −3
 *
 * Coordinates live here (engine) so `game/` never imports the layout.
 */
const ZONE_TRIGGERS: readonly TriggerPoint[] = [
  { zone: 'school', x: 0, z: -14.5 },
  { zone: 'garden', x: 12, z: -3 },
  { zone: 'factory', x: 14, z: 12 },
  { zone: 'studio', x: -14, z: 12 },
  { zone: 'gallery', x: -13, z: -1.1 },
]

/**
 * The garden's two interact points, on the soil bed and beside the can. They
 * share the zone trigger's reach and facing cone, and stay in the engine so
 * `game/` never imports the layout.
 */
interface GardenInteractPoint {
  at: GardenPoint
  x: number
  z: number
}

const GARDEN_POINTS: readonly GardenInteractPoint[] = [
  { at: 'bed', ...GARDEN_BED },
  { at: 'can', ...GARDEN_CAN },
]

const GARDEN_EVENTS = {
  plant: 'PLANTED',
  water: 'WATERED',
  harvest: 'HARVESTED',
} as const satisfies Record<GardenAction, 'PLANTED' | 'WATERED' | 'HARVESTED'>

const INTERACT_ANGLE_EPSILON = 1e-9
// Point-blank interaction ignores facing: the avatar can stand on a garden
// point, where the direction to it is unstable and a 90° cone would hide the
// prompt. Zone doors keep the strict cone through `nearestTrigger`.
const POINT_BLANK_RANGE = 0.6

/** Distance to an interact point, or null outside range or the facing cone. */
function interactDistance(
  pose: { x: number; z: number; yaw: number },
  point: GardenInteractPoint,
): number | null {
  if (!Number.isFinite(pose.x) || !Number.isFinite(pose.z) || !Number.isFinite(pose.yaw)) {
    return null
  }
  const dx = point.x - pose.x
  const dz = point.z - pose.z
  const distance = Math.hypot(dx, dz)
  if (!Number.isFinite(distance) || distance > GARDEN_INTERACT_RANGE) return null
  if (distance <= POINT_BLANK_RANGE) return distance
  const delta = Math.atan2(dx, dz) - pose.yaw
  const facing = Math.atan2(Math.sin(delta), Math.cos(delta))
  if (Math.abs(facing) > GARDEN_INTERACT_HALF_ANGLE + INTERACT_ANGLE_EPSILON) return null
  return distance
}

/** The action of the nearest in-range garden point that the active save offers. */
function nearestGardenAction(
  save: Parameters<typeof gardenActionFor>[0],
  pose: { x: number; z: number; yaw: number },
): GardenAction | null {
  let action: GardenAction | null = null
  let nearestDistance = Number.POSITIVE_INFINITY
  for (const point of GARDEN_POINTS) {
    const distance = interactDistance(pose, point)
    if (distance === null || distance >= nearestDistance) continue
    const offered = gardenActionFor(save, point.at)
    if (offered === null) continue
    action = offered
    nearestDistance = distance
  }
  return action
}

/**
 * Per-frame proximity sensor. It publishes the nearest zone through the
 * change-only session action, consumes clean interaction edges, and dispatches without
 * ever touching React state or writing a locked zone's durable save.
 */
export function ZoneTrigger() {
  useEffect(() => {
    consumeInteract()
    // A panel can open and close while the frame loop is frozen. Discard
    // edges at the transition itself rather than waiting for another frame.
    const unsubscribeSession = useSession.subscribe((next, previous) => {
      if (next.panel !== previous.panel || next.mode !== previous.mode || next.frameloop !== previous.frameloop) {
        consumeInteract()
      }
    })
    const unsubscribeGame = useGame.subscribe((next, previous) => {
      if (next.state.world.sceneId !== previous.state.world.sceneId) {
        consumeInteract()
        useSession.getState().setNearbyGarden(null)
      }
    })
    window.addEventListener('blur', consumeInteract)
    return () => {
      window.removeEventListener('blur', consumeInteract)
      unsubscribeSession()
      unsubscribeGame()
      consumeInteract()
      useSession.getState().setNearbyZone(null)
      useSession.getState().setNearbyGarden(null)
    }
  }, [])

  useFrame(() => {
    const interact = consumeInteract()
    const session = useSession.getState()
    const save = useGame.getState().state
    const active = session.panel === null &&
      session.frameloop === 'always' && save.world.sceneId === 'village'
    if (!active) {
      // Both setters are change-only, so this never writes on steady frames.
      session.setNearbyZone(null)
      session.setNearbyGarden(null)
      return
    }

    const pose = getPlayerPose()
    const garden = nearestGardenAction(activeSave(session, save), pose)
    // Doors stay quest-only; garden points work in quest and practice.
    const nearby = session.mode === 'quest' ? nearestTrigger(pose, pose.yaw, ZONE_TRIGGERS) : null
    session.setNearbyZone(nearby)
    session.setNearbyGarden(garden)

    if (garden !== null) {
      if (interact) applyActiveEvent({ type: GARDEN_EVENTS[garden] })
      return
    }
    if (nearby === null || !interact) return

    // Locked zones are read-only: record the attempt and never write the save.
    if (!isUnlocked(save, nearby)) {
      session.noteLockedAttempt(nearby)
      return
    }

    // A completed zone offers the normal entry or an isolated practice replay.
    if (isCompletedZone(save, nearby)) {
      session.offerPractice(nearby)
      return
    }

    // Stage 2 has no factory interior yet. Keep the player in the village.
    if (isPanelZone(nearby) || nearby === 'factory') {
      session.openPanel(nearby)
    }
    // Walk zones (garden/plaza) need no key press; walking through is the entry.
  })

  return null
}
