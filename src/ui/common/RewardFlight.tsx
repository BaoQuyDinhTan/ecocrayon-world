import { useEffect, useRef, useState } from 'react'
import { useActiveSave } from '../../game/session'
import { useGame } from '../../game/store'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { NotebookIcon } from './NotebookIcon'

export interface RewardSnapshot {
  boxes: number
  badges: number
}

export type RewardFlightKind = 'crayon' | 'badge'

/** Decide which hand-off deserves a short HUD-bound flight. */
export function rewardFlightFor(previous: RewardSnapshot, next: RewardSnapshot): RewardFlightKind | null {
  if (previous.boxes === 0 && next.boxes === 1) return 'crayon'
  if (next.badges > previous.badges) return 'badge'
  return null
}

/**
 * A short paper token that flies toward the reward HUD when the factory box or
 * a badge lands. Visual only: the authoritative counts are already in the HUD
 * and the save; the token is aria-hidden and disappears on its own.
 */
export function RewardFlight() {
  const save = useActiveSave()
  const reducedMotion = useReducedMotion(useGame((store) => store.state.settings.reducedMotion))
  const previous = useRef<RewardSnapshot>({
    boxes: save.inventory.crayonBoxes,
    badges: save.rewards.badges.length,
  })
  const [flight, setFlight] = useState<{ kind: RewardFlightKind; key: number } | null>(null)

  useEffect(() => {
    const next = {
      boxes: save.inventory.crayonBoxes,
      badges: save.rewards.badges.length,
    }
    const kind = rewardFlightFor(previous.current, next)
    previous.current = next
    if (kind === null) return

    const key = Date.now()
    setFlight({ kind, key })
    const timer = window.setTimeout(() => setFlight(null), 1850)
    return () => window.clearTimeout(timer)
  }, [save.inventory.crayonBoxes, save.rewards.badges.length])

  if (flight === null || reducedMotion) return null
  return (
    <div className="reward-flight" key={flight.key} aria-hidden="true">
      <NotebookIcon name={flight.kind === 'crayon' ? 'crayon' : 'star'} />
    </div>
  )
}
