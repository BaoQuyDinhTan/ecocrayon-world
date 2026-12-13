import { COPY, type CopyKey } from '../../game/data/copy.vi'
import { ZONES } from '../../game/data/zones'
import type { GardenAction } from '../../game/garden'
import { useActiveSave, useSession } from '../../game/session'
import { isUnlocked } from '../../game/world'
import { NotebookIcon, type NotebookIconName } from '../common/NotebookIcon'

const GARDEN_PROMPTS: Record<GardenAction, { key: CopyKey; icon: NotebookIconName }> = {
  plant: { key: 'prompt.garden.plant', icon: 'seed' },
  water: { key: 'prompt.garden.water', icon: 'cloud' },
  harvest: { key: 'prompt.garden.harvest', icon: 'carrot' },
}

/**
 * The proximity pill. It reads the ephemeral `nearbyZone` and `nearbyGarden`
 * bridges published by `ZoneTrigger` and clears the status text while a panel
 * is open. A garden action wins over a simultaneous zone prompt.
 */
export function InteractPrompt() {
  const nearbyZone = useSession((session) => session.nearbyZone)
  const nearbyGarden = useSession((session) => session.nearbyGarden)
  const nearbyFactory = useSession((session) => session.nearbyFactory)
  const panel = useSession((session) => session.panel)
  const activeSave = useActiveSave()
  const unlocked = nearbyZone !== null && isUnlocked(activeSave, nearbyZone)
  const zone = nearbyZone !== null && panel === null ? ZONES[nearbyZone] : null
  const garden = nearbyGarden !== null && panel === null ? GARDEN_PROMPTS[nearbyGarden] : null
  const factory = nearbyFactory !== null && panel === null ? nearbyFactory : null

  return (
    <div className="hud-interact" role="status" aria-live="polite" aria-atomic="true">
      {garden && (
        <p className="hud-chip hud-interact-pill">
          <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd>{' '}
          <NotebookIcon name={garden.icon} />
          <span>{COPY[garden.key]}</span>
        </p>
      )}
      {!garden && factory === 'door' && (
        <p className="hud-chip hud-interact-pill">
          <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd>{' '}
          <NotebookIcon name="arrow" />
          <span>{COPY['prompt.factory.exit']}</span>
        </p>
      )}
      {!garden && factory !== null && factory !== 'door' && (
        <p className="hud-chip hud-interact-pill">
          <NotebookIcon name="gear" />
          <span>{COPY['prompt.factory.station']}</span>
        </p>
      )}
      {!garden && factory === null && zone && (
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
