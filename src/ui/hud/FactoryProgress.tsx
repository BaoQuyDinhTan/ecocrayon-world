import { COPY } from '../../game/data/copy.vi'
import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import { nextStep } from '../../game/factory'
import { useActiveSave, useActiveScene } from '../../game/session'
import { ProgressDots } from '../common/ProgressDots'

/** Eight-dot factory progress, visible only while the factory is the active scene. */
export function FactoryProgress() {
  const state = useActiveSave()
  const scene = useActiveScene()
  if (scene !== 'factory') return null

  const completed = state.progress.factoryStepsDone.length
  const current = nextStep(state)
  const currentIndex = current === null
    ? -1
    : FACTORY_STEPS.findIndex(({ id }) => id === current)
  const currentStep = currentIndex === -1 ? null : FACTORY_STEPS[currentIndex] ?? null

  return (
    <section
      className="hud-chip hud-factory-progress"
      aria-label={COPY['factory.progress.label']}
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="hud-factory-count">
        {`${completed}/${FACTORY_STEPS.length} ${COPY['factory.progress.unit']}`}
      </p>
      <ProgressDots
        total={FACTORY_STEPS.length}
        completed={completed}
        currentIndex={currentIndex}
        label={COPY['factory.progress.label']}
        labels={FACTORY_STEPS.map(({ stationKey }) => COPY[stationKey])}
      />
      {currentStep !== null && (
        <p className="hud-factory-education" aria-live="polite">
          {COPY[currentStep.educationKey]}
        </p>
      )}
    </section>
  )
}
