import { useEffect, useRef, useState } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { LESSONS } from '../../game/data/lessons'
import { answer, type AnswerFeedback } from '../../game/lessons'
import { practiceHeader } from '../../game/practice'
import { applyActiveEvent, useActiveSave, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { playSfx } from '../../lib/audio'
import type { LessonId } from '../../game/types'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'
import { StarBurst } from '../common/StarBurst'
import { ColorMatch } from './school/ColorMatch'
import { LessonCard } from './school/LessonCard'
import { SilhouettePick } from './school/SilhouettePick'

/**
 * School panel. Reads the active save (practice clone or durable) and writes
 * answers only through `applyActiveEvent`; the pure `answer` result is used for
 * feedback, never committed. Exit behavior belongs to `app/PanelHost`.
 */
export function SchoolPanel({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const mode = useSession((session) => session.mode)
  const header = practiceHeader({ mode })
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null)
  const [burst, setBurst] = useState(0)
  const settings = useGame((store) => store.state.settings)
  const status = useRef<HTMLParagraphElement>(null)
  const doneCount = useRef(save.progress.lessonsDone.length)

  const done = save.progress.lessonsDone
  const allDone = LESSONS.every((lesson) => done.includes(lesson.id))

  // A correct answer disables its controls; move focus to the in-dialog status
  // so focus cannot fall to the page behind the trap.
  useEffect(() => {
    if (done.length > doneCount.current) status.current?.focus()
    doneCount.current = done.length
  }, [done])

  function submit(lessonId: LessonId, choiceId: string) {
    const { feedback: result } = answer(save, lessonId, choiceId)
    setFeedback(result)
    playSfx(result === 'correct' ? 'correct' : 'wrong', settings)
    if (result === 'correct') setBurst((count) => count + 1)
    applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId, correct: result === 'correct' })
  }

  const message = allDone
    ? COPY['school.allDone']
    : feedback === 'correct'
      ? COPY['school.feedback.correct']
      : feedback === 'retry'
        ? COPY['school.feedback.retry']
        : ''

  return (
    <PanelShell
      title={header || COPY['school.title']}
      className="school-card"
      icon="book"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      <div className="school-body" data-feedback={feedback ?? 'idle'}>
        <p className="lesson-progress">{COPY['school.progress']}: {done.length}/{LESSONS.length}</p>
        {LESSONS.map((lesson) => {
          const lessonDone = done.includes(lesson.id)
          const onAnswer = (choiceId: string) => submit(lesson.id, choiceId)
          if (lesson.kind === 'name') {
            return <LessonCard key={lesson.id} lesson={lesson} done={lessonDone} onAnswer={onAnswer} />
          }
          if (lesson.kind === 'color') {
            return <ColorMatch key={lesson.id} lesson={lesson} done={lessonDone} onAnswer={onAnswer} />
          }
          return <SilhouettePick key={lesson.id} lesson={lesson} done={lessonDone} onAnswer={onAnswer} />
        })}
        <footer className="school-footer">
          <p className="lesson-feedback" role="status" aria-live="polite" tabIndex={-1} ref={status}>
            {message && (
              <>
                <NotebookIcon name={allDone || feedback === 'correct' ? 'check' : 'arrow'} />
                {' '}{message}
                {feedback === 'correct' && <StarBurst key={burst} />}
              </>
            )}
          </p>
          <Button className="school-close" variant="plain" onClick={onClose}>
            {mode === 'practice' ? COPY['practice.exit'] : COPY['panel.close']}
          </Button>
        </footer>
      </div>
    </PanelShell>
  )
}
