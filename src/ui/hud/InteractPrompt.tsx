import { COPY, type CopyKey } from '../../game/data/copy.vi'
import { FACTORY_COLOURS, FACTORY_STEPS } from '../../game/data/factoryProcess'
import { ZONES } from '../../game/data/zones'
import { canStartStation, factoryStepStatus, isFactoryStepInteractive } from '../../game/factory'
import type { GardenAction } from '../../game/garden'
import { useActiveSave, useSession } from '../../game/session'
import { isCompletedZone } from '../../game/practice'
import { isUnlocked } from '../../game/world'
import { NotebookIcon, type NotebookIconName } from '../common/NotebookIcon'
import { FACTORY_STATION_ICONS } from '../common/factoryIcons'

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
  const factoryDryRunning = useSession((session) => session.factoryDryRunning)
  const factoryColour = useSession((session) => session.factoryColour)
  const panel = useSession((session) => session.panel)
  const activeSave = useActiveSave()
  const unlocked = nearbyZone !== null && isUnlocked(activeSave, nearbyZone)
  const zone = nearbyZone !== null && panel === null ? ZONES[nearbyZone] : null
  const galleryVisit = nearbyZone === 'gallery' && unlocked && isCompletedZone(activeSave, 'gallery')
  const garden = nearbyGarden !== null && panel === null ? GARDEN_PROMPTS[nearbyGarden] : null
  const factory = nearbyFactory !== null && panel === null ? nearbyFactory : null
  const factoryStep = factory !== null && factory !== 'door'
    ? FACTORY_STEPS.find(({ id }) => id === factory) ?? null
    : null
  const factoryStatus = factoryStep === null ? null : factoryStepStatus(activeSave, factoryStep.id)
  const factoryActionable = factoryStep !== null && isFactoryStepInteractive(factoryStep.id)
  const factoryCanStart = factoryStep !== null
    && canStartStation(factoryStep.id, { colour: factoryColour })
  const dryRunning = factoryDryRunning && factoryStep?.id === 'dry' && factoryStatus === 'current'
  // Station 6 offers pot choices instead of a dead E until a colour is chosen.
  const choosingColour = factoryStep?.id === 'mix' && factoryStatus === 'current' && !factoryCanStart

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
      {!garden && choosingColour && (
        <p className="hud-chip hud-interact-pill hud-mix-choose" data-mix-choose="true">
          <NotebookIcon name={FACTORY_STATION_ICONS.mix} />
          <span>{COPY['factory.mix.choose']}</span>
          <span className="hud-mix-pots">
            {FACTORY_COLOURS.map((colour, index) => (
              <span key={colour.id} className="hud-mix-pot">
                {index > 0 && ' · '}
                <kbd className="hud-keycap">{index + 1}</kbd> {COPY[colour.nameKey]}
              </span>
            ))}
          </span>
        </p>
      )}
      {!garden && !choosingColour && factoryStep !== null && factoryStatus === 'current' && factoryActionable && factoryCanStart && !dryRunning && (
        <p className="hud-chip hud-interact-pill">
          <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd>{' '}
          <NotebookIcon name={FACTORY_STATION_ICONS[factoryStep.id]} />
          <span>
            <strong>{COPY[factoryStep.stationKey]}</strong>
            {' · '}
            {COPY[factoryStep.id === 'mix' ? 'factory.action.mixReady' : factoryStep.actionKey]}
          </span>
        </p>
      )}
      {!garden && factoryStep !== null && dryRunning && (
        <p className="hud-chip hud-interact-pill">
          <NotebookIcon name={FACTORY_STATION_ICONS[factoryStep.id]} />
          <span>
            <strong>{COPY[factoryStep.stationKey]}</strong>
            {' · '}
            {COPY['factory.progress.drying']}
          </span>
        </p>
      )}
      {!garden && factoryStep !== null && factoryStatus !== 'current' && (
        <p className="hud-chip hud-interact-pill">
          <NotebookIcon name="lock" />
          <span>{COPY['factory.station.locked']}</span>
        </p>
      )}
      {!garden && factory === null && zone && (
        <p className="hud-chip hud-interact-pill">
          {unlocked && zone.entry !== 'walk' && (
            <><kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd>{' '}</>
          )}
          {!unlocked && <NotebookIcon name="lock" />}
          {unlocked && zone.entry === 'walk' && <NotebookIcon name="arrow" />}
          <span>{COPY[galleryVisit ? 'prompt.gallery.visit' : unlocked ? zone.promptKey : zone.lockedKey]}</span>
        </p>
      )}
    </div>
  )
}
