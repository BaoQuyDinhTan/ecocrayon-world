// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FactoryTrigger } from '../../../../src/engine/factory/FactoryTrigger'
import {
  consumeInteract,
  consumePlayerTeleport,
  requestInteract,
  setPlayerPose,
} from '../../../../src/engine/player/pose'
import { FACTORY_SPAWN, FACTORY_STATIONS } from '../../../../src/game/factory'
import { initialSave } from '../../../../src/game/initial'
import { useSession } from '../../../../src/game/session'
import { useGame } from '../../../../src/game/store'
import type { SaveState } from '../../../../src/game/types'
import { completedSave } from '../../../fixtures/saves'

let frame: () => void
let root: Root

vi.mock('@react-three/fiber', () => ({
  useFrame(callback: () => void) {
    frame = callback
  },
}))

function factorySave(factoryPosition = { x: 0, y: 0, z: 4.4 }): SaveState {
  const base = initialSave()
  return {
    ...base,
    player: { name: 'Bin', preset: 0 },
    world: {
      ...base.world,
      sceneId: 'factory',
      positions: { village: { x: 14, y: 0, z: 11 }, factory: factoryPosition },
      unlockedZones: ['plaza', 'school', 'factory'],
    },
  }
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  consumeInteract()
  consumePlayerTeleport()
  root = createRoot(document.createElement('div'))
  await act(async () => root.render(<FactoryTrigger />))
})

afterEach(async () => {
  await act(async () => root.unmount())
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  consumeInteract()
  consumePlayerTeleport()
  vi.unstubAllGlobals()
})

it('does not consume input while the village scene is active', () => {
  requestInteract()
  frame()
  expect(consumeInteract()).toBe(true)
  expect(useSession.getState().nearbyFactory).toBeNull()
})

it('publishes the door only when the active factory player faces it', () => {
  useGame.setState({ state: factorySave() })
  setPlayerPose({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBeNull()

  setPlayerPose({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')
})

it('publishes the nearest station step while walking the line', () => {
  useGame.setState({ state: factorySave() })
  const station = FACTORY_STATIONS[4]
  if (!station) throw new Error('Expected the grind station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)
})

it('records the interior pose and returns the quest player to the saved village door', () => {
  useGame.setState({ state: factorySave({ x: 1.25, y: 0, z: -2.5 }) })
  const village = useGame.getState().state.world.positions.village
  setPlayerPose({ x: 0, z: 4.4, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')

  requestInteract()
  frame()

  const state = useGame.getState().state
  expect(state.world.sceneId).toBe('village')
  expect(state.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(state.world.positions.village).toEqual(village)
  expect(useSession.getState()).toMatchObject({ nearbyFactory: null, panel: null, frameloop: 'always' })
  expect(consumePlayerTeleport()).toMatchObject({ x: village.x, z: village.z })
})

it('keeps the station prompt and queued edge when the practice clone changes identity', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  const station = FACTORY_STATIONS[0]
  if (!station) throw new Error('Expected the receive station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)

  requestInteract()

  const practice = useSession.getState().practice
  if (!practice) throw new Error('Expected the practice clone')
  act(() => useSession.setState({ practice: structuredClone(practice) }))

  expect(useSession.getState().nearbyFactory).toBe(station.id)
  expect(consumeInteract()).toBe(true)
})

it('clears the station prompt when practice ends back at the village', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  const station = FACTORY_STATIONS[0]
  if (!station) throw new Error('Expected the receive station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)

  act(() => useSession.setState({
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practiceReturn: null,
    practiceBaseline: null,
  }))

  expect(useSession.getState().nearbyFactory).toBeNull()
})

it('exits factory practice to the captured village pose without writing the durable save', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const stored = localStorage.getItem('ecocrayon-save')
  const returnTo = { sceneId: 'village' as const, position: { x: 12.5, y: 0, z: 10.5 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  expect(useSession.getState().practice?.world.sceneId).toBe('factory')

  setPlayerPose({ x: 0, z: 4.4, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')

  requestInteract()
  frame()

  expect(useSession.getState().mode).toBe('quest')
  expect(useSession.getState().practice).toBeNull()
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(consumePlayerTeleport()).toMatchObject({ x: returnTo.position.x, z: returnTo.position.z })
})
