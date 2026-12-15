// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { consumeInteract, requestInteract, setPlayerPose } from '../../../../src/engine/player/pose'
import {
  GARDEN_BED,
  GARDEN_BED_APPROACH,
  GARDEN_CAN,
  GARDEN_CAN_APPROACH,
  GARDEN_INTERACT_HALF_ANGLE,
  GARDEN_INTERACT_RANGE,
} from '../../../../src/engine/village/gardenPoints'
import { ZoneTrigger } from '../../../../src/engine/village/ZoneTrigger'
import { initialSave } from '../../../../src/game/initial'
import { assertInvariants } from '../../../../src/game/invariants'
import { useSession } from '../../../../src/game/session'
import { useGame } from '../../../../src/game/store'
import type { SaveState } from '../../../../src/game/types'
import { completedSave } from '../../../fixtures/saves'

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

const BED = { ...GARDEN_BED_APPROACH, yaw: 0 }
const CAN = { ...GARDEN_CAN_APPROACH, yaw: 0 }

it('derives the garden interact points and cone from the shared layout', () => {
  expect(GARDEN_BED).toEqual({ x: 18.3, z: -4.8 })
  expect(GARDEN_BED_APPROACH.z).toBeCloseTo(-4.8, 9)
  expect(GARDEN_CAN).toEqual({ x: 13.6, z: -4.2 })
  expect(GARDEN_CAN_APPROACH.x).toBeCloseTo(13.6, 9)
  expect(GARDEN_CAN_APPROACH.z).toBeGreaterThan(GARDEN_CAN.z)
  expect(GARDEN_INTERACT_RANGE).toBe(2.2)
  expect(GARDEN_INTERACT_HALF_ANGLE).toBe(Math.PI / 4)
})

function gardenSave(): SaveState {
  const base = initialSave()
  return {
    ...base,
    world: { ...base.world, unlockedZones: ['plaza', 'school', 'garden'] },
    quest: { chapter: 'garden' },
    inventory: { ...base.inventory, seeds: 1 },
    progress: { ...base.progress, lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'] },
    rewards: {
      stars: 6,
      greenPoints: 0,
      badges: ['scholar'],
      awarded: [
        'lesson.name.carrot',
        'lesson.color.match',
        'lesson.shape.carrot',
        'item.seeds',
        'badge.scholar',
      ],
    },
  }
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

it('enters the factory scene from the unlocked door instead of opening a placeholder panel', () => {
  useGame.getState().setSave((save) => {
    save.world.unlockedZones.push('factory')
    return save
  })
  setPlayerPose({ x: 14, z: 11.5, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyZone).toBe('factory')

  requestInteract()
  frame()

  const state = useGame.getState().state
  expect(state.world.sceneId).toBe('factory')
  expect(state.world.positions.village).toEqual({ x: 14, y: 0, z: 11.5 })
  expect(state.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(useSession.getState()).toMatchObject({ panel: null, frameloop: 'always' })
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}')).toEqual({ state, version: 1 })

  frame()
  expect(useSession.getState().nearbyZone).toBeNull()
})

it('does not run village triggers while factory practice is active', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const stored = localStorage.getItem('ecocrayon-save')
  useSession.getState().enterPractice(durable, 'factory', {
    sceneId: 'village',
    position: { x: 14, y: 0, z: 11 },
  })

  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  requestInteract()
  frame()

  expect(useSession.getState()).toMatchObject({ nearbyZone: null, nearbyGarden: null, panel: null })
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
})

it.each([
  { zone: 'garden', pose: { x: 11.5, z: -3, yaw: Math.PI / 2 } },
  { zone: 'factory', pose: { x: 14, z: 11.5, yaw: 0 } },
  { zone: 'studio', pose: { x: -14, z: 11.5, yaw: 0 } },
  { zone: 'gallery', pose: { x: -12.5, z: -1.1, yaw: -Math.PI / 2 } },
])('records a locked $zone attempt without opening a panel or modifying the save', ({ zone, pose }) => {
  const state = useGame.getState().state
  setPlayerPose(pose)
  requestInteract()
  frame()
  expect(useSession.getState()).toMatchObject({ lockedAttempt: zone, panel: null, frameloop: 'always' })
  expect(useGame.getState().state).toBe(state)
  expect(localStorage.getItem('ecocrayon-save')).toBeNull()
})

it('leaves the unlocked garden walk-in active', () => {
  useGame.getState().setSave((save) => {
    save.world.unlockedZones.push('garden')
    return save
  })
  const saved = localStorage.getItem('ecocrayon-save')
  setPlayerPose({ x: 11.5, z: -3, yaw: Math.PI / 2 })
  requestInteract()
  frame()
  expect(useSession.getState()).toMatchObject({ nearbyZone: 'garden', lockedAttempt: null, panel: null, frameloop: 'always' })

  setPlayerPose({ x: 13, z: -3, yaw: Math.PI / 2 })
  frame()
  expect(useSession.getState().nearbyZone).toBeNull()
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it('plants, waters three times and harvests through the garden interact points', () => {
  useGame.getState().setSave(() => gardenSave())
  setPlayerPose(BED)
  frame()
  expect(useSession.getState().nearbyGarden).toBe('plant')

  requestInteract()
  frame()
  expect(useGame.getState().state.inventory).toMatchObject({ seeds: 0, planted: true, waterings: 0 })
  frame()
  expect(useSession.getState().nearbyGarden).toBe('water')

  setPlayerPose(CAN)
  frame()
  expect(useSession.getState().nearbyGarden).toBe('water')
  for (const watering of [1, 2, 3] as const) {
    requestInteract()
    frame()
    expect(useGame.getState().state.inventory.waterings).toBe(watering)
    expect(useGame.getState().state.rewards.greenPoints).toBe(watering)
    frame()
  }
  expect(useSession.getState().nearbyGarden).toBeNull()

  setPlayerPose(BED)
  frame()
  expect(useSession.getState().nearbyGarden).toBe('harvest')
  requestInteract()
  frame()

  const state = useGame.getState().state
  expect(state.inventory).toMatchObject({ seeds: 0, carrots: 1, planted: false, waterings: 0 })
  expect(state.rewards.greenPoints).toBe(3)
  expect(state.rewards.stars).toBe(9)
  expect(state.rewards.badges).toContain('gardener')
  expect(state.quest.chapter).toBe('factory')
  expect(state.world.unlockedZones).toContain('factory')
  expect(() => assertInvariants(state)).not.toThrow()

  frame()
  expect(useSession.getState().nearbyGarden).toBeNull()
  const harvested = useGame.getState().state
  requestInteract()
  frame()
  expect(useGame.getState().state).toBe(harvested)
})

it.each([
  { axis: 'x', pose: { ...BED, x: Number.NaN } },
  { axis: 'z', pose: { ...BED, z: Number.POSITIVE_INFINITY } },
  { axis: 'yaw', pose: { ...BED, yaw: Number.NaN } },
])('treats a non-finite $axis pose as no garden action', ({ pose }) => {
  useGame.getState().setSave(() => gardenSave())
  const before = useGame.getState().state
  setPlayerPose(pose)
  frame()
  expect(useSession.getState().nearbyGarden).toBeNull()

  requestInteract()
  frame()
  expect(useGame.getState().state).toBe(before)
})

it('offers a point-blank garden action even when the avatar faces 180° away', () => {
  useGame.getState().setSave(() => gardenSave())
  // The bed is due east of this pose; yaw -π/2 points due west.
  setPlayerPose({ x: BED.x - 0.3, z: BED.z, yaw: -Math.PI / 2 })
  frame()
  expect(useSession.getState().nearbyGarden).toBe('plant')
})

it('still rejects a garden point beyond point-blank while facing 180° away', () => {
  useGame.getState().setSave(() => gardenSave())
  setPlayerPose({ x: BED.x - 1, z: BED.z, yaw: -Math.PI / 2 })
  frame()
  expect(useSession.getState().nearbyGarden).toBeNull()
})

it('treats an empty garden point as a no-op instead of writing an event', () => {
  const save = gardenSave()
  useGame.getState().setSave(() => ({
    ...save,
    inventory: { ...save.inventory, seeds: 0 },
  }))
  const before = useGame.getState().state
  setPlayerPose(BED)
  frame()
  expect(useSession.getState().nearbyGarden).toBeNull()

  requestInteract()
  frame()
  expect(useGame.getState().state).toBe(before)
})

it('offers garden actions from the practice clone without writing the durable save', () => {
  useGame.setState({ state: completedSave() })
  const durable = useGame.getState().state
  const stored = localStorage.getItem('ecocrayon-save')
  useSession.getState().enterPractice(durable, 'garden', {
    sceneId: 'village',
    position: { x: 18.3, y: 0, z: -4.8 },
  })

  setPlayerPose(BED)
  frame()
  expect(useSession.getState().mode).toBe('practice')
  expect(useSession.getState().nearbyGarden).toBe('plant')

  requestInteract()
  frame()
  expect(useSession.getState().practice?.inventory).toMatchObject({
    seeds: 0,
    planted: true,
    waterings: 0,
  })
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
})
