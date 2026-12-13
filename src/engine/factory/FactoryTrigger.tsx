import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { FACTORY_COLOURS } from '../../game/data/factoryProcess'
import { isDryComplete, pressDry, startDry, tickDry, type DryTimer } from '../../game/dryBar'
import {
  canStartStation,
  isFactoryStepInteractive,
  nearestFactoryInteraction,
  nextStep,
} from '../../game/factory'
import { activeSave } from '../../game/practice'
import { applyActiveEvent, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { playSfx } from '../../lib/audio'
import { exitPracticeToWorld } from '../../lib/practiceExit'
import { shouldHandleGameKey } from '../player/input'
import { consumeInteract, getPlayerPose, setPlayerPose, teleportPlayer } from '../player/pose'
import { DryBar } from './DryBar'

/** Digit/numpad 1–3 selects a pot; the index maps into `FACTORY_COLOURS`. */
const COLOUR_KEYS: Readonly<Record<string, number>> = Object.freeze({
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Numpad1: 0,
  Numpad2: 1,
  Numpad3: 2,
})

function colourForKey(code: string): string | null {
  const index = COLOUR_KEYS[code]
  return index === undefined ? null : FACTORY_COLOURS[index]?.value ?? null
}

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
        if (practiceEnded) useSession.getState().setFactoryColour(null)
      }
    })
    const unsubscribeGame = useGame.subscribe((next, previous) => {
      if (next.state.world.sceneId !== previous.state.world.sceneId) {
        resetDry(dryTimerRef)
        consumeInteract()
        useSession.getState().setNearbyFactory(null)
        useSession.getState().setFactoryColour(null)
      }
    })
    const handleBlur = () => {
      resetDry(dryTimerRef)
      consumeInteract()
    }
    // Pot selection is a discrete key edge, never per-frame work. The same
    // panel/field guards as movement keep it inactive behind UI and inputs.
    const handleColourKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.shiftKey ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      ) return
      const session = useSession.getState()
      if (!shouldHandleGameKey(event.target, session.panel !== null || session.frameloop === 'never')) return
      const colour = colourForKey(event.code)
      if (colour === null) return
      const save = activeSave(session, useGame.getState().state)
      if (save.world.sceneId !== 'factory') return
      if (nextStep(save) !== 'mix' || session.nearbyFactory !== 'mix') return
      session.setFactoryColour(colour)
    }
    window.addEventListener('blur', handleBlur)
    window.addEventListener('keydown', handleColourKey)
    return () => {
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('keydown', handleColourKey)
      unsubscribeSession()
      unsubscribeGame()
      consumeInteract()
      resetDry(dryTimerRef)
      useSession.getState().setNearbyFactory(null)
      useSession.getState().setFactoryColour(null)
    }
  }, [])

  useFrame((_, delta) => {
    const session = useSession.getState()
    const save = activeSave(session, useGame.getState().state)
    if (save.world.sceneId !== 'factory') {
      resetDry(dryTimerRef)
      if (session.factoryColour !== null) session.setFactoryColour(null)
      session.setNearbyFactory(null)
      return
    }

    const step = nextStep(save)
    // The pot choice belongs to station 6 only; any later or earlier step
    // returns the station to "choose a colour".
    if (step !== 'mix' && session.factoryColour !== null) session.setFactoryColour(null)

    const interact = consumeInteract()
    if (session.panel !== null || session.frameloop !== 'always') {
      resetDry(dryTimerRef)
      session.setNearbyFactory(null)
      return
    }

    const pose = getPlayerPose()
    const nearby = nearestFactoryInteraction(pose, pose.yaw)
    session.setNearbyFactory(nearby)

    if (step === 'dry' && nearby === 'dry') {
      // An idle bar starts exactly once on E; a running or complete bar ignores
      // the repeat press. Either way the dry station never falls through to the
      // generic completion path below.
      if (interact) {
        const pressed = pressDry(dryTimerRef.current)
        if (pressed !== dryTimerRef.current) {
          dryTimerRef.current = pressed
          session.setFactoryDryRunning(true)
          playSfx('click', useGame.getState().state.settings)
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
    // through the event boundary, so this sensor never mutates inventory. Mix
    // with no chosen pot consumes the edge but never advances the prefix.
    if (step !== nearby || !isFactoryStepInteractive(nearby)) return
    if (!canStartStation(nearby, { colour: session.factoryColour })) return
    playSfx('click', useGame.getState().state.settings)
    applyActiveEvent({ type: 'FACTORY_STEP', step: nearby })
  })

  return <DryBar timerRef={dryTimerRef} />
}
