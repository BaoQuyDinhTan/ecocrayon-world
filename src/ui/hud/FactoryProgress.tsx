import { COPY } from '../../game/data/copy.vi'
import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import { factoryStepStatus, nextStep } from '../../game/factory'
import { useActiveSave, useActiveScene } from '../../game/session'
import { NotebookIcon } from '../common/NotebookIcon'
import { FACTORY_STATION_ICONS } from '../common/factoryIcons'

/** Contextual eight-step process rail; only the current row carries the lesson. */
export function FactoryProgress() {
  const state = useActiveSave()
  const scene = useActiveScene()
  if (scene !== 'factory') return null

  const completed = state.progress.factoryStepsDone.length
  const current = nextStep(state)
  const currentIndex = current === null
    ? -1
    : FACTORY_STEPS.findIndex(({ id }) => id === current)

  return (
    <section
      className="hud-chip hud-factory-progress"
      aria-label={COPY['factory.progress.label']}
      aria-live="polite"
      aria-atomic="true"
    >
      <h2 className="hud-factory-title">
        <span>{COPY['factory.progress.title']}</span>
        <span className="hud-factory-count">{`${completed}/${FACTORY_STEPS.length} ${COPY['factory.progress.unit']}`}</span>
      </h2>
      <ol className="factory-rail-list" aria-label={COPY['factory.progress.steps']}>
        {FACTORY_STEPS.map((step, index) => {
          const status = factoryStepStatus(state, step.id)
          const stateLabel = status === 'done'
            ? COPY['factory.progress.done']
            : status === 'current'
              ? COPY['factory.progress.current']
              : COPY['factory.station.locked']
          return (
            <li
              key={step.id}
              className="factory-rail-row"
              data-state={status}
              data-station-id={step.id}
              aria-current={index === currentIndex ? 'step' : undefined}
            >
              <span className="factory-rail-number">{index + 1}</span>
              <span className="factory-rail-name">{COPY[step.stationKey]}</span>
              <span className="factory-rail-icon" aria-hidden="true">
                <NotebookIcon name={FACTORY_STATION_ICONS[step.id]} />
                {status === 'done' && <NotebookIcon name="check" className="factory-rail-check" />}
              </span>
              <span className="factory-rail-state-text">{stateLabel}</span>
              {status === 'current' && (
                <span className="hud-factory-education">{COPY[step.educationKey]}</span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
