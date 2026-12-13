import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  FACTORY_INTERACTIVE_STEPS,
  applyFactoryStep,
  isFactoryStepInteractive,
  nextStep,
} from '../../../src/game/factory'
import { FACTORY_STEP_ORDER, assertInvariants } from '../../../src/game/invariants'
import type { FactoryStepId, SaveState } from '../../../src/game/types'
import { factoryReadySave } from '../../fixtures/saves'

function withSteps(steps: readonly FactoryStepId[]): SaveState {
  return steps.reduce(applyFactoryStep, factoryReadySave())
}

it('keeps cut locked until wash completes', () => {
  const ready = factoryReadySave()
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

it('rolls out every station in prefix order', () => {
  expect(FACTORY_INTERACTIVE_STEPS).toEqual(FACTORY_STEP_ORDER)
  expect(Object.isFrozen(FACTORY_INTERACTIVE_STEPS)).toBe(true)
  for (const step of FACTORY_STEP_ORDER) {
    expect(isFactoryStepInteractive(step), step).toBe(true)
  }
})
