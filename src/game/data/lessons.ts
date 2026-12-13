import type { LessonId } from '../types'
import type { CopyKey } from './copy.vi'

export interface LessonChoice {
  id: string
  labelKey: CopyKey
}

export interface ColorTarget extends LessonChoice {
  /** CSS colour used only by the swatch; the label always carries the meaning. */
  swatch: string
}

export type SilhouetteShape = 'carrot' | 'tomato' | 'cucumber'

export interface SilhouetteChoice extends LessonChoice {
  shape: SilhouetteShape
}

export interface NameLesson {
  id: Extract<LessonId, 'name.carrot'>
  kind: 'name'
  promptKey: CopyKey
  choices: readonly LessonChoice[]
  correctChoice: string
}

export interface ColorLesson {
  id: Extract<LessonId, 'color.match'>
  kind: 'color'
  promptKey: CopyKey
  helpKey: CopyKey
  item: LessonChoice
  correctTarget: string
  targets: readonly ColorTarget[]
}

export interface SilhouetteLesson {
  id: Extract<LessonId, 'shape.carrot'>
  kind: 'silhouette'
  promptKey: CopyKey
  choices: readonly SilhouetteChoice[]
  correctChoice: string
}

export type Lesson = NameLesson | ColorLesson | SilhouetteLesson

const nameCarrot: NameLesson = {
  id: 'name.carrot',
  kind: 'name',
  promptKey: 'lesson.name.prompt',
  correctChoice: 'carrot',
  choices: [
    { id: 'beet', labelKey: 'lesson.name.beet' },
    { id: 'carrot', labelKey: 'lesson.name.carrot' },
    { id: 'potato', labelKey: 'lesson.name.potato' },
    { id: 'cabbage', labelKey: 'lesson.name.cabbage' },
  ],
}

const colorMatch: ColorLesson = {
  id: 'color.match',
  kind: 'color',
  promptKey: 'lesson.color.prompt',
  helpKey: 'lesson.color.help',
  item: { id: 'carrot', labelKey: 'item.carrot' },
  correctTarget: 'orange',
  targets: [
    { id: 'orange', labelKey: 'lesson.color.orange', swatch: '#F58220' },
    { id: 'purple', labelKey: 'lesson.color.purple', swatch: '#7E57C2' },
    { id: 'green', labelKey: 'lesson.color.green', swatch: '#4CAF50' },
    { id: 'blue', labelKey: 'lesson.color.blue', swatch: '#4FB3E8' },
  ],
}

const silhouetteCarrot: SilhouetteLesson = {
  id: 'shape.carrot',
  kind: 'silhouette',
  promptKey: 'lesson.shape.prompt',
  correctChoice: 'carrot',
  choices: [
    { id: 'tomato', labelKey: 'lesson.shape.tomato', shape: 'tomato' },
    { id: 'carrot', labelKey: 'lesson.shape.carrot', shape: 'carrot' },
    { id: 'cucumber', labelKey: 'lesson.shape.cucumber', shape: 'cucumber' },
  ],
}

/** Spec §9 school content. Presentation reads these keys; nothing is inline. */
export const LESSONS: readonly Lesson[] = [nameCarrot, colorMatch, silhouetteCarrot]

const lessonById: Record<LessonId, Lesson> = {
  'name.carrot': nameCarrot,
  'color.match': colorMatch,
  'shape.carrot': silhouetteCarrot,
}

export function lessonFor(id: LessonId): Lesson {
  return lessonById[id]
}
