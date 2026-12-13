import { useFrame } from '@react-three/fiber'
import { useEffect } from 'react'
import { nearestFactoryInteraction } from '../../game/factory'
import { activeSave } from '../../game/practice'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { exitPracticeToWorld } from '../../lib/practiceExit'
import { consumeInteract, getPlayerPose, setPlayerPose, teleportPlayer } from '../player/pose'

/**
 * Factory proximity sensor. It is mounted with the room and only consumes
 * input while the factory is the active scene, so the hidden village and
 * factory sensors can never steal each other's interaction edges.
 */
export function FactoryTrigger() {
  useEffect(() => {
    consumeInteract()
    const unsubscribeSession = useSession.subscribe((next, previous) => {
      const factoryActive = activeSave(next, useGame.getState().state).world.sceneId === 'factory'
      const practiceEnded = previous.mode === 'practice' && next.mode !== 'practice'
      // Practice clones change identity on every station press; only panel,
      // mode and frameloop transitions invalidate a queued interaction edge.
      if (practiceEnded || (factoryActive && (
        next.panel !== previous.panel ||
        next.mode !== previous.mode ||
        next.frameloop !== previous.frameloop
      ))) {
        consumeInteract()
        useSession.getState().setNearbyFactory(null)
      }
    })
    const unsubscribeGame = useGame.subscribe((next, previous) => {
      if (next.state.world.sceneId !== previous.state.world.sceneId) {
        consumeInteract()
        useSession.getState().setNearbyFactory(null)
      }
    })
    window.addEventListener('blur', consumeInteract)
    return () => {
      window.removeEventListener('blur', consumeInteract)
      unsubscribeSession()
      unsubscribeGame()
      consumeInteract()
      useSession.getState().setNearbyFactory(null)
    }
  }, [])

  useFrame(() => {
    const session = useSession.getState()
    const save = activeSave(session, useGame.getState().state)
    if (save.world.sceneId !== 'factory') {
      session.setNearbyFactory(null)
      return
    }

    const interact = consumeInteract()
    if (session.panel !== null || session.frameloop !== 'always') {
      session.setNearbyFactory(null)
      return
    }

    const pose = getPlayerPose()
    const nearby = nearestFactoryInteraction(pose, pose.yaw)
    session.setNearbyFactory(nearby)
    if (nearby !== 'door' || !interact) return

    if (session.mode === 'practice') {
      exitPracticeToWorld()
      return
    }

    useGame.getState().exitZone('factory', { x: pose.x, z: pose.z })
    const village = useGame.getState().state.world.positions.village
    setPlayerPose({ ...getPlayerPose(), x: village.x, z: village.z })
    teleportPlayer(village.x, village.z, Math.PI)
    session.setNearbyFactory(null)
  })

  return null
}
