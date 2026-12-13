import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import { COPY } from '../../../src/game/data/copy.vi'
import { FACTORY_COLOURS } from '../../../src/game/data/factoryProcess'
import {
  FACTORY_INTERACTIVE_STEPS,
  applyFactoryStep,
  canStartStation,
  isFactoryStepInteractive,
  nextStep,
} from '../../../src/game/factory'
import { initialSave } from '../../../src/game/initial'
import { FACTORY_STEP_ORDER, assertInvariants } from '../../../src/game/invariants'
import type { FactoryStepId, SaveState } from '../../../src/game/types'

/** Real replay to the factory door: the only valid state holding the carrot. */
function factoryReady(): SaveState {
  let state: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  state = advance(state, { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const) {
    state = advance(state, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  }
  state = advance(state, { type: 'PLANTED' })
  for (let watering = 0; watering < 3; watering += 1) state = advance(state, { type: 'WATERED' })
  return advance(state, { type: 'HARVESTED' })
}

function withSteps(steps: readonly FactoryStepId[]): SaveState {
  return steps.reduce(applyFactoryStep, factoryReady())
}

it('requires a chosen colour for mix and allows every other station to start', () => {
  expect(canStartStation('mix', { colour: null })).toBe(false)
  expect(canStartStation('mix', { colour: '#F58220' })).toBe(true)

  for (const step of FACTORY_STEP_ORDER) {
    if (step === 'mix') continue
    expect(canStartStation(step, { colour: null }), step).toBe(true)
  }
})

it('exposes exactly three transient colour pots with Vietnamese names', () => {
  expect(FACTORY_COLOURS).toHaveLength(3)
  expect(FACTORY_COLOURS.map(({ value }) => value)).toEqual(['#F58220', expect.any(String), expect.any(String)])
  expect(FACTORY_COLOURS[0]?.value).toBe('#F58220')
  for (const colour of FACTORY_COLOURS) {
    expect(COPY[colour.nameKey]).toBeTruthy()
  }
})

it('advances grind then mix through the fixed prefix', () => {
  const ground = applyFactoryStep(withSteps(['receive', 'wash', 'cut', 'dry']), 'grind')
  expect(ground.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry', 'grind'])
  expect(nextStep(ground)).toBe('mix')

  const mixed = applyFactoryStep(ground, 'mix')
  expect(mixed.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry', 'grind', 'mix'])
  expect(nextStep(mixed)).toBe('pour')
  expect(() => assertInvariants(mixed)).not.toThrow()
})

it('stores no colour key or value when mix advances', () => {
  const mixed = advance(withSteps(['receive', 'wash', 'cut', 'dry', 'grind']), {
    type: 'FACTORY_STEP',
    step: 'mix',
  })

  const json = JSON.stringify(mixed)
  expect(json).not.toContain('colour')
  expect(json).not.toContain('#F58220')
  expect(Object.keys(mixed)).not.toContain('factoryColour')
  expect(mixed.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry', 'grind', 'mix'])
  expect(mixed.quest.chapter).toBe('factory')
})

it('rejects mix before grind completes', () => {
  const dryDone = withSteps(['receive', 'wash', 'cut', 'dry'])
  expect(nextStep(dryDone)).toBe('grind')
  expect(applyFactoryStep(dryDone, 'mix')).toBe(dryDone)
  expect(advance(dryDone, { type: 'FACTORY_STEP', step: 'mix' })).toBe(dryDone)
})

it('treats a duplicate mix as a reference no-op', () => {
  const mixed = withSteps(['receive', 'wash', 'cut', 'dry', 'grind', 'mix'])
  expect(applyFactoryStep(mixed, 'mix')).toBe(mixed)
})

it('rolls out interaction in prefix order through grind and mix', () => {
  expect(FACTORY_INTERACTIVE_STEPS).toEqual(['receive', 'wash', 'cut', 'dry', 'grind', 'mix'])
  expect(Object.isFrozen(FACTORY_INTERACTIVE_STEPS)).toBe(true)
  for (const step of FACTORY_STEP_ORDER.slice(0, 6)) {
    expect(isFactoryStepInteractive(step), step).toBe(true)
  }
  for (const step of FACTORY_STEP_ORDER.slice(6)) {
    expect(isFactoryStepInteractive(step), step).toBe(false)
  }
})
