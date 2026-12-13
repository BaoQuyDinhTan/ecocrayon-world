import { useFrame } from '@react-three/fiber'
import { useEffect } from 'react'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { isPanelZone } from '../../game/data/zones'
import { isCompletedZone } from '../../game/practice'
import {
  isUnlocked,
  nearestTrigger,
  type TriggerPoint,
} from '../../game/world'
import { consumeInteract, getPlayerPose } from '../player/pose'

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
      if (next.state.world.sceneId !== previous.state.world.sceneId) consumeInteract()
    })
    window.addEventListener('blur', consumeInteract)
    return () => {
      window.removeEventListener('blur', consumeInteract)
      unsubscribeSession()
      unsubscribeGame()
      consumeInteract()
      useSession.getState().setNearbyZone(null)
    }
  }, [])

  useFrame(() => {
    const interact = consumeInteract()
    const session = useSession.getState()
    const save = useGame.getState().state
    const active = session.mode === 'quest' && session.panel === null &&
      session.frameloop === 'always' && save.world.sceneId === 'village'
    if (!active) {
      // `setNearbyZone` is change-only, so this never writes on steady frames.
      session.setNearbyZone(null)
      return
    }

    const pose = getPlayerPose()
    const nearby = nearestTrigger(pose, pose.yaw, ZONE_TRIGGERS)
    session.setNearbyZone(nearby)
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
