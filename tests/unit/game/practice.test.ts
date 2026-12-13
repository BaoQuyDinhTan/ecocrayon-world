// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { assertDurableInvariants, FACTORY_STEP_ORDER } from '../../../src/game/invariants'
import {
  activeSave,
  advancePractice,
  createPractice,
  isCompletedZone,
  practiceHeader,
} from '../../../src/game/practice'
import {
  applyActive,
  applyActiveEvent,
  useSession,
  type Session,
} from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { SaveState } from '../../../src/game/types'
import {
  completedSave,
  factoryReadySave,
  gardenReadySave,
  packedFactorySave,
  RETURN_POSE,
} from '../../fixtures/saves'

afterEach(() => {
  useSession.setState(useSession.getInitialState(), true)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useGame.getState().reset()
})

function expectFrozen(next: SaveState, durable: SaveState) {
  expect(next.quest).toEqual(durable.quest)
  expect(next.world.unlockedZones).toEqual(durable.world.unlockedZones)
  expect(next.rewards.stars).toBe(durable.rewards.stars)
  expect(next.rewards.badges).toEqual(durable.rewards.badges)
  expect(next.rewards.awarded).toEqual(durable.rewards.awarded)
}

// --- Verbatim from the plan (Task 13A, Step 1) ---

it('resets only the entered zone in the clone', () => {
  const durable = completedSave()
  const clone = createPractice(durable, 'garden')
  expect(clone.inventory).toMatchObject({ planted: false, waterings: 0, seeds: 1 })
  expect(clone.progress.lessonsDone).toEqual(durable.progress.lessonsDone)
  expect(clone.rewards).toEqual(durable.rewards)
  expect(durable.inventory.planted).toBe(false) // original untouched
})
it('never writes the durable store or localStorage', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  const setItem = vi.fn()
  useGame.setState({ state: structuredClone(durable) })
  vi.stubGlobal('localStorage', { setItem, getItem: vi.fn(() => null), removeItem: vi.fn() })
  useSession.getState().enterPractice(durable, 'school', { sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true })
  useSession.getState().exitPractice()
  expect(durable).toEqual(before)
  expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
})
it('restores the pre-entry scene and position', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  useSession.getState().enterPractice(durable, 'factory', { sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  expect(useSession.getState().mode).toBe('practice')
  expect(useSession.getState().exitPractice()).toEqual({ sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  expect(useSession.getState().mode).toBe('quest')
})
it('labels practice in the HUD', () =>
  expect(practiceHeader({ mode: 'practice' } as Session)).toMatch(/Luyện tập/))
it('offers practice only for a completed zone', () => {
  const save = completedSave()
  expect(isCompletedZone(save, 'garden')).toBe(true)
  expect(isCompletedZone(initialSave(), 'garden')).toBe(false)
  useSession.getState().offerPractice('garden')
  expect(useSession.getState().practicePrompt).toBe('garden')
  useSession.getState().dismissPractice()
  expect(useSession.getState().practicePrompt).toBeNull()
})

// --- T13A focused coverage ---

it('deep-clones the durable save before the garden reset', () => {
  const durable = completedSave()
  durable.inventory.planted = true
  durable.inventory.waterings = 1
  durable.inventory.seeds = 0
  const before = structuredClone(durable)

  const clone = createPractice(durable, 'garden')
  expect(clone).not.toBe(durable)
  expect(clone.inventory).not.toBe(durable.inventory)
  expect(clone.inventory).toMatchObject({ planted: false, waterings: 0, seeds: 1 })
  expect(clone.progress.lessonsDone).toEqual(durable.progress.lessonsDone)
  // Replaying the harvest sets the carrot, so INV4 requires the completed
  // factory prefix to be absent from the garden clone.
  expect(clone.progress.factoryStepsDone).toEqual([])
  expect(clone.rewards).toEqual(durable.rewards)
  expect(durable).toEqual(before)
})

it('applies only the school and factory progress resets', () => {
  const durable = completedSave()

  const school = createPractice(durable, 'school')
  expect(school.progress.lessonsDone).toEqual([])
  expect(school.progress.factoryStepsDone).toEqual(durable.progress.factoryStepsDone)
  expect(school.inventory).toEqual(durable.inventory)

  const factory = createPractice(durable, 'factory')
  expect(factory.progress.factoryStepsDone).toEqual([])
  expect(factory.progress.lessonsDone).toEqual(durable.progress.lessonsDone)
  expect(factory.inventory).toEqual({ ...durable.inventory, carrots: 1 })
  expect(durable.inventory.carrots).toBe(0)
  expect(durable.progress.factoryStepsDone).toHaveLength(8)

  for (const zone of ['studio', 'gallery'] as const) {
    const clone = createPractice(durable, zone)
    expect(clone).not.toBe(durable)
    expect(clone).toEqual(durable)
  }
})

it('replays a school reset without moving the chapter, unlocks, or reward ledger', () => {
  const durable = completedSave()
  const practice = createPractice(durable, 'school')
  expect(practice.progress.lessonsDone).toEqual([])

  const first = advancePractice(
    practice,
    { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true },
    'school',
  )
  expect(first.progress.lessonsDone).toEqual(['name.carrot'])
  expectFrozen(first, durable)

  let all = first
  for (const lessonId of ['color.match', 'shape.carrot'] as const) {
    all = advancePractice(all, { type: 'LESSON_ANSWERED', lessonId, correct: true }, 'school')
  }
  expect(all.progress.lessonsDone).toEqual(['name.carrot', 'color.match', 'shape.carrot'])
  expectFrozen(all, durable)
})

it('replays the garden flow without moving the chapter, unlocks, or rewards', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  const practice = createPractice(durable, 'garden')
  expect(practice.inventory).toMatchObject({ seeds: 1, planted: false, waterings: 0 })

  let next = advancePractice(practice, { type: 'PLANTED' }, 'garden')
  expect(next.inventory).toMatchObject({ seeds: 0, planted: true, waterings: 0 })

  for (let watering = 0; watering < 3; watering += 1) {
    next = advancePractice(next, { type: 'WATERED' }, 'garden')
  }
  expect(next.inventory.waterings).toBe(3)
  expect(next.rewards.greenPoints).toBe(durable.rewards.greenPoints)

  next = advancePractice(next, { type: 'HARVESTED' }, 'garden')
  expect(next.inventory).toMatchObject({ carrots: 1, planted: false, waterings: 0 })
  expect(next.rewards.greenPoints).toBe(durable.rewards.greenPoints)
  expectFrozen(next, durable)
  expect(durable).toEqual(before)
})

it('replays all eight factory steps on the clone without touching the durable hand-off', () => {
  const durable = packedFactorySave()
  const before = structuredClone(durable)
  useGame.setState({ state: durable })
  const durableRef = useGame.getState().state
  const stored = localStorage.getItem('ecocrayon-save')
  useSession.getState().enterPractice(durable, 'factory', RETURN_POSE)
  expect(useSession.getState().practice?.progress.factoryStepsDone).toEqual([])

  for (const step of FACTORY_STEP_ORDER) {
    applyActiveEvent({ type: 'FACTORY_STEP', step })
  }

  const clone = useSession.getState().practice
  expect(clone?.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(clone?.inventory.crayonBoxes).toBe(1)
  expect(clone?.rewards.badges).toContain('maker')
  expect(clone?.quest).toEqual(durable.quest)
  expect(clone?.world.unlockedZones).toEqual(durable.world.unlockedZones)
  expect(useGame.getState().state).toBe(durableRef)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(durable).toEqual(before)
})

it('returns the input reference when the staged natural chapter makes no change', () => {
  const practice = createPractice(completedSave(), 'school')
  expect(advancePractice(practice, { type: 'TUTORIAL_DONE' }, 'school')).toBe(practice)
})

it('selects the practice clone when present and the durable save otherwise', () => {
  const durable = completedSave()
  const clone = createPractice(durable, 'gallery')
  expect(activeSave({ practice: null }, durable)).toBe(durable)
  expect(activeSave({ practice: clone }, durable)).toBe(clone)
  expect(clone).not.toBe(durable)
})

it('stages factory practice inside the factory scene at the approved spawn', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  const clone = createPractice(durable, 'factory')

  expect(clone.world.sceneId).toBe('factory')
  expect(clone.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(durable).toEqual(before)
  expect(durable.world.sceneId).toBe('village')
})

it('leaves every other practice clone in the durable scene', () => {
  const durable = completedSave()
  for (const zone of ['school', 'garden', 'studio', 'gallery'] as const) {
    expect(createPractice(durable, zone).world).toEqual(durable.world)
  }
})

it('compares completion against the fixed chapter order, never the plaza', () => {
  const base = completedSave()
  expect(isCompletedZone({ ...base, quest: { chapter: 'school' } }, 'school')).toBe(false)
  expect(isCompletedZone({ ...base, quest: { chapter: 'garden' } }, 'school')).toBe(true)
  expect(isCompletedZone({ ...base, quest: { chapter: 'garden' } }, 'garden')).toBe(false)
  expect(isCompletedZone({ ...base, quest: { chapter: 'factory' } }, 'garden')).toBe(true)
  expect(isCompletedZone({ ...base, quest: { chapter: 'factory' } }, 'factory')).toBe(false)
  expect(isCompletedZone({ ...base, quest: { chapter: 'studio' } }, 'factory')).toBe(true)
  expect(isCompletedZone({ ...base, quest: { chapter: 'studio' } }, 'studio')).toBe(false)
  expect(isCompletedZone({ ...base, quest: { chapter: 'gallery' } }, 'studio')).toBe(true)
  expect(isCompletedZone({ ...base, quest: { chapter: 'gallery' } }, 'gallery')).toBe(false)
  expect(isCompletedZone({ ...base, quest: { chapter: 'complete' } }, 'gallery')).toBe(true)
  expect(isCompletedZone(base, 'plaza')).toBe(false)
})

it('returns an empty practice header outside practice mode', () => {
  expect(practiceHeader({ mode: 'quest' })).toBe('')
})

it('passes the completed fixture through the durable invariant gate', () => {
  expect(() => assertDurableInvariants(completedSave())).not.toThrow()
})

it('passes the garden-ready fixture through the durable invariant gate', () => {
  const save = gardenReadySave()
  expect(() => assertDurableInvariants(save)).not.toThrow()
  expect(save.quest.chapter).toBe('garden')
  expect(save.inventory).toEqual({ seeds: 1, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 })
  expect(save.progress.lessonsDone).toEqual(['name.carrot', 'color.match', 'shape.carrot'])
  expect(save.rewards.stars).toBe(6)
  expect(save.rewards.greenPoints).toBe(0)
  expect(save.rewards.badges).toEqual(['scholar'])
  expect(save.world.unlockedZones).toContain('garden')
  expect(save.rewards.awarded).toEqual([
    'lesson.name.carrot',
    'lesson.color.match',
    'lesson.shape.carrot',
    'item.seeds',
    'badge.scholar',
  ])
})

it('passes the factory-ready fixture through the durable invariant gate', () => {
  const save = factoryReadySave()
  expect(() => assertDurableInvariants(save)).not.toThrow()
  expect(save.quest.chapter).toBe('factory')
  expect(save.inventory).toEqual({ seeds: 0, carrots: 1, crayonBoxes: 0, planted: false, waterings: 0 })
  expect(save.progress.lessonsDone).toEqual(['name.carrot', 'color.match', 'shape.carrot'])
  expect(save.progress.factoryStepsDone).toEqual([])
  expect(save.rewards.stars).toBe(9)
  expect(save.rewards.greenPoints).toBe(3)
  expect(save.rewards.badges).toEqual(['scholar', 'gardener'])
  expect(save.world.unlockedZones).toEqual(['plaza', 'school', 'garden', 'factory'])
  expect(save.rewards.awarded).toEqual([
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
  ])
})

it('passes the packed factory fixture through the durable invariant gate', () => {
  const save = packedFactorySave()
  expect(() => assertDurableInvariants(save)).not.toThrow()
  expect(save.quest.chapter).toBe('studio')
  expect(save.inventory).toEqual({ seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 })
  expect(save.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(save.rewards.stars).toBe(13)
  expect(save.rewards.greenPoints).toBe(3)
  expect(save.rewards.badges).toEqual(['scholar', 'gardener', 'maker'])
  expect(save.world.unlockedZones).toEqual(['plaza', 'school', 'garden', 'factory', 'studio'])
  expect(save.rewards.awarded).toEqual([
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
  ])
})

it('routes applyActive writes to the practice clone only', () => {
  const durable = completedSave()
  useSession.getState().enterPractice(durable, 'school', RETURN_POSE)
  const practice = useSession.getState().practice
  expect(practice).not.toBeNull()

  applyActive((state) => ({ ...state, player: { ...state.player, name: 'Lan' } }))
  expect(useSession.getState().practice?.player.name).toBe('Lan')
  expect(useSession.getState().practice).not.toBe(practice)
  expect(durable.player.name).toBe('Bin')
})

it('routes applyActive writes to the durable store outside practice', () => {
  applyActive((state) => ({ ...state, player: { ...state.player, name: 'Lan' } }))
  expect(useGame.getState().state.player.name).toBe('Lan')
})

it('routes applyActiveEvent through advance outside practice', () => {
  applyActiveEvent({ type: 'TUTORIAL_DONE' })
  expect(useGame.getState().state.quest.chapter).toBe('school')
})

it('routes applyActiveEvent to the practice clone inside practice', () => {
  useSession.getState().enterPractice(completedSave(), 'school', RETURN_POSE)
  applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId: 'color.match', correct: true })
  expect(useSession.getState().practice?.progress.lessonsDone).toEqual(['color.match'])
  expect(useGame.getState().state.progress.lessonsDone).toEqual([])
})

it('clears every practice field and returns to quest mode on resetWorld', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  useSession.getState().enterPractice(durable, 'gallery', RETURN_POSE)
  expect(useSession.getState().practiceBaseline).not.toBeNull()
  useSession.getState().resetWorld()
  expect(useSession.getState()).toMatchObject({
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practicePrompt: null,
    practiceReturn: null,
    practiceBaseline: null,
  })
})

it('leaves no practice state after exit and returns null without an active clone', () => {
  expect(useSession.getState().exitPractice()).toBeNull()
  const durable = completedSave()
  useGame.setState({ state: durable })
  useSession.getState().enterPractice(durable, 'factory', RETURN_POSE)
  expect(useSession.getState().practice).not.toBeNull()
  expect(useSession.getState().exitPractice()).toEqual(RETURN_POSE)
  expect(useSession.getState()).toMatchObject({
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practicePrompt: null,
    practiceReturn: null,
    practiceBaseline: null,
    panel: null,
    frameloop: 'always',
    nearbyZone: null,
  })
})

it('throws INV10 when the durable save is tampered with during practice', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  useSession.getState().enterPractice(durable, 'school', RETURN_POSE)
  useGame.getState().setSave((state) => ({ ...state, player: { ...state.player, name: 'Tam' } }))

  expect(() => useSession.getState().exitPractice()).toThrow('INV10')
  expect(useSession.getState().mode).toBe('quest')
  expect(useSession.getState().practiceBaseline).toBeNull()
})
