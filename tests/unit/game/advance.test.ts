import { expect, it } from 'vitest'
import { advance, objectiveFor } from '../../../src/game/advance'
import { initialSave } from '../../../src/game/initial'
import { assertInvariants, CHAPTER_ORDER } from '../../../src/game/invariants'
import type { Chapter, GameEvent, SaveState, ZoneId } from '../../../src/game/types'
import { unlockZone } from '../../../src/game/world'
import { eventFuzz } from './fuzz'

// --- Verbatim from the plan (Task 13, Step 1) ---

it('tutorial moves intro → school', () =>
  expect(advance(initialSave(), { type: 'TUTORIAL_DONE' }).quest.chapter).toBe('school'))
it('is monotonic — an old event cannot move the chapter back', () => {
  const s = { ...initialSave(), quest: { chapter: 'factory' as const } }
  expect(advance(s, { type: 'TUTORIAL_DONE' }).quest).toEqual(s.quest)
})
it('three correct lessons award the school table once and unlock the garden', () => {
  let s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const)
    s = advance(s, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  expect(s.quest.chapter).toBe('garden')
  expect(s.world.unlockedZones).toContain('garden')
  expect(s.inventory.seeds).toBe(1)
  expect(s.rewards.stars).toBe(6)
  expect(s.rewards.badges).toContain('scholar')
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true }).rewards.stars).toBe(s.rewards.stars)
})
it('ignores an event that does not match the chapter', () => {
  const s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  expect(advance(s, { type: 'HARVESTED' })).toEqual(s)
})
it('derives the objective without storing it', () =>
  expect(objectiveFor({ ...initialSave(), quest: { chapter: 'garden' } }).text).toMatch(/khu vườn/i))
it('keeps invariants over a fuzz sequence of random events', () => {
  let s = initialSave()
  for (const event of eventFuzz(200)) {
    s = advance(s, event)
    expect(() => assertInvariants(s)).not.toThrow()
  }
})

// --- Focused coverage for the T13 stage machine ---

it('normalizes a lesson answered directly from intro to school', () => {
  const s = advance(initialSave(), { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true })
  expect(s.quest.chapter).toBe('school')
  expect(s.progress.lessonsDone).toEqual(['name.carrot'])
  expect(s.rewards.awarded).toEqual(['lesson.name.carrot'])
  expect(s.rewards.stars).toBe(2)
})

it('ignores a wrong answer with no reward or progress', () => {
  const s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: false })).toBe(s)
})

it('ignores a duplicate correct lesson without granting twice', () => {
  const s = advance(initialSave(), { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true })
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true })).toBe(s)
})

it('awards the third lesson, seed and scholar badge exactly once', () => {
  let s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const)
    s = advance(s, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  expect(s.progress.lessonsDone).toEqual(['name.carrot', 'color.match', 'shape.carrot'])
  expect(s.rewards.awarded).toEqual([
    'lesson.name.carrot',
    'lesson.color.match',
    'lesson.shape.carrot',
    'item.seeds',
    'badge.scholar',
  ])
  expect(s.rewards.badges).toEqual(['scholar'])
  expect(s.world.unlockedZones).toEqual(['plaza', 'school', 'garden'])
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'shape.carrot', correct: true })).toBe(s)
})

it('does not complete the school table for duplicate lesson ids in a shape-valid save', () => {
  const s: SaveState = {
    ...initialSave(),
    quest: { chapter: 'school' },
    progress: {
      ...initialSave().progress,
      lessonsDone: ['name.carrot', 'name.carrot'],
    },
    rewards: {
      ...initialSave().rewards,
      stars: 2,
      awarded: ['lesson.name.carrot'],
    },
  }
  const next = advance(s, { type: 'LESSON_ANSWERED', lessonId: 'color.match', correct: true })
  expect(next.quest.chapter).toBe('school')
  expect(next.world.unlockedZones).not.toContain('garden')
  expect(next.inventory.seeds).toBe(0)
  expect(next.rewards.badges).toEqual([])
  expect(next.rewards.awarded).toEqual(['lesson.name.carrot', 'lesson.color.match'])
})

it('ignores every event branch this task has not implemented yet', () => {
  const s = { ...initialSave(), quest: { chapter: 'garden' as const } }
  const events: GameEvent[] = [
    { type: 'FACTORY_STEP', step: 'receive' },
    { type: 'PAINTING_SAVED', meta: { id: 'painting-1', title: 'Một', createdAt: 1 } },
    { type: 'PAINTING_HUNG', title: 'Một', at: 2 },
  ]
  for (const event of events) expect(advance(s, event)).toBe(s)
})

it('guards garden events outside the garden chapter', () => {
  const s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  const events: GameEvent[] = [
    { type: 'PLANTED' },
    { type: 'WATERED' },
    { type: 'HARVESTED' },
  ]
  for (const event of events) expect(advance(s, event)).toBe(s)
})

it('plants, waters, and harvests through the garden chapter', () => {
  let s: SaveState = {
    ...initialSave(),
    quest: { chapter: 'garden' },
    world: { ...initialSave().world, unlockedZones: ['plaza', 'school', 'garden'] },
    inventory: { ...initialSave().inventory, seeds: 1 },
  }
  s = advance(s, { type: 'PLANTED' })
  expect(s.inventory.planted).toBe(true)

  for (let watering = 0; watering < 3; watering += 1) s = advance(s, { type: 'WATERED' })
  expect(s.rewards.greenPoints).toBe(3)

  s = advance(s, { type: 'HARVESTED' })
  expect(s.quest.chapter).toBe('factory')
  expect(s.world.unlockedZones).toContain('factory')
  expect(s.inventory.carrots).toBe(1)
  expect(() => assertInvariants(s)).not.toThrow()
})

it('keeps earlier lesson guards after the garden opens', () => {
  let s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const)
    s = advance(s, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: false })).toBe(s)
})

it('maps every chapter to an objective zone and non-empty copy', () => {
  const zones: Record<Chapter, ZoneId> = {
    intro: 'school',
    school: 'school',
    garden: 'garden',
    factory: 'factory',
    studio: 'studio',
    gallery: 'gallery',
    complete: 'gallery',
  }
  for (const chapter of CHAPTER_ORDER) {
    const state = { ...initialSave(), quest: { chapter } }
    const objective = objectiveFor(state)
    expect(objective.zone, chapter).toBe(zones[chapter])
    expect(objective.text.trim(), chapter).not.toBe('')
    expect('objective' in state, chapter).toBe(false)
  }
})

it('unlocks a zone monotonically without reordering the list', () => {
  const s = unlockZone(initialSave(), 'garden')
  expect(s.world.unlockedZones).toEqual(['plaza', 'school', 'garden'])
  expect(unlockZone(s, 'garden')).toBe(s)
})

it('generates a deterministic fuzz sequence covering every event variant', () => {
  const events = eventFuzz(200)
  expect(events).toHaveLength(200)
  expect(eventFuzz(200)).toEqual(events)
  expect(new Set(events.map(({ type }) => type))).toEqual(new Set([
    'TUTORIAL_DONE',
    'LESSON_ANSWERED',
    'PLANTED',
    'WATERED',
    'HARVESTED',
    'FACTORY_STEP',
    'PAINTING_SAVED',
    'PAINTING_HUNG',
  ]))
})
