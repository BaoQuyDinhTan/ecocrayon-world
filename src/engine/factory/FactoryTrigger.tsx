import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { isDryComplete, pressDry, startDry, tickDry, type DryTimer } from '../../game/dryBar'
import {
  isFactoryStepInteractive,
  nearestFactoryInteraction,
  nextStep,
} from '../../game/factory'
import { activeSave } from '../../game/practice'
import { applyActiveEvent, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { exitPracticeToWorld } from '../../lib/practiceExit'
import { consumeInteract, getPlayerPose, setPlayerPose, teleportPlayer } from '../player/pose'
import { DryBar } from './DryBar'

/** Drop a running bar and publish the idle state; change-only, never per frame. */
function resetDry(timer: { current: DryTimer }): void {
  if (timer.current.phase !== 'idle') timer.current = startDry()
  const session = useSession.getState()
  if (session.factoryDryRunning) session.setFactoryDryRunning(false)
}

/**
 * Factory proximity sensor. It is mounted with the room and only consumes
 * input while the factory is the active scene, so the hidden village and
 * factory sensors can never steal each other's interaction edges.
 *
 * The dry station's 2 s bar is owned here in a ref: E starts it once, frames
 * advance it, and only a completed bar dispatches the dry step. Panels, scene
 * changes, blur, practice exit and leaving the station reset it, so the step
 * can never complete behind an interruption or on a repeated press.
 */
export function FactoryTrigger() {
  const dryTimerRef = useRef<DryTimer>(startDry())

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
        resetDry(dryTimerRef)
        consumeInteract()
        useSession.getState().setNearbyFactory(null)
      }
    })
    const unsubscribeGame = useGame.subscribe((next, previous) => {
      if (next.state.world.sceneId !== previous.state.world.sceneId) {
        resetDry(dryTimerRef)
        consumeInteract()
        useSession.getState().setNearbyFactory(null)
      }
    })
    const handleBlur = () => {
      resetDry(dryTimerRef)
      consumeInteract()
    }
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('blur', handleBlur)
      unsubscribeSession()
      unsubscribeGame()
      consumeInteract()
      resetDry(dryTimerRef)
      useSession.getState().setNearbyFactory(null)
    }
  }, [])

  useFrame((_, delta) => {
    const session = useSession.getState()
    const save = activeSave(session, useGame.getState().state)
    if (save.world.sceneId !== 'factory') {
      resetDry(dryTimerRef)
      session.setNearbyFactory(null)
      return
    }

    const interact = consumeInteract()
    if (session.panel !== null || session.frameloop !== 'always') {
      resetDry(dryTimerRef)
      session.setNearbyFactory(null)
      return
    }

    const pose = getPlayerPose()
    const nearby = nearestFactoryInteraction(pose, pose.yaw)
    session.setNearbyFactory(nearby)

    const step = nextStep(save)
    if (step === 'dry' && nearby === 'dry') {
      // An idle bar starts exactly once on E; a running or complete bar ignores
      // the repeat press. Either way the dry station never falls through to the
      // generic completion path below.
      if (interact) {
        const pressed = pressDry(dryTimerRef.current)
        if (pressed !== dryTimerRef.current) {
          dryTimerRef.current = pressed
          session.setFactoryDryRunning(true)
          return
        }
      }

      if (dryTimerRef.current.phase === 'running') {
        const ticked = tickDry(dryTimerRef.current, delta ?? Number.NaN)
        dryTimerRef.current = ticked
        if (isDryComplete(ticked)) {
          applyActiveEvent({ type: 'FACTORY_STEP', step: 'dry' })
          resetDry(dryTimerRef)
        }
      }
      return
    }

    resetDry(dryTimerRef)
    if (nearby === null || !interact) return

    if (nearby === 'door') {
      if (session.mode === 'practice') {
        exitPracticeToWorld()
        return
      }

      useGame.getState().exitZone('factory', { x: pose.x, z: pose.z })
      const village = useGame.getState().state.world.positions.village
      setPlayerPose({ ...getPlayerPose(), x: village.x, z: village.z })
      teleportPlayer(village.x, village.z, Math.PI)
      session.setNearbyFactory(null)
      return
    }

    // Only a current, wired station accepts the press; the save edit is routed
    // through the event boundary, so this sensor never mutates inventory.
    if (step !== nearby || !isFactoryStepInteractive(nearby)) return
    applyActiveEvent({ type: 'FACTORY_STEP', step: nearby })
  })

  return <DryBar timerRef={dryTimerRef} />
}
