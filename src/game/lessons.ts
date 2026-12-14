import { advance } from './advance'
import { LESSONS, lessonFor } from './data/lessons'
import type { LessonId, SaveState } from './types'

export type AnswerFeedback = 'correct' | 'retry'

/** First incomplete lesson in the approved order; -1 means all three are done. */
export function currentLessonIndex(done: readonly LessonId[]): number {
  return LESSONS.findIndex((lesson) => !done.includes(lesson.id))
}

export interface AnswerResult {
  state: SaveState
  feedback: AnswerFeedback
}

/** Select-target draft: the lifted item and the highlighted target. */
export type DraftAnswer = {
  lifted: string | null
  target: string | null
}

/** A colour target is correct only when the lesson data says it matches. */
export function resolveDrop(item: string, target: string): boolean {
  return LESSONS.some((lesson) => (
    lesson.kind === 'color' && lesson.item.id === item && lesson.correctTarget === target
  ))
}

export function isCorrectChoice(lessonId: LessonId, choiceId: string): boolean {
  const lesson = lessonFor(lessonId)
  return lesson.kind === 'color'
    ? resolveDrop(lesson.item.id, choiceId)
    : lesson.correctChoice === choiceId
}

/**
 * Pure view-model wrapper over the quest router. It reports feedback and the
 * advanced state for preview only; the panel writes the event through
 * `applyActiveEvent`, never by committing this result.
 */
export function answer(state: SaveState, lessonId: LessonId, choiceId: string): AnswerResult {
  const correct = isCorrectChoice(lessonId, choiceId)
  return {
    state: advance(state, { type: 'LESSON_ANSWERED', lessonId, correct }),
    feedback: correct ? 'correct' : 'retry',
  }
}
