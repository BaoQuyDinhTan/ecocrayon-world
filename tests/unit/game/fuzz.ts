import type { FactoryStepId, GameEvent, LessonId, PaintingMeta } from '../../../src/game/types'

const LESSONS: readonly LessonId[] = ['name.carrot', 'color.match', 'shape.carrot']
const FACTORY_STEPS: readonly FactoryStepId[] = [
  'receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack',
]
const PAINTINGS: readonly PaintingMeta[] = [
  { id: 'fuzz-painting-1', title: 'Fuzz painting one', createdAt: 1 },
  { id: 'fuzz-painting-2', title: 'Fuzz painting two', createdAt: 2 },
]

// The opening prefix walks the full quest path in order so later tasks can
// exercise every branch before the random tail repeats the same typed events.
const CATALOG: readonly GameEvent[] = [
  { type: 'TUTORIAL_DONE' },
  { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true },
  { type: 'LESSON_ANSWERED', lessonId: 'color.match', correct: true },
  { type: 'LESSON_ANSWERED', lessonId: 'shape.carrot', correct: true },
  { type: 'PLANTED' },
  { type: 'WATERED' },
  { type: 'WATERED' },
  { type: 'WATERED' },
  { type: 'HARVESTED' },
  ...FACTORY_STEPS.map((step): GameEvent => ({ type: 'FACTORY_STEP', step })),
  ...PAINTINGS.map((meta): GameEvent => ({ type: 'PAINTING_SAVED', meta })),
  { type: 'PAINTING_HUNG', title: 'Fuzz painting one', at: 3 },
  ...LESSONS.map((lessonId): GameEvent => ({ type: 'LESSON_ANSWERED', lessonId, correct: false })),
]

// Deterministic float in [0, 1); identical input always yields identical events.
function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Deterministic, type-valid event sequence for reducer fuzzing. The first
 * `CATALOG.length` entries cover every `GameEvent` variant and payload; the
 * tail repeats them pseudo-randomly. Reused by T16/T19/T27/T30 unchanged.
 */
export function eventFuzz(n: number): GameEvent[] {
  if (!Number.isFinite(n)) return []
  const count = Math.max(0, Math.floor(n))
  const events = CATALOG.slice(0, count)
  const random = mulberry32(0xec0c0a)
  for (let index = events.length; index < count; index += 1) {
    const event = CATALOG[Math.floor(random() * CATALOG.length)]
    if (event) events.push(event)
  }
  return events
}
