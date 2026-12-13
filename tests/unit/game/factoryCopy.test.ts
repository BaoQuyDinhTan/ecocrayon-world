import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { FACTORY_STEPS } from '../../../src/game/data/factoryProcess'
import { FACTORY_INTERACTIVE_STEPS } from '../../../src/game/factory'
import { FACTORY_STEP_ORDER } from '../../../src/game/invariants'

const NORMATIVE_ORDER = [
  'receive',
  'wash',
  'cut',
  'dry',
  'grind',
  'mix',
  'pour',
  'pack',
] as const

const EDUCATION_KEYS = [
  'factory.education.receive',
  'factory.education.wash',
  'factory.education.cut',
  'factory.education.dry',
  'factory.education.grind',
  'factory.education.mix',
  'factory.education.pour',
  'factory.education.pack',
] as const

it('keeps the eight station ids in the normative process order', () => {
  expect(FACTORY_STEPS.map(({ id }) => id)).toEqual(NORMATIVE_ORDER)
  expect(FACTORY_STEPS.map(({ id }) => id)).toEqual(FACTORY_STEP_ORDER)
  expect(FACTORY_STEPS.map(({ order }) => order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
})

it('references an existing COPY key for every station, action and lesson line', () => {
  for (const step of FACTORY_STEPS) {
    for (const key of [step.stationKey, step.actionKey, step.educationKey]) {
      expect(Object.hasOwn(COPY, key), `${step.id}: ${key}`).toBe(true)
      expect(COPY[key].trim(), `${step.id}: ${key}`).not.toBe('')
    }
  }
  expect(FACTORY_STEPS.map(({ educationKey }) => educationKey)).toEqual(EDUCATION_KEYS)
})

it('keeps every educational line to at most 16 words', () => {
  for (const { id, educationKey } of FACTORY_STEPS) {
    expect(COPY[educationKey].trim().split(/\s+/u).length, id).toBeLessThanOrEqual(16)
  }
})

it('keeps station presentation as copy keys with no inline player-facing text', () => {
  // The three presentation fields are all indirections; any additional literal
  // text field on a step would show up here and in the src copy guard.
  for (const step of FACTORY_STEPS) {
    expect(Object.keys(step).sort(), step.id).toEqual([
      'actionKey',
      'educationKey',
      'id',
      'order',
      'stationKey',
    ])
    expect(step.stationKey, step.id).toMatch(/^factory\.station\./u)
    expect(step.actionKey, step.id).toMatch(/^factory\.action\./u)
    expect(step.educationKey, step.id).toMatch(/^factory\.education\./u)
  }
})

it('derives the interactive gate from the single frozen eight-step order', () => {
  // The normative owner freezes the order; the gate aliases that same array,
  // not a second copy that could drift or lose a station.
  expect(Object.isFrozen(FACTORY_STEP_ORDER)).toBe(true)
  expect(FACTORY_INTERACTIVE_STEPS).toBe(FACTORY_STEP_ORDER)
  expect(Object.isFrozen(FACTORY_INTERACTIVE_STEPS)).toBe(true)
  expect(FACTORY_INTERACTIVE_STEPS).toEqual(NORMATIVE_ORDER)
})
