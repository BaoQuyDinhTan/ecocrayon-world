// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { consumeInteract, requestInteract, setPlayerPose } from '../../../../src/engine/player/pose'
import { ZoneTrigger } from '../../../../src/engine/village/ZoneTrigger'
import { useSession } from '../../../../src/game/session'
import { useGame } from '../../../../src/game/store'

let frame: () => void
let root: Root

// Drive the production frame handler without a Canvas or WebGL context.
vi.mock('@react-three/fiber', () => ({
  useFrame(callback: () => void) {
    frame = callback
  },
}))

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  consumeInteract()
  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  root = createRoot(document.createElement('div'))
  await act(async () => root.render(<ZoneTrigger />))
})

afterEach(async () => {
  await act(async () => root.unmount())
  useGame.getState().reset()
  vi.unstubAllGlobals()
})

function expectFreshSchoolPress() {
  frame()
  expect(useSession.getState().panel).toBeNull()
  expect(useSession.getState().nearbyZone).toBe('school')

  requestInteract()
  frame()
  expect(useSession.getState().panel).toBe('school')
  useSession.getState().closePanel()
  frame()
  expect(useSession.getState().panel).toBeNull()
}

it.each([
  { x: 0, z: -10, yaw: Math.PI }, // out of range
  { x: 0, z: -14, yaw: 0 }, // facing away
])('discards an unmatched press at pose %j', (pose) => {
  setPlayerPose(pose)
  requestInteract()
  frame()
  expect(useSession.getState().nearbyZone).toBeNull()
  expect(useSession.getState().panel).toBeNull()

  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  expectFreshSchoolPress()
})

const inactivePeriods = [
  {
    name: 'panel',
    start: () => useSession.getState().openPanel('school'),
    end: () => useSession.getState().closePanel(),
  },
  {
    name: 'frozen loop',
    start: () => useSession.getState().setFrameloop('never'),
    end: () => useSession.getState().setFrameloop('always'),
  },
  {
    name: 'practice mode',
    start: () => useSession.setState({ mode: 'practice' }),
    end: () => useSession.setState({ mode: 'quest' }),
  },
  {
    name: 'factory scene',
    start: () => useGame.getState().setSave((state) => {
      state.world.sceneId = 'factory'
      return state
    }),
    end: () => useGame.getState().setSave((state) => {
      state.world.sceneId = 'village'
      return state
    }),
  },
]

it.each(inactivePeriods)('discards a press across $name even without an intervening frame', ({ start, end }) => {
  requestInteract()
  start()
  expect(consumeInteract()).toBe(false)

  requestInteract()
  end()
  expectFreshSchoolPress()
})

it('does not dispatch an edge while the frame loop is frozen', () => {
  useSession.getState().setFrameloop('never')
  requestInteract()
  frame()
  expect(useSession.getState().panel).toBeNull()
  expect(useSession.getState().nearbyZone).toBeNull()
  expect(consumeInteract()).toBe(false)
})

it('discards the queued press when the window blurs', () => {
  requestInteract()
  window.dispatchEvent(new Event('blur'))
  expectFreshSchoolPress()
})

it('discards the queued press on unmount', async () => {
  requestInteract()
  await act(async () => root.render(null))
  expect(consumeInteract()).toBe(false)

  requestInteract()
  await act(async () => root.render(<ZoneTrigger />))
  expectFreshSchoolPress()
})
