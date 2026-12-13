import { COPY, type CopyKey } from '../../game/data/copy.vi'

export type ProgressDotState = 'done' | 'current' | 'upcoming'

const STATE_COPY: Record<ProgressDotState, CopyKey> = {
  done: 'factory.progress.done',
  current: 'factory.progress.current',
  upcoming: 'factory.progress.upcoming',
}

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
}

/**
 * Non-interactive progress dots for the fixed factory process. The visible
 * dots are decorative; each item carries a copy-based text alternative and the
 * single current dot is exposed with `aria-current="step"`.
 */
export function ProgressDots({ total, completed, currentIndex, label }: ProgressDotsProps) {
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
            <span className="progress-dot-text">
              {`${COPY['factory.progress.step']} ${index + 1}: ${COPY[STATE_COPY[state]]}`}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
