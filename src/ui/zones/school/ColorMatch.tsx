import { useState } from 'react'
import { COPY } from '../../../game/data/copy.vi'
import type { ColorLesson } from '../../../game/data/lessons'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'
import { CarrotArt } from './CarrotArt'

/**
 * Direct colour-fill lesson: one colour click applies it to the large outline.
 * The approved simplification replaces drag-and-drop; keyboard users get the
 * same native colour buttons.
 */
export function ColorMatch({ lesson, done, onAnswer }: {
  lesson: ColorLesson
  done: boolean
  onAnswer: (targetId: string) => void
}) {
  const [applied, setApplied] = useState<string | null>(null)
  const appliedTarget = lesson.targets.find((target) => target.id === applied)

  return (
    <article className="lesson-card lesson-stage-card" data-lesson={lesson.id} data-done={done}>
      <div className="lesson-illustration">
        <CarrotArt variant="outline" fill={appliedTarget?.swatch} />
      </div>
      <div className="lesson-copy">
        <p className="lesson-kicker">{COPY['school.instruction.color']}</p>
        <h3 tabIndex={-1}>{COPY[lesson.promptKey]}</h3>
        <div className="colour-targets colour-grid">
          {lesson.targets.map((target) => (
            <Button
              key={target.id}
              variant="plain"
              className="colour-target"
              aria-pressed={applied === target.id}
              disabled={done}
              onClick={() => {
                if (done) return
                setApplied(target.id)
                onAnswer(target.id)
              }}
            >
              <span className="colour-swatch" aria-hidden="true" style={{ background: target.swatch }} />
              {COPY[target.labelKey]}
            </Button>
          ))}
        </div>
        {done && <p className="lesson-done"><NotebookIcon name="check" />{COPY['school.lessonDone']}</p>}
      </div>
    </article>
  )
}
