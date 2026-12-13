import { useState, type KeyboardEvent } from 'react'
import { COPY } from '../../../game/data/copy.vi'
import type { ColorLesson } from '../../../game/data/lessons'
import type { DraftAnswer } from '../../../game/lessons'
import { Button } from '../../common/Button'
import { NotebookIcon } from '../../common/NotebookIcon'

/**
 * Approved select-target simplification (§2.1): click the item then a target,
 * or focus the item and press Enter to lift, arrows to change target, Enter to
 * drop. Lifting keeps only a target chosen beforehand, so a bare lift and drop
 * makes no answer. A wrong drop reports a retry and never changes the save.
 */
export function ColorMatch({ lesson, done, onAnswer }: {
  lesson: ColorLesson
  done: boolean
  onAnswer: (targetId: string) => void
}) {
  const [draft, setDraft] = useState<DraftAnswer>({ lifted: null, target: null })

  function lift() {
    if (done) return
    setDraft((current) => ({ lifted: lesson.item.id, target: current.target }))
  }

  function move(step: number) {
    if (done || lesson.targets.length === 0 || step === 0) return
    setDraft((current) => {
      if (current.lifted === null) return current
      const ids = lesson.targets.map((target) => target.id)
      if (current.target === null) {
        const index = step > 0 ? 0 : ids.length - 1
        const target = ids[index]
        return target === undefined ? current : { ...current, target }
      }
      const index = Math.max(0, ids.indexOf(current.target))
      const next = ids[(index + step + ids.length) % ids.length]
      return next === undefined ? current : { ...current, target: next }
    })
  }

  function chooseTarget(targetId: string) {
    if (done) return
    if (draft.lifted !== null) {
      drop(targetId)
      return
    }
    setDraft({ lifted: null, target: targetId })
  }

  function drop(targetId: string | null = draft.target) {
    if (done || draft.lifted === null || targetId === null) return
    onAnswer(targetId)
    setDraft({ lifted: null, target: targetId })
  }

  function onItemKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (draft.lifted === null) lift()
      else drop()
      return
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }
  }

  return (
    <article className="lesson-card" data-lesson={lesson.id} data-done={done}>
      <h3>{COPY[lesson.promptKey]}</h3>
      <p className="lesson-help">{COPY[lesson.helpKey]}</p>
      <Button
        variant="plain"
        className="colour-item"
        aria-pressed={draft.lifted !== null}
        disabled={done}
        onClick={() => {
          if (draft.lifted === null) lift()
          else setDraft({ lifted: null, target: draft.target })
        }}
        onKeyDown={onItemKeyDown}
      >
        <NotebookIcon name="carrot" />
        {COPY[lesson.item.labelKey]}
      </Button>
      <div className="colour-targets">
        {lesson.targets.map((target) => (
          <Button
            key={target.id}
            variant="plain"
            className="colour-target"
            aria-pressed={draft.target === target.id}
            disabled={done}
            onClick={() => chooseTarget(target.id)}
          >
            <span className="colour-swatch" aria-hidden="true" style={{ background: target.swatch }} />
            {COPY[target.labelKey]}
          </Button>
        ))}
      </div>
      {done && <p className="lesson-done"><NotebookIcon name="check" />{COPY['school.lessonDone']}</p>}
    </article>
  )
}
