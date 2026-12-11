import { useEffect, useRef, useState } from 'react'
import { COPY, type CopyKey } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { isWorldEnter } from '../../lib/worldEnter'
import { Button } from '../common/Button'
import { GuideBubble } from './GuideBubble'

export const TUTORIAL_LINES = [
  'guide.welcome',
  'guide.move',
  'guide.interact',
  'guide.objective',
] as const satisfies readonly CopyKey[]

export function TutorialSequence({ onComplete, zoneClaimsEnter }: {
  onComplete: () => void
  zoneClaimsEnter?: () => boolean
}) {
  const [step, setStep] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const last = step === TUTORIAL_LINES.length - 1

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isWorldEnter(event)) return
      const { panel, frameloop } = useSession.getState()
      if (panel !== null || frameloop === 'never' || zoneClaimsEnter?.()) return
      event.preventDefault()
      next.current?.click()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zoneClaimsEnter])

  return (
    <GuideBubble line={TUTORIAL_LINES[step] ?? TUTORIAL_LINES[0]}>
      <Button ref={next} variant="plain" onClick={() => last ? onComplete() : setStep(step + 1)}>
        {COPY[last ? 'tutorial.done' : 'tutorial.next']}
      </Button>
    </GuideBubble>
  )
}
