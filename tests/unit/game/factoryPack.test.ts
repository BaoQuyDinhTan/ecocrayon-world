import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  FACTORY_INTERACTIVE_STEPS,
  applyFactoryStep,
  isFactoryStepInteractive,
  nextStep,
} from '../../../src/game/factory'
import { initialSave } from '../../../src/game/initial'
import {
  FACTORY_STEP_ORDER,
  assertDurableInvariants,
  assertInvariants,
  assertSaveTransition,
} from '../../../src/game/invariants'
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

const MIX_DONE = FACTORY_STEP_ORDER.slice(0, 6)
const POUR_DONE = FACTORY_STEP_ORDER.slice(0, 7)

it('completes pour then pack in the fixed eight-step order', () => {
  const mixed = withSteps(MIX_DONE)
  const poured = applyFactoryStep(mixed, 'pour')

  expect(poured.progress.factoryStepsDone).toEqual(POUR_DONE)
  expect(nextStep(poured)).toBe('pack')
  expect(poured.inventory.crayonBoxes).toBe(0)
  expect(poured.rewards.badges).not.toContain('maker')
  expect(poured.quest.chapter).toBe('factory')

  const packed = applyFactoryStep(poured, 'pack')
  expect(packed.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(nextStep(packed)).toBeNull()
})

it('pack grants the box, the maker badge, and four stars exactly once', () => {
  const poured = withSteps(POUR_DONE)
  const packed = applyFactoryStep(poured, 'pack')

  expect(packed.inventory.crayonBoxes).toBe(1)
  expect(packed.rewards.badges.filter((badge) => badge === 'maker')).toEqual(['maker'])
  expect(packed.rewards.stars).toBe(poured.rewards.stars + 4)
  expect(packed.rewards.awarded.filter((id) => id === 'item.crayonbox')).toHaveLength(1)
  expect(packed.rewards.awarded.filter((id) => id === 'badge.maker')).toHaveLength(1)
})

it('unlocks the studio and moves the chapter only when pack completes', () => {
  const mixed = withSteps(MIX_DONE)
  const poured = advance(mixed, { type: 'FACTORY_STEP', step: 'pour' })

  expect(poured.quest.chapter).toBe('factory')
  expect(poured.world.unlockedZones).not.toContain('studio')

  const packed = advance(poured, { type: 'FACTORY_STEP', step: 'pack' })
  expect(packed.quest.chapter).toBe('studio')
  expect(packed.world.unlockedZones).toContain('studio')
  expect(packed.world.unlockedZones.filter((zone) => zone === 'studio')).toHaveLength(1)
})

it('replaying pack changes neither the prefix nor the rewards', () => {
  const packed = advance(withSteps(POUR_DONE), { type: 'FACTORY_STEP', step: 'pack' })

  expect(applyFactoryStep(packed, 'pack')).toBe(packed)
  expect(advance(packed, { type: 'FACTORY_STEP', step: 'pack' })).toBe(packed)
})

it('treats a pack before pour as a reference no-op', () => {
  const mixed = withSteps(MIX_DONE)

  expect(nextStep(mixed)).toBe('pour')
  expect(applyFactoryStep(mixed, 'pack')).toBe(mixed)
  expect(advance(mixed, { type: 'FACTORY_STEP', step: 'pack' })).toBe(mixed)
})

it('ignores pack outside the factory chapter', () => {
  const poured = withSteps(POUR_DONE)
  const elsewhere: SaveState = { ...poured, quest: { chapter: 'garden' } }

  expect(advance(elsewhere, { type: 'FACTORY_STEP', step: 'pack' })).toBe(elsewhere)
})

it('sets the box on pack even when the grant ledger already holds it', () => {
  const poured = withSteps(POUR_DONE)
  const replayLedger: SaveState = {
    ...poured,
    rewards: {
      ...poured.rewards,
      stars: poured.rewards.stars + 4,
      badges: [...poured.rewards.badges, 'maker'],
      awarded: [...poured.rewards.awarded, 'item.crayonbox', 'badge.maker'],
    },
  }

  const packed = applyFactoryStep(replayLedger, 'pack')
  expect(packed.inventory.crayonBoxes).toBe(1)
  expect(packed.rewards.stars).toBe(replayLedger.rewards.stars)
  expect(() => assertInvariants(packed)).not.toThrow()
})

it('passes invariant, durable, and transition gates through all eight steps', () => {
  let state = factoryReady()

  for (const step of FACTORY_STEP_ORDER) {
    const next = advance(state, { type: 'FACTORY_STEP', step })
    expect(next, step).not.toBe(state)
    expect(() => assertInvariants(next), step).not.toThrow()
    expect(() => assertDurableInvariants(next), step).not.toThrow()
    expect(() => assertSaveTransition(state, next), step).not.toThrow()
    state = next
  }

  expect(state.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(state.inventory.crayonBoxes).toBe(1)
  expect(state.rewards.badges).toContain('maker')
  expect(state.quest.chapter).toBe('studio')
  expect(state.world.unlockedZones).toContain('studio')
  expect(nextStep(state)).toBeNull()
})

it('keeps every station interactive in the frozen prefix order', () => {
  expect(FACTORY_INTERACTIVE_STEPS).toEqual(FACTORY_STEP_ORDER)
  expect(Object.isFrozen(FACTORY_INTERACTIVE_STEPS)).toBe(true)
  for (const step of FACTORY_STEP_ORDER) {
    expect(isFactoryStepInteractive(step), step).toBe(true)
  }
})
