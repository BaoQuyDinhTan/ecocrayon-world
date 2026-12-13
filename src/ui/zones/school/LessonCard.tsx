import { COPY } from '../../../game/data/copy.vi'
import type { NameLesson } from '../../../game/data/lessons'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'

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

/** English-name lesson: four choices plus an optional native speaker button. */
export function LessonCard({ lesson, done, onAnswer }: {
  lesson: NameLesson
  done: boolean
  onAnswer: (choiceId: string) => void
}) {
  const correctChoice = lesson.choices.find((choice) => choice.id === lesson.correctChoice)

  return (
    <article className="lesson-card" data-lesson={lesson.id} data-done={done}>
      <h3>{COPY[lesson.promptKey]}</h3>
      {correctChoice && speechAvailable() && (
        <Button
          variant="plain"
          className="lesson-speak"
          aria-label={COPY['school.speak']}
          onClick={() => speak(COPY[correctChoice.labelKey])}
        >
          <span aria-hidden="true">🔊</span> {COPY['school.speak']}
        </Button>
      )}
      <div className="lesson-choices">
        {lesson.choices.map((choice) => (
          <Button
            key={choice.id}
            variant="plain"
            disabled={done}
            onClick={() => onAnswer(choice.id)}
          >
            {COPY[choice.labelKey]}
          </Button>
        ))}
      </div>
      {done && <p className="lesson-done"><NotebookIcon name="check" />{COPY['school.lessonDone']}</p>}
    </article>
  )
}
