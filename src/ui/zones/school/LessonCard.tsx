import { COPY } from '../../../game/data/copy.vi'
import type { NameLesson } from '../../../game/data/lessons'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'
import { CarrotArt } from './CarrotArt'

function speechAvailable(): boolean {
  return typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
}

function speak(text: string) {
  if (!speechAvailable()) return
  const utterance = new window.SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
}

/** English-name lesson: large illustration, pronunciation and four large words. */
export function LessonCard({ lesson, done, onAnswer }: {
  lesson: NameLesson
  done: boolean
  onAnswer: (choiceId: string) => void
}) {
  const correctChoice = lesson.choices.find((choice) => choice.id === lesson.correctChoice)

  return (
    <article className="lesson-card lesson-stage-card" data-lesson={lesson.id} data-done={done}>
      <div className="lesson-illustration">
        <CarrotArt variant="full" />
        {correctChoice && speechAvailable() && (
          <Button
            variant="plain"
            className="lesson-speak"
            aria-label={COPY['school.speak']}
            onClick={() => speak(COPY[correctChoice.labelKey])}
          >
            <NotebookIcon name="speaker" />
            {COPY['school.speak']}
          </Button>
        )}
      </div>
      <div className="lesson-copy">
        <p className="lesson-kicker">{COPY['school.instruction.name']}</p>
        <h3 tabIndex={-1}>{COPY[lesson.promptKey]}</h3>
        <div className="lesson-choices word-grid">
          {lesson.choices.map((choice) => (
            <Button
              key={choice.id}
              variant="plain"
              className={`word-choice${done && choice.id === lesson.correctChoice ? ' correct' : ''}`}
              disabled={done}
              onClick={() => onAnswer(choice.id)}
            >
              {COPY[choice.labelKey]}
              {done && choice.id === lesson.correctChoice && (
                <NotebookIcon name="check" className="word-choice-check" />
              )}
            </Button>
          ))}
        </div>
        {done && <p className="lesson-done"><NotebookIcon name="check" />{COPY['school.lessonDone']}</p>}
      </div>
    </article>
  )
}
