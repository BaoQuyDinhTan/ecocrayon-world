import { COPY } from '../../game/data/copy.vi'
import { ZONES } from '../../game/data/zones'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'

/**
 * The proximity pill. It reads the ephemeral `nearbyZone` bridge published by
 * `ZoneTrigger`, renders nothing while a panel is open, and never writes game
 * state — the engine owns dispatches and the readable text comes from copy.
 */
export function InteractPrompt() {
  const nearbyZone = useSession((session) => session.nearbyZone)
  const panel = useSession((session) => session.panel)
  const unlockedZones = useGame((store) => store.state.world.unlockedZones)

  if (nearbyZone === null || panel !== null) return null

  const unlocked = nearbyZone === 'plaza' || unlockedZones.includes(nearbyZone)
  const zone = ZONES[nearbyZone]

  return (
    <p className="hud-chip hud-interact" aria-live="polite" aria-atomic="true">
      <span className="hud-interact-icon" aria-hidden="true">{unlocked ? '✨' : '🔒'}</span>
      <span>{unlocked ? COPY[zone.promptKey] : COPY[zone.lockedKey]}</span>
    </p>
  )
}
