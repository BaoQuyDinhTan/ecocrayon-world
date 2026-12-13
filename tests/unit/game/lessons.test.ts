import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { LESSONS } from '../../../src/game/data/lessons'
import { initialSave } from '../../../src/game/initial'
import { answer, resolveDrop } from '../../../src/game/lessons'
import type { LessonId } from '../../../src/game/types'

const lessonIds: LessonId[] = ['name.carrot', 'color.match', 'shape.carrot']

const rightAnswers: Record<LessonId, string> = {
  'name.carrot': 'carrot',
  'color.match': 'orange',
  'shape.carrot': 'carrot',
}

const wrongAnswers: Record<LessonId, string> = {
  'name.carrot': 'beet',
  'color.match': 'purple',
  'shape.carrot': 'tomato',
}

// --- Verbatim from the plan (Task 14, Step 1) ---

it('a wrong answer gives a retry hint and no penalty', () => {
  const r = answer(initialSave(), 'name.carrot', 'beet')
  expect(r.feedback).toBe('retry')
  expect(r.state.rewards.stars).toBe(0)
  expect(r.state.progress.lessonsDone).toEqual([])
})
it('a correct answer marks the lesson once', () => {
  const a = answer(initialSave(), 'name.carrot', 'carrot').state
  expect(answer(a, 'name.carrot', 'carrot').state.progress.lessonsDone).toEqual(['name.carrot'])
})
it('keyboard lift/drop recognises a correct pair', () => {
  expect(resolveDrop('carrot', 'orange')).toBe(true)
  expect(resolveDrop('carrot', 'purple')).toBe(false)
})

// --- T14 focused coverage ---

it('ships exactly the three spec lessons', () => {
  expect(LESSONS.map((lesson) => lesson.id)).toEqual(lessonIds)
  expect(LESSONS.map((lesson) => lesson.kind)).toEqual(['name', 'color', 'silhouette'])
})

it('references only copy keys that exist', () => {
  for (const lesson of LESSONS) {
    expect(COPY[lesson.promptKey].trim(), lesson.id).not.toBe('')
    if (lesson.kind === 'color') {
      expect(COPY[lesson.helpKey].trim(), lesson.id).not.toBe('')
      expect(COPY[lesson.item.labelKey].trim(), lesson.id).not.toBe('')
      for (const target of lesson.targets) expect(COPY[target.labelKey].trim(), target.id).not.toBe('')
    } else {
      for (const choice of lesson.choices) expect(COPY[choice.labelKey].trim(), choice.id).not.toBe('')
    }
  }
})

it('marks each lesson only on its correct choice', () => {
  for (const lessonId of lessonIds) {
    const wrong = answer(initialSave(), lessonId, wrongAnswers[lessonId])
    expect(wrong.feedback, lessonId).toBe('retry')
    expect(wrong.state.progress.lessonsDone, lessonId).toEqual([])

    const right = answer(initialSave(), lessonId, rightAnswers[lessonId])
    expect(right.feedback, lessonId).toBe('correct')
    expect(right.state.progress.lessonsDone, lessonId).toEqual([lessonId])
  }
})

it('leaves the state reference unchanged on a wrong answer', () => {
  const state = answer(initialSave(), 'name.carrot', 'carrot').state
  expect(answer(state, 'color.match', wrongAnswers['color.match']).state).toBe(state)
})

it('rewards three correct answers exactly once and opens the garden', () => {
  let state = initialSave()
  for (const lessonId of lessonIds) state = answer(state, lessonId, rightAnswers[lessonId]).state

  expect(state.quest.chapter).toBe('garden')
  expect(state.progress.lessonsDone).toEqual(lessonIds)
  expect(state.inventory.seeds).toBe(1)
  expect(state.rewards.badges).toContain('scholar')
  expect(state.rewards.stars).toBe(6)

  const replay = answer(state, 'color.match', rightAnswers['color.match'])
  expect(replay.feedback).toBe('correct')
  expect(replay.state).toBe(state)
})

it('only recognises the documented colour pair', () => {
  const color = LESSONS.find((lesson) => lesson.kind === 'color')
  if (color?.kind !== 'color') throw new Error('Expected a colour lesson')

  expect(color.item.id).toBe('carrot')
  for (const target of color.targets) {
    expect(resolveDrop(color.item.id, target.id), target.id).toBe(target.id === 'orange')
    expect(resolveDrop('leaf', target.id), target.id).toBe(false)
  }
})

it('ignores unknown pair ids instead of treating them as correct', () => {
  expect(resolveDrop('carrot', 'not-a-colour')).toBe(false)
  expect(resolveDrop('not-a-vegetable', 'orange')).toBe(false)
})
