import { COPY } from '../../../game/data/copy.vi'
import type { SilhouetteChoice, SilhouetteLesson } from '../../../game/data/lessons'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'

function Silhouette({ shape }: { shape: SilhouetteChoice['shape'] }) {
  return (
    <svg className="lesson-silhouette" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {shape === 'carrot' && (
        <>
          <path d="M42 14c1 5-4 14-9 21-4 5-8 9-12 8-4-1-5-5-2-10 5-8 13-17 19-20 2-1 4-1 4 1Z" fill="currentColor" />
          <path d="M43 13c1-4 4-7 8-8M46 17c3-3 6-4 10-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {shape === 'tomato' && (
        <>
          <circle cx="32" cy="37" r="16" fill="currentColor" />
          <path d="M32 22l-7-8m7 8 7-8m-7 8V9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {shape === 'cucumber' && (
        <rect x="22" y="16" width="20" height="38" rx="10" transform="rotate(-28 32 35)" fill="currentColor" />
      )}
    </svg>
  )
}

/** Silhouette lesson: large unlabelled shapes with accessible names. */
export function SilhouettePick({ lesson, done, onAnswer }: {
  lesson: SilhouetteLesson
  done: boolean
  onAnswer: (choiceId: string) => void
}) {
  return (
    <article className="lesson-card lesson-stage-card lesson-silhouette-card" data-lesson={lesson.id} data-done={done}>
      <div className="lesson-illustration lesson-silhouette-stage">
        <div className="silhouette-choices">
          {lesson.choices.map((choice) => (
            <Button
              key={choice.id}
              variant="plain"
              className={`silhouette-choice${done && choice.id === lesson.correctChoice ? ' correct' : ''}`}
              aria-label={COPY[choice.labelKey]}
              disabled={done}
              onClick={() => onAnswer(choice.id)}
            >
              <Silhouette shape={choice.shape} />
            </Button>
          ))}
        </div>
      </div>
      <div className="lesson-copy">
        <p className="lesson-kicker">{COPY['school.instruction.shape']}</p>
        <h3 tabIndex={-1}>{COPY[lesson.promptKey]}</h3>
        {done && <p className="lesson-done"><NotebookIcon name="check" />{COPY['school.lessonDone']}</p>}
      </div>
    </article>
  )
}
