import { useEffect, useRef, useState } from 'react'
import { COPY, type CopyKey } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { Button } from '../common/Button'
import { GuideBubble } from './GuideBubble'

export const TUTORIAL_LINES = [
  'guide.welcome',
  'guide.move',
  'guide.interact',
  'guide.objective',
] as const satisfies readonly CopyKey[]

const interactive = 'button, a[href], input, textarea, select, [contenteditable], [role="button"]'

export function TutorialSequence({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const last = step === TUTORIAL_LINES.length - 1

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.key !== 'Enter') return
      if (useSession.getState().frameloop === 'never') return
      if (document.activeElement?.closest(interactive)) return
      event.preventDefault()
      next.current?.click()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <GuideBubble line={TUTORIAL_LINES[step] ?? TUTORIAL_LINES[0]}>
      <Button ref={next} variant="plain" onClick={() => last ? onComplete() : setStep(step + 1)}>
        {COPY[last ? 'tutorial.done' : 'tutorial.next']}
      </Button>
    </GuideBubble>
  )
}
