import { COPY } from '../../game/data/copy.vi'

export type ProgressDotState = 'done' | 'current' | 'upcoming'

/** State of one dot under a completed prefix and the single current index. */
export function progressDotState(
  index: number,
  completed: number,
  currentIndex: number,
): ProgressDotState {
  if (index < completed) return 'done'
  return index === currentIndex ? 'current' : 'upcoming'
}

export interface ProgressDotsProps {
  total: number
  completed: number
  currentIndex: number
  label: string
  /** Station names for the accessible dot text, in step order. */
  labels?: readonly string[]
}

function dotText(
  index: number,
  state: ProgressDotState,
  labels: readonly string[] | undefined,
): string {
  const step = `${COPY['factory.progress.step']} ${index + 1}`
  const label = labels?.[index]
  const name = label === undefined ? step : `${step}: ${label}`
  if (state === 'current') return `${name} · ${COPY['factory.progress.current']}`
  if (state === 'upcoming') return `${name} · ${COPY['factory.station.locked']}`
  return name
}

/**
 * Non-interactive progress dots for the fixed factory process. The visible
 * dots are decorative; each item carries a copy-based text alternative and the
 * single current dot is exposed with `aria-current="step"`.
 */
export function ProgressDots({ total, completed, currentIndex, label, labels }: ProgressDotsProps) {
  const count = Math.max(0, Math.floor(total))
  return (
    <ol className="progress-dots" aria-label={label}>
      {Array.from({ length: count }, (_, index) => {
        const state = progressDotState(index, completed, currentIndex)
        return (
          <li
            key={index}
            className={`progress-dot progress-dot--${state}`}
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="progress-dot-text">{dotText(index, state, labels)}</span>
          </li>
        )
      })}
    </ol>
  )
}
