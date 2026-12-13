import type { CopyKey } from './copy.vi'
import { FACTORY_STEP_ORDER } from '../invariants'
import type { FactoryStepId } from '../types'

/** One station in the fixed eight-step crayon process. */
export interface FactoryStep {
  id: FactoryStepId
  /** Zero-based position in the normative process prefix. */
  order: number
  /** Short station name shown on the stand and in the proximity prompt. */
  stationKey: CopyKey
  /** Short action hint for the current station. */
  actionKey: CopyKey
  /** Educational sentence for the station; presented in Task 24. */
  educationKey: CopyKey
}

type StepCopy = Pick<FactoryStep, 'stationKey' | 'actionKey' | 'educationKey'>

const STEP_COPY: Record<FactoryStepId, StepCopy> = {
  receive: {
    stationKey: 'factory.station.receive',
    actionKey: 'factory.action.receive',
    educationKey: 'factory.education.receive',
  },
  wash: {
    stationKey: 'factory.station.wash',
    actionKey: 'factory.action.wash',
    educationKey: 'factory.education.wash',
  },
  cut: {
    stationKey: 'factory.station.cut',
    actionKey: 'factory.action.cut',
    educationKey: 'factory.education.cut',
  },
  dry: {
    stationKey: 'factory.station.dry',
    actionKey: 'factory.action.dry',
    educationKey: 'factory.education.dry',
  },
  grind: {
    stationKey: 'factory.station.grind',
    actionKey: 'factory.action.grind',
    educationKey: 'factory.education.grind',
  },
  mix: {
    stationKey: 'factory.station.mix',
    actionKey: 'factory.action.mix',
    educationKey: 'factory.education.mix',
  },
  pour: {
    stationKey: 'factory.station.pour',
    actionKey: 'factory.action.pour',
    educationKey: 'factory.education.pour',
  },
  pack: {
    stationKey: 'factory.station.pack',
    actionKey: 'factory.action.pack',
    educationKey: 'factory.education.pack',
  },
}

/**
 * The ordered factory process. Ordering comes only from the normative
 * `FACTORY_STEP_ORDER` prefix; this module adds presentation copy without
 * duplicating the list.
 */
export const FACTORY_STEPS: readonly FactoryStep[] = FACTORY_STEP_ORDER.map((id, order) => ({
  id,
  order,
  ...STEP_COPY[id],
}))

/** One transient wax pot offered at station 6. */
export interface FactoryColour {
  id: 'orange' | 'red' | 'green'
  /** Machine-only hex value; never written to the save. */
  value: string
  nameKey: CopyKey
}

/**
 * The three wax pots for station 6. The chosen value only tints the pot and
 * mix animation, so it deliberately lives outside `SaveState` (spec §Factory).
 */
export const FACTORY_COLOURS: readonly FactoryColour[] = Object.freeze([
  { id: 'orange', value: '#F58220', nameKey: 'factory.colour.orange' },
  { id: 'red', value: '#E5484D', nameKey: 'factory.colour.red' },
  { id: 'green', value: '#4CAF50', nameKey: 'factory.colour.green' },
])
