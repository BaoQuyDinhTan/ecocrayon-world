import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  FACTORY_INTERACTIVE_STEPS,
  applyFactoryStep,
  isFactoryStepInteractive,
} from '../../../src/game/factory'
import { initialSave } from '../../../src/game/initial'
import {
  FACTORY_STEP_ORDER,
  assertDurableInvariants,
  assertInvariants,
  assertSaveTransition,
} from '../../../src/game/invariants'
import type { SaveState } from '../../../src/game/types'

/**
 * The real event replay up to the factory door: tutorial, three lessons, plant,
 * three waterings, harvest. It is the only state where INV4 gives receive a
 * carrot to consume.
 */
export function factoryReadySave(): SaveState {
  let state: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  state = advance(state, { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const) {
    state = advance(state, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  }
  state = advance(state, { type: 'PLANTED' })
  for (let watering = 0; watering < 3; watering += 1) state = advance(state, { type: 'WATERED' })
  return advance(state, { type: 'HARVESTED' })
}

it('reaches the factory holding the only carrot', () => {
  const state = factoryReadySave()
  expect(state.quest.chapter).toBe('factory')
  expect(state.inventory.carrots).toBe(1)
  expect(state.progress.factoryStepsDone).toEqual([])
  expect(state.world.unlockedZones).toContain('factory')
  expect(() => assertInvariants(state)).not.toThrow()
})

it('consumes the carrot exactly once when receive completes', () => {
  const state = factoryReadySave()
  const received = applyFactoryStep(state, 'receive')

  expect(received).not.toBe(state)
  expect(received.inventory.carrots).toBe(0)
  expect(received.inventory.seeds).toBe(state.inventory.seeds)
  expect(received.progress.factoryStepsDone).toEqual(['receive'])
  expect(received.rewards).toBe(state.rewards)
  expect(() => assertInvariants(received)).not.toThrow()
})

it('treats a second receive as a reference no-op', () => {
  const received = applyFactoryStep(factoryReadySave(), 'receive')
  expect(applyFactoryStep(received, 'receive')).toBe(received)
})

it('does not receive without a carrot', () => {
  const ready = factoryReadySave()
  const noCarrot: SaveState = {
    ...ready,
    inventory: { ...ready.inventory, carrots: 0 },
  }
  expect(applyFactoryStep(noCarrot, 'receive')).toBe(noCarrot)
})

it('keeps wash locked until receive completes', () => {
  const ready = factoryReadySave()
  expect(applyFactoryStep(ready, 'wash')).toBe(ready)
})

it('completes wash after receive without touching inventory', () => {
  const received = applyFactoryStep(factoryReadySave(), 'receive')
  const washed = applyFactoryStep(received, 'wash')

  expect(washed.inventory).toBe(received.inventory)
  expect(washed.progress.factoryStepsDone).toEqual(['receive', 'wash'])
  expect(() => assertInvariants(washed)).not.toThrow()
})

it('routes receive through advance, consuming the carrot and keeping the chapter', () => {
  const ready = factoryReadySave()
  const received = advance(ready, { type: 'FACTORY_STEP', step: 'receive' })

  expect(received.progress.factoryStepsDone).toEqual(['receive'])
  expect(received.inventory.carrots).toBe(0)
  expect(received.quest.chapter).toBe('factory')
  expect(() => assertInvariants(received)).not.toThrow()
  expect(() => assertDurableInvariants(received)).not.toThrow()
  expect(() => assertSaveTransition(ready, received)).not.toThrow()
})

it('no-ops when advance receives without a carrot', () => {
  const ready = factoryReadySave()
  const noCarrot: SaveState = {
    ...ready,
    inventory: { ...ready.inventory, carrots: 0 },
  }
  expect(advance(noCarrot, { type: 'FACTORY_STEP', step: 'receive' })).toBe(noCarrot)
})

it('advances wash through advance once receive is complete', () => {
  const received = advance(factoryReadySave(), { type: 'FACTORY_STEP', step: 'receive' })
  const washed = advance(received, { type: 'FACTORY_STEP', step: 'wash' })

  expect(washed.progress.factoryStepsDone).toEqual(['receive', 'wash'])
  expect(washed.inventory.carrots).toBe(0)
  expect(() => assertSaveTransition(received, washed)).not.toThrow()
})

it('rolls out interaction in prefix order through cut and dry', () => {
  expect(FACTORY_INTERACTIVE_STEPS).toEqual(FACTORY_STEP_ORDER.slice(0, 4))
  expect(isFactoryStepInteractive('receive')).toBe(true)
  expect(isFactoryStepInteractive('wash')).toBe(true)
  expect(isFactoryStepInteractive('cut')).toBe(true)
  expect(isFactoryStepInteractive('dry')).toBe(true)
})

it('keeps the later stations non-interactive until their tasks wire them', () => {
  for (const step of FACTORY_STEP_ORDER.slice(4)) {
    expect(isFactoryStepInteractive(step), step).toBe(false)
  }
})
