import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import { initialSave } from '../../../src/game/initial'
import { assertInvariants, FACTORY_STEP_ORDER } from '../../../src/game/invariants'
import type { Chapter, GameEvent, SaveState } from '../../../src/game/types'
import {
  completedSave,
  factoryReadySave,
  galleryReadySave,
  gardenReadySave,
  packedFactorySave,
} from '../../fixtures/saves'

/**
 * An exhaustive name function. A new GameEvent union member makes this switch
 * fail to return on every path, so the matrix cannot silently miss a variant.
 */
function eventName(event: GameEvent): string {
  switch (event.type) {
    case 'TUTORIAL_DONE':
      return 'tutorial'
    case 'LESSON_ANSWERED':
      return `lesson:${event.lessonId}`
    case 'PLANTED':
      return 'planted'
    case 'WATERED':
      return 'watered'
    case 'HARVESTED':
      return 'harvested'
    case 'FACTORY_STEP':
      return `factory:${event.step}`
    case 'PAINTING_SAVED':
      return 'painting-saved'
    case 'PAINTING_HUNG':
      return 'painting-hung'
  }
}

const EVENTS: GameEvent[] = [
  { type: 'TUTORIAL_DONE' },
  { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true },
  { type: 'PLANTED' },
  { type: 'WATERED' },
  { type: 'HARVESTED' },
  { type: 'FACTORY_STEP', step: 'receive' },
  { type: 'PAINTING_SAVED', meta: { id: 'matrix-1', title: 'Matrix', createdAt: 1 } },
  { type: 'PAINTING_HUNG', title: 'Matrix', at: 1_700_000_000_000 },
]

it('names every GameEvent variant exactly once', () => {
  expect(EVENTS.map(eventName)).toEqual([
    'tutorial',
    'lesson:name.carrot',
    'planted',
    'watered',
    'harvested',
    'factory:receive',
    'painting-saved',
    'painting-hung',
  ])
})

it('applies every event at a legal chapter without breaking invariants', () => {
  const school = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  const planted = advance(gardenReadySave(), { type: 'PLANTED' })
  const wateredOnce = advance(planted, { type: 'WATERED' })
  const ready = advance(advance(wateredOnce, { type: 'WATERED' }), { type: 'WATERED' })
  const legal: Array<[GameEvent, SaveState]> = [
    [{ type: 'TUTORIAL_DONE' }, initialSave()],
    [{ type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true }, school],
    [{ type: 'PLANTED' }, gardenReadySave()],
    [{ type: 'WATERED' }, planted],
    [{ type: 'HARVESTED' }, ready],
    [{ type: 'FACTORY_STEP', step: 'receive' }, factoryReadySave()],
    [{ type: 'PAINTING_SAVED', meta: { id: 'matrix-2', title: 'Matrix', createdAt: 2 } }, packedFactorySave()],
    [{ type: 'PAINTING_HUNG', title: 'Matrix', at: 1_700_000_000_000 }, galleryReadySave()],
  ]

  for (const [event, state] of legal) {
    const next = advance(state, event)
    expect(() => assertInvariants(next), eventName(event)).not.toThrow()
    if (event.type === 'WATERED') expect(next.rewards.greenPoints).toBeGreaterThanOrEqual(1)
    if (event.type === 'PLANTED') expect(next.inventory.planted).toBe(true)
    if (event.type === 'PAINTING_SAVED') expect(next.paintings.length).toBeGreaterThan(0)
    if (event.type === 'PAINTING_HUNG') expect(next.flags.certificateAt).not.toBeNull()
  }
})

it('leaves an out-of-chapter event inert', () => {
  const chapters: Array<[Chapter, GameEvent]> = [
    ['intro', { type: 'PLANTED' }],
    ['intro', { type: 'WATERED' }],
    ['intro', { type: 'HARVESTED' }],
    ['intro', { type: 'FACTORY_STEP', step: 'receive' }],
    ['intro', { type: 'PAINTING_SAVED', meta: { id: 'bad', title: 'Bad', createdAt: 1 } }],
    ['studio', { type: 'PAINTING_HUNG', title: 'Bad', at: 1 }],
    ['school', { type: 'HARVESTED' }],
    ['garden', { type: 'FACTORY_STEP', step: 'receive' }],
    ['factory', { type: 'PAINTING_SAVED', meta: { id: 'bad', title: 'Bad', createdAt: 1 } }],
  ]
  for (const [chapter, event] of chapters) {
    const state = { ...initialSave(), quest: { chapter } }
    expect(advance(state, event), `${chapter}:${eventName(event)}`).toBe(state)
  }
})

it('keeps a completed save stable for hang and tutorial events', () => {
  const complete = completedSave()
  expect(advance(complete, { type: 'PAINTING_HUNG', title: 'Again', at: 2 })).toBe(complete)
  expect(advance(complete, { type: 'TUTORIAL_DONE' })).toBe(complete)
})
