import { COPY } from '../../game/data/copy.vi'
import { ZONES } from '../../game/data/zones'
import { useActiveSave, useSession } from '../../game/session'
import { isUnlocked } from '../../game/world'
import { NotebookIcon } from '../common/NotebookIcon'

/**
 * The proximity pill. It reads the ephemeral `nearbyZone` bridge published by
 * `ZoneTrigger` and clears the status text while a panel is open.
 */
export function InteractPrompt() {
  const nearbyZone = useSession((session) => session.nearbyZone)
  const panel = useSession((session) => session.panel)
  const activeSave = useActiveSave()
  const unlocked = nearbyZone !== null && isUnlocked(activeSave, nearbyZone)
  const zone = nearbyZone !== null && panel === null ? ZONES[nearbyZone] : null

  return (
    <div className="hud-interact" role="status" aria-live="polite" aria-atomic="true">
      {zone && (
        <p className="hud-chip hud-interact-pill">
          {unlocked && zone.entry !== 'walk' && (
            <><kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd>{' '}</>
          )}
          {!unlocked && <NotebookIcon name="lock" />}
          {unlocked && zone.entry === 'walk' && <NotebookIcon name="arrow" />}
          <span>{COPY[unlocked ? zone.promptKey : zone.lockedKey]}</span>
        </p>
      )}
    </div>
  )
}
