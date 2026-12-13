import { COPY, type CopyKey } from './data/copy.vi'
import { applyFactoryStep } from './factory'
import { applyHang } from './gallery'
import { applyHarvest, applyPlant, applyWater } from './garden'
import { CHAPTER_ORDER } from './invariants'
import { applyPainting } from './paintings'
import { award, awardAll } from './rewards'
import type {
  Chapter,
  FactoryStepId,
  GameEvent,
  LessonId,
  Objective,
  PaintingMeta,
  SaveState,
  ZoneId,
} from './types'
import { unlockZone } from './world'

const LESSONS: readonly LessonId[] = ['name.carrot', 'color.match', 'shape.carrot']

const OBJECTIVE_TABLE: Record<Chapter, { key: CopyKey; zone: ZoneId }> = {
  intro: { key: 'objective.intro', zone: 'school' },
  school: { key: 'objective.school', zone: 'school' },
  garden: { key: 'objective.garden', zone: 'garden' },
  factory: { key: 'objective.factory', zone: 'factory' },
  studio: { key: 'objective.studio', zone: 'studio' },
  gallery: { key: 'objective.gallery', zone: 'gallery' },
  complete: { key: 'objective.complete', zone: 'gallery' },
}

/** The current goal, derived from the chapter and never stored in a save. */
export function objectiveFor(state: SaveState): Objective {
  const { key, zone } = OBJECTIVE_TABLE[state.quest.chapter]
  return { text: COPY[key], zone }
}

function moveChapter(state: SaveState, chapter: Chapter): SaveState {
  if (state.quest.chapter === chapter) return state
  return { ...state, quest: { ...state.quest, chapter } }
}

function moveChapterForward(state: SaveState, chapter: Chapter): SaveState {
  const current = CHAPTER_ORDER.indexOf(state.quest.chapter)
  if (current >= CHAPTER_ORDER.indexOf(chapter)) return state
  return moveChapter(state, chapter)
}

function applyTutorialDone(state: SaveState): SaveState {
  return state.quest.chapter === 'intro' ? moveChapter(state, 'school') : state
}

function applyLessonAnswered(
  state: SaveState,
  lessonId: LessonId,
  correct: boolean,
): SaveState {
  const chapter = state.quest.chapter
  if (!correct || !LESSONS.includes(lessonId)) return state
  if (chapter !== 'intro' && chapter !== 'school') return state
  if (state.progress.lessonsDone.includes(lessonId)) return state

  // Answering before the tutorial finishes still enters the school chapter.
  const normalized = chapter === 'intro' ? moveChapter(state, 'school') : state
  const lessonsDone = [...normalized.progress.lessonsDone, lessonId]
  let next = award(normalized, `lesson.${lessonId}`)
  next = { ...next, progress: { ...next.progress, lessonsDone } }
  if (!LESSONS.every((id) => lessonsDone.includes(id))) return next

  next = awardAll(next, ['item.seeds', 'badge.scholar'])
  return moveChapter(unlockZone(next, 'garden'), 'garden')
}

function applyGardenEvent(
  state: SaveState,
  type: 'PLANTED' | 'WATERED' | 'HARVESTED',
): SaveState {
  if (state.quest.chapter !== 'garden') return state
  if (type === 'PLANTED') return applyPlant(state)
  if (type === 'WATERED') return applyWater(state)

  const harvested = applyHarvest(state)
  if (harvested === state) return state
  return moveChapter(unlockZone(harvested, 'factory'), 'factory')
}

function applyFactoryEvent(state: SaveState, step: FactoryStepId): SaveState {
  if (state.quest.chapter !== 'factory') return state
  const advanced = applyFactoryStep(state, step)
  // Pack is the factory's hand-off: it unlocks the studio and moves the
  // chapter exactly once. Pour and every earlier step stay in the factory.
  if (advanced === state || step !== 'pack') return advanced
  return moveChapter(unlockZone(advanced, 'studio'), 'studio')
}

/**
 * Studio hand-off. Metadata is applied by the pure painting reducer; this
 * branch owns the one-time artist award, the gallery unlock, and the forward
 * chapter move. A duplicate painting id changes nothing, and a save already at
 * the gallery or complete chapter keeps its chapter.
 */
function applyPaintingSaved(state: SaveState, meta: PaintingMeta): SaveState {
  if (CHAPTER_ORDER.indexOf(state.quest.chapter) < CHAPTER_ORDER.indexOf('studio')) return state
  const painted = applyPainting(state, meta)
  if (painted === state) return state

  return moveChapterForward(unlockZone(award(painted, 'badge.artist'), 'gallery'), 'gallery')
}

/**
 * The only quest router. Branches are added incrementally per stage; every
 * event a branch does not own returns the same state reference, and chapter
 * moves are always forward.
 */
export function advance(state: SaveState, event: GameEvent): SaveState {
  switch (event.type) {
    case 'TUTORIAL_DONE':
      return applyTutorialDone(state)
    case 'LESSON_ANSWERED':
      return applyLessonAnswered(state, event.lessonId, event.correct)
    case 'PLANTED':
      return applyGardenEvent(state, 'PLANTED')
    case 'WATERED':
      return applyGardenEvent(state, 'WATERED')
    case 'HARVESTED':
      return applyGardenEvent(state, 'HARVESTED')
    case 'FACTORY_STEP':
      return applyFactoryEvent(state, event.step)
    case 'PAINTING_SAVED':
      return applyPaintingSaved(state, event.meta)
    case 'PAINTING_HUNG':
      return applyHang(state, event.title, event.at)
    default:
      return state
  }
}
