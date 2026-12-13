import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  FACTORY_INTERACTIVE_STEPS,
  applyFactoryStep,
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

it('keeps cut locked until wash completes', () => {
  const ready = factoryReady()
  const received = withSteps(['receive'])
  expect(nextStep(ready)).toBe('receive')
  expect(applyFactoryStep(ready, 'cut')).toBe(ready)
  expect(applyFactoryStep(received, 'cut')).toBe(received)
})

it('completes cut after wash and moves the prefix to dry', () => {
  const cutDone = applyFactoryStep(withSteps(['receive', 'wash']), 'cut')

  expect(cutDone.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
  expect(nextStep(cutDone)).toBe('dry')
  expect(() => assertInvariants(cutDone)).not.toThrow()
})

it('rejects dry before cut is complete', () => {
  const washed = withSteps(['receive', 'wash'])
  expect(nextStep(washed)).toBe('cut')
  expect(applyFactoryStep(washed, 'dry')).toBe(washed)
})

it('keeps dry pending across a reload-shaped copy until the completion event', () => {
  const cutDone = withSteps(['receive', 'wash', 'cut'])
  const reloaded = structuredClone(cutDone)

  expect(nextStep(reloaded)).toBe('dry')
  expect(reloaded.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
})

it('completes dry after cut and moves the prefix to grind', () => {
  const dryDone = applyFactoryStep(withSteps(['receive', 'wash', 'cut']), 'dry')

  expect(dryDone.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry'])
  expect(nextStep(dryDone)).toBe('grind')
  expect(() => assertInvariants(dryDone)).not.toThrow()
})

it('treats a duplicate dry as a reference no-op', () => {
  const dryDone = applyFactoryStep(withSteps(['receive', 'wash', 'cut']), 'dry')
  expect(applyFactoryStep(dryDone, 'dry')).toBe(dryDone)
})

it('routes cut and dry through advance without moving the chapter', () => {
  const cutDone = advance(withSteps(['receive', 'wash']), { type: 'FACTORY_STEP', step: 'cut' })
  const dryDone = advance(cutDone, { type: 'FACTORY_STEP', step: 'dry' })

  expect(dryDone.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry'])
  expect(dryDone.quest.chapter).toBe('factory')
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
