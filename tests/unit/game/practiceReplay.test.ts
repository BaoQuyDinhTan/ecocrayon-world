// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import {
  assertDurableInvariants,
  assertInvariants,
  FACTORY_STEP_ORDER,
} from '../../../src/game/invariants'
import {
  activeSave,
  advancePractice,
  createPractice,
  practiceHeader,
} from '../../../src/game/practice'
import {
  applyActiveEvent,
  useSession,
  type Session,
} from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { GameEvent, SaveState, ZoneId } from '../../../src/game/types'
import {
  COMPLETED_AT,
  completedSave,
  galleryReadySave,
  RETURN_POSE,
} from '../../fixtures/saves'

const ZONES = ['school', 'garden', 'factory', 'studio', 'gallery'] as const
const LESSONS = ['name.carrot', 'color.match', 'shape.carrot'] as const
const BADGES = ['scholar', 'gardener', 'maker', 'artist'] as const
const AWARDED = [
  'lesson.name.carrot',
  'lesson.color.match',
  'lesson.shape.carrot',
  'item.seeds',
  'badge.scholar',
  'gp.water.1',
  'gp.water.2',
  'gp.water.3',
  'item.carrot',
  'badge.gardener',
  'item.crayonbox',
  'badge.maker',
  'badge.artist',
] as const

afterEach(() => {
  useSession.setState(useSession.getInitialState(), true)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useGame.getState().reset()
})

/** Replace the durable store and return the object the session will clone. */
function seedDurable(save: SaveState): SaveState {
  useGame.setState({ state: save })
  return useGame.getState().state
}

function practiceSave(): SaveState {
  const practice = useSession.getState().practice
  if (practice === null) throw new Error('Expected an active practice clone')
  return practice
}

// --- Fixture: real replay, not a hand-authored snapshot ---

it('builds the durable gallery-ready fixture from the real replay through studio', () => {
  const save = galleryReadySave()

  expect(save.player).toEqual({ name: 'Bin', preset: 0 })
  expect(save.world.sceneId).toBe('village')
  expect(save.world.unlockedZones).toEqual([
    'plaza', 'school', 'garden', 'factory', 'studio', 'gallery',
  ])
  expect(save.quest.chapter).toBe('gallery')
  expect(save.inventory).toEqual({
    seeds: 0,
    carrots: 0,
    crayonBoxes: 1,
    planted: false,
    waterings: 0,
  })
  expect(save.progress.lessonsDone).toEqual(LESSONS)
  expect(save.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(save.rewards).toEqual({
    stars: 16,
    greenPoints: 3,
    badges: [...BADGES],
    awarded: [...AWARDED],
  })
  expect(save.paintings).toEqual([
    { id: 'painting-1', title: 'Tranh một', createdAt: 1 },
    { id: 'painting-2', title: 'Tranh hai', createdAt: 2 },
  ])
  expect(new Set(save.paintings.map(({ id }) => id)).size).toBe(2)
  expect(save.flags).toEqual({
    certificateSeen: false,
    creditsSeen: false,
    certificateAt: null,
  })
  expect(save.rewards.badges).not.toContain('master')
  expect(() => assertDurableInvariants(save)).not.toThrow()
})

it('finalises the completed fixture with one hang event', () => {
  const save = completedSave()

  expect(save.quest.chapter).toBe('complete')
  expect(save.rewards.stars).toBe(18)
  expect(save.rewards.badges).toEqual([...BADGES, 'master'])
  expect(save.rewards.awarded).toEqual([...AWARDED, 'badge.master', 'cert.maker'])
  expect(save.flags).toEqual({
    certificateSeen: false,
    creditsSeen: false,
    certificateAt: COMPLETED_AT,
  })
  expect(save.paintings).toEqual([
    { id: 'painting-1', title: 'Tranh một', createdAt: 1 },
    { id: 'painting-2', title: 'Tác phẩm của em', createdAt: 2 },
  ])
  expect(() => assertDurableInvariants(save)).not.toThrow()
})

// --- Verbatim from the plan (Task 29, Step 1) ---

it('replays school lessons without changing durable rewards', () => {
  const durable = seedDurable(completedSave())
  const before = structuredClone(durable)
  useSession.getState().enterPractice(durable, 'school', RETURN_POSE)

  for (const lessonId of LESSONS) {
    applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId, correct: true })
  }

  const practice = practiceSave()
  expect(practice.progress.lessonsDone).toEqual([...LESSONS])
  expect(practice.quest).toEqual(before.quest)
  expect(practice.rewards).toEqual(before.rewards)
  expect(() => assertInvariants(practice)).not.toThrow()
  expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)
  expect(durable).toEqual(before)
  expect(useGame.getState().state).toEqual(before)
})

it('replays the full garden and factory loops without duplicating a grant', () => {
  const durable = seedDurable(completedSave())
  const before = structuredClone(durable)

  useSession.getState().enterPractice(durable, 'garden', RETURN_POSE)
  for (const event of [
    { type: 'PLANTED' },
    { type: 'WATERED' },
    { type: 'WATERED' },
    { type: 'WATERED' },
    { type: 'HARVESTED' },
  ] as const) {
    applyActiveEvent(event)
  }

  const garden = practiceSave()
  expect(garden.inventory).toEqual({ ...before.inventory, carrots: 1 })
  expect(garden.rewards).toEqual(before.rewards)
  expect(garden.quest).toEqual(before.quest)
  expect(() => assertInvariants(garden)).not.toThrow()
  expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)

  useSession.getState().enterPractice(durable, 'factory', RETURN_POSE)
  for (const step of FACTORY_STEP_ORDER) {
    applyActiveEvent({ type: 'FACTORY_STEP', step })
  }

  const factory = practiceSave()
  expect(factory.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(factory.inventory.crayonBoxes).toBe(1)
  expect(factory.rewards).toEqual(before.rewards)
  expect(factory.quest).toEqual(before.quest)
  expect(factory.world.unlockedZones).toEqual(before.world.unlockedZones)
  expect(() => assertInvariants(factory)).not.toThrow()
  expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)

  expect(durable).toEqual(before)
  expect(useGame.getState().state).toEqual(before)
})

it('keeps the garden practice clone invariant-valid after a replayed harvest', () => {
  const durable = seedDurable(completedSave())
  const before = structuredClone(durable)
  useSession.getState().enterPractice(durable, 'garden', RETURN_POSE)

  for (const event of [
    { type: 'PLANTED' },
    { type: 'WATERED' },
    { type: 'WATERED' },
    { type: 'WATERED' },
    { type: 'HARVESTED' },
  ] as const) {
    applyActiveEvent(event)
  }

  const practice = practiceSave()
  expect(practice.inventory.carrots).toBe(1)
  expect(() => assertInvariants(practice)).not.toThrow()
  expect(practice.progress.factoryStepsDone).toEqual([])
  expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)
  expect(durable).toEqual(before)
  expect(useGame.getState().state).toEqual(before)
})

it('applies the new factory-prefix clearing only to the garden clone', () => {
  const durable = completedSave()
  expect(durable.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)

  expect(createPractice(durable, 'garden').progress.factoryStepsDone).toEqual([])
  expect(createPractice(durable, 'school').progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(createPractice(durable, 'factory').progress.factoryStepsDone).toEqual([])
  for (const zone of ['studio', 'gallery'] as const) {
    expect(createPractice(durable, zone).progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  }
  expect(durable.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
})

it('never writes the durable store or the save key', () => {
  const durable = seedDurable(completedSave())
  const durableRef = useGame.getState().state
  const before = structuredClone(durable)
  const write = vi.spyOn(useGame, 'setState')
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', {
    setItem,
    getItem: vi.fn(() => null),
    removeItem: vi.fn(),
  })

  useSession.getState().enterPractice(durable, 'factory', RETURN_POSE)
  applyActiveEvent({ type: 'FACTORY_STEP', step: 'receive' })
  expect(practiceSave().progress.factoryStepsDone).toEqual(['receive'])
  useSession.getState().exitPractice()

  expect(useGame.getState().state).toBe(durableRef)
  expect(useGame.getState().state).toEqual(before)
  expect(write).not.toHaveBeenCalled()
  expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
})

it('enters and exits practice for every zone without touching the durable save', () => {
  const durable = seedDurable(completedSave())
  const before = structuredClone(durable)

  for (const zone of ZONES) {
    useSession.getState().enterPractice(durable, zone, RETURN_POSE)
    expect(useSession.getState().mode).toBe('practice')
    expect(useSession.getState().practiceZone).toBe(zone)
    expect(useSession.getState().practiceBaseline).toEqual(before)
    expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)
    expect(useSession.getState().mode).toBe('quest')
    expect(useGame.getState().state).toEqual(before)
  }

  expect(durable).toEqual(before)
})

it('shows the practice label instead of the objective', () => {
  expect(practiceHeader({ mode: 'practice' } as Session)).toMatch(/Luyện tập/)
  expect(practiceHeader({ mode: 'quest' })).toBe('')
})

// --- Focused matrix coverage ---

it('resets only the entered zone, and adds no reset for studio or gallery', () => {
  const durable = completedSave()

  const school = createPractice(durable, 'school')
  expect(school.progress.lessonsDone).toEqual([])
  expect(school.progress.factoryStepsDone).toEqual(durable.progress.factoryStepsDone)

  const garden = createPractice(durable, 'garden')
  expect(garden.inventory).toEqual({ ...durable.inventory, seeds: 1 })
  expect(garden.progress.lessonsDone).toEqual(durable.progress.lessonsDone)
  expect(garden.progress.factoryStepsDone).toEqual([])

  const factory = createPractice(durable, 'factory')
  expect(factory.progress.factoryStepsDone).toEqual([])
  expect(factory.inventory).toEqual({ ...durable.inventory, carrots: 1 })

  for (const zone of ['studio', 'gallery'] as const) {
    const clone = createPractice(durable, zone)
    expect(clone).not.toBe(durable)
    expect(clone).toEqual(durable)
  }
})

it('selects the practice clone through the active-save route', () => {
  const durable = seedDurable(completedSave())
  useSession.getState().enterPractice(durable, 'factory', RETURN_POSE)

  const session = useSession.getState()
  expect(activeSave(session, useGame.getState().state)).toBe(session.practice)
  expect(activeSave(session, useGame.getState().state)).not.toBe(durable)

  useSession.getState().exitPractice()
  expect(activeSave(useSession.getState(), useGame.getState().state)).toBe(durable)
})

it('keeps quest and unlocks frozen through every practice dispatch', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  const cases: { zone: ZoneId; event: GameEvent }[] = [
    { zone: 'school', event: { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true } },
    { zone: 'garden', event: { type: 'PLANTED' } },
    { zone: 'factory', event: { type: 'FACTORY_STEP', step: 'receive' } },
    {
      zone: 'studio',
      event: { type: 'PAINTING_SAVED', meta: { id: 'painting-3', title: 'Tranh ba', createdAt: 3 } },
    },
    { zone: 'gallery', event: { type: 'TUTORIAL_DONE' } },
  ]

  for (const { zone, event } of cases) {
    const next = advancePractice(createPractice(durable, zone), event, zone)
    expect(next.quest).toEqual(before.quest)
    expect(next.world.unlockedZones).toEqual(before.world.unlockedZones)
  }

  expect(durable).toEqual(before)
})
