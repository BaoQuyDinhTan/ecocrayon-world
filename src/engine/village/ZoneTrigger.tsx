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
} from '../../game/world'
import { enterFactoryFromVillage } from '../factory/enterFactory'
import { consumeInteract, getPlayerPose } from '../player/pose'
import { VILLAGE_ZONE_TRIGGERS } from './doors'
import {
  GARDEN_BED_APPROACH,
  GARDEN_CAN_APPROACH,
  GARDEN_INTERACT_HALF_ANGLE,
  GARDEN_INTERACT_RANGE,
  GARDEN_POINT_BLANK_RANGE,
} from './gardenPoints'

/**
 * The garden's two interact points: the bed's free approach edge and the free
 * spot in front of the solid can. They
 * use the zone trigger's reach and facing cone above point-blank range, and
 * stay in the engine so `game/` never imports the layout.
 */
interface GardenInteractPoint {
  at: GardenPoint
  x: number
  z: number
}

// The bed is solid, so its trigger sits at the free approach edge while the
// growth plot stays at GARDEN_BED. The can stays the visual interact point; the
// player stands beside it within the same 2.2 m reach.
const GARDEN_POINTS: readonly GardenInteractPoint[] = [
  { at: 'bed', ...GARDEN_BED_APPROACH },
  { at: 'can', ...GARDEN_CAN_APPROACH },
]

const GARDEN_EVENTS = {
  plant: 'PLANTED',
  water: 'WATERED',
  harvest: 'HARVESTED',
} as const satisfies Record<GardenAction, 'PLANTED' | 'WATERED' | 'HARVESTED'>

const INTERACT_ANGLE_EPSILON = 1e-9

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
  if (distance <= GARDEN_POINT_BLANK_RANGE) return distance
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
      const villageActive = activeSave(next, useGame.getState().state).world.sceneId === 'village'
      if (villageActive
        && (next.panel !== previous.panel || next.mode !== previous.mode || next.frameloop !== previous.frameloop)) {
        consumeInteract()
      }
    })
    const unsubscribeGame = useGame.subscribe((next, previous) => {
      if (next.state.world.sceneId !== previous.state.world.sceneId) {
        consumeInteract()
        useSession.getState().setNearbyZone(null)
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
    const session = useSession.getState()
    const save = useGame.getState().state
    const saveNow = activeSave(session, save)
    // A hidden village must not consume an edge the factory sensor needs.
    if (saveNow.world.sceneId !== 'village') {
      session.setNearbyZone(null)
      session.setNearbyGarden(null)
      return
    }

    const interact = consumeInteract()
    const active = session.panel === null && session.frameloop === 'always'
    if (!active) {
      // Both setters are change-only, so this never writes on steady frames.
      session.setNearbyZone(null)
      session.setNearbyGarden(null)
      return
    }

    const pose = getPlayerPose()
    const garden = nearestGardenAction(saveNow, pose)
    // Doors stay quest-only; garden points work in quest and practice.
    const nearby = session.mode === 'quest'
      ? nearestTrigger(pose, pose.yaw, VILLAGE_ZONE_TRIGGERS)
      : null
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

    // The completed gallery is a read-only visitor tour, not a practice clone.
    if (nearby === 'gallery' && isCompletedZone(save, nearby)) {
      session.openPanel('gallery')
      return
    }

    // Other completed zones offer the normal entry or an isolated practice replay.
    if (isCompletedZone(save, nearby)) {
      session.offerPractice(nearby)
      return
    }

    // The factory is a scene entry; the other non-walk zones open panels.
    if (nearby === 'factory') {
      enterFactoryFromVillage()
      return
    }
    if (isPanelZone(nearby)) session.openPanel(nearby)
    // Walk zones (garden/plaza) need no key press; walking through is the entry.
  })

  return null
}
