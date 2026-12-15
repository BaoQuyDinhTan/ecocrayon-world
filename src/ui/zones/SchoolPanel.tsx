import { useEffect, useRef, useState } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { LESSONS } from '../../game/data/lessons'
import { answer, currentLessonIndex, type AnswerFeedback } from '../../game/lessons'
import { practiceHeader } from '../../game/practice'
import { applyActiveEvent, useActiveSave, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { playSfx } from '../../lib/audio'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'
import { StarBurst } from '../common/StarBurst'
import { ColorMatch } from './school/ColorMatch'
import { LessonCard } from './school/LessonCard'
import { SilhouettePick } from './school/SilhouettePick'

/**
 * School panel: one lesson at a time. Writes only through the event router;
 * the pure `answer` preview supplies feedback and never commits state.
 */
export function SchoolPanel({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const mode = useSession((session) => session.mode)
  const header = practiceHeader({ mode })
  const settings = useGame((store) => store.state.settings)
  const reducedMotion = useReducedMotion(settings.reducedMotion)
  const initialIndex = currentLessonIndex(save.progress.lessonsDone)
  const [stage, setStage] = useState(initialIndex)
  const [finished, setFinished] = useState(initialIndex === -1)
  const [solved, setSolved] = useState(false)
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null)
  const [burst, setBurst] = useState(0)
  const status = useRef<HTMLDivElement>(null)
  const lesson = stage >= 0 ? LESSONS[stage] ?? null : null
  const done = lesson !== null && (solved || save.progress.lessonsDone.includes(lesson.id))
  const message = feedback === 'correct'
    ? COPY['school.feedback.correct']
    : feedback === 'retry'
      ? COPY['school.feedback.retry']
      : ''

  useEffect(() => {
    if (feedback === 'correct') status.current?.focus()
  }, [feedback])

  useEffect(() => {
    if (finished) {
      status.current?.focus()
      return
    }
    if (stage >= 0) {
      const heading = document.querySelector<HTMLElement>('.lesson-stage-card h3')
      heading?.focus()
    }
  }, [stage, finished])

  function submit(lessonId: typeof LESSONS[number]['id'], choiceId: string) {
    const { feedback: result } = answer(save, lessonId, choiceId)
    setFeedback(result)
    playSfx(result === 'correct' ? 'correct' : 'wrong', settings)
    if (result === 'correct') {
      setSolved(true)
      setBurst((count) => count + 1)
    }
    applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId, correct: result === 'correct' })
  }

  function advance() {
    if (stage + 1 >= LESSONS.length) {
      setFinished(true)
      return
    }
    setStage(stage + 1)
    setSolved(false)
    setFeedback(null)
  }

  return (
    <PanelShell
      title={header || COPY['school.title']}
      className="school-card"
      icon="book"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      <div className="school-body school-stage-body" data-feedback={feedback ?? 'idle'}>
        {finished ? (
          <div className="school-complete" role="status" aria-live="polite" tabIndex={-1} ref={status}>
            <NotebookIcon name="check" />
            <h3>{COPY['school.complete.title']}</h3>
            <p>{COPY['school.complete.body']}</p>
            <StarBurst key={burst} />
          </div>
        ) : (
          <>
            <div className="school-progress-row">
              <p className="lesson-progress">
                {COPY['school.progress.current']} {stage + 1}/{LESSONS.length}
              </p>
              <span className="school-progress-dots" aria-hidden="true">
                {LESSONS.map((item, index) => (
                  <span
                    key={item.id}
                    className={`school-progress-dot${index < stage || (index === stage && solved) ? ' done' : index === stage ? ' current' : ''}`}
                  />
                ))}
              </span>
            </div>
            {lesson?.kind === 'name' && (
              <LessonCard lesson={lesson} done={done} onAnswer={(choiceId) => submit(lesson.id, choiceId)} />
            )}
            {lesson?.kind === 'color' && (
              <ColorMatch
                lesson={lesson}
                done={done}
                onAnswer={(choiceId) => submit(lesson.id, choiceId)}
                reducedMotion={reducedMotion}
              />
            )}
            {lesson?.kind === 'silhouette' && (
              <SilhouettePick lesson={lesson} done={done} onAnswer={(choiceId) => submit(lesson.id, choiceId)} />
            )}
            <footer className="school-footer">
              <div className="lesson-feedback" role="status" aria-live="polite" tabIndex={-1} ref={status}>
                {message && (
                  <>
                    <NotebookIcon name={feedback === 'correct' ? 'check' : 'arrow'} />
                    {' '}{message}
                    {feedback === 'correct' && <StarBurst key={burst} />}
                  </>
                )}
              </div>
              {solved && (
                <Button className="school-next" onClick={advance}>
                  {stage + 1 >= LESSONS.length ? COPY['school.finish'] : COPY['school.next']}
                  <NotebookIcon name="arrow" />
                </Button>
              )}
              <Button className="school-close" variant="plain" onClick={onClose}>
                {mode === 'practice' ? COPY['practice.exit'] : COPY['panel.close']}
              </Button>
            </footer>
          </>
        )}
        {finished && (
          <footer className="school-footer">
            <Button className="school-close" variant="plain" onClick={onClose}>
              {mode === 'practice' ? COPY['practice.exit'] : COPY['panel.close']}
            </Button>
          </footer>
        )}
      </div>
    </PanelShell>
  )
}
