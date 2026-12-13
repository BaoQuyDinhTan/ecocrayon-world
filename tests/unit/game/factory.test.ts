import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import { COPY } from '../../../src/game/data/copy.vi'
import { FACTORY_STEPS } from '../../../src/game/data/factoryProcess'
import {
  FACTORY_INTERACT_HALF_ANGLE,
  FACTORY_INTERACT_RANGE,
  applyFactoryStep,
  factoryStepStatus,
  nearestFactoryInteraction,
  nextStep,
} from '../../../src/game/factory'
import { initialSave } from '../../../src/game/initial'
import { FACTORY_STEP_ORDER } from '../../../src/game/invariants'
import type { SaveState } from '../../../src/game/types'

function withCarrot(state: SaveState = initialSave()): SaveState {
  return {
    ...state,
    inventory: { ...state.inventory, carrots: 1 },
    rewards: { ...state.rewards, awarded: [...state.rewards.awarded, 'item.carrot'] },
  }
}

function factoryReady(state: SaveState = initialSave()): SaveState {
  return {
    ...withCarrot(state),
    quest: { chapter: 'factory' },
    world: { ...state.world, unlockedZones: [...state.world.unlockedZones, 'factory'] },
  }
}

function sevenStepsDone(): SaveState {
  return FACTORY_STEP_ORDER.slice(0, 7).reduce(applyFactoryStep, withCarrot())
}

it('derives the eight ordered process steps from the normative prefix', () => {
  expect(FACTORY_STEPS.map(({ id }) => id)).toEqual(FACTORY_STEP_ORDER)
  expect(FACTORY_STEPS.map(({ order }) => order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  for (const step of FACTORY_STEPS) {
    expect(COPY[step.stationKey].trim(), step.id).not.toBe('')
    expect(COPY[step.actionKey].trim(), step.id).not.toBe('')
    expect(COPY[step.educationKey].trim(), step.id).not.toBe('')
  }
})

it('enforces the prefix', () => {
  const state = withCarrot()
  expect(applyFactoryStep(state, 'cut')).toEqual(state)
  expect(nextStep(state)).toBe('receive')
})

it('marks receive complete and moves the prefix to wash', () => {
  const state = applyFactoryStep(withCarrot(), 'receive')
  expect(state.progress.factoryStepsDone).toEqual(['receive'])
  expect(nextStep(state)).toBe('wash')
})

it('ignores a duplicate press and returns the same reference', () => {
  const state = applyFactoryStep(withCarrot(), 'receive')
  expect(applyFactoryStep(state, 'receive')).toBe(state)
})

it('stops at pack without granting its hand-off', () => {
  const state = sevenStepsDone()
  expect(state.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER.slice(0, 7))
  expect(nextStep(state)).toBe('pack')
  expect(state.inventory.crayonBoxes).toBe(0)
  expect(state.rewards.badges).not.toContain('maker')
})

it('returns null once all eight steps are complete', () => {
  const state = applyFactoryStep(sevenStepsDone(), 'pack')
  expect(state.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(nextStep(state)).toBeNull()
  expect(applyFactoryStep(state, 'pack')).toBe(state)
})

it('reports exactly one current station and marks earlier steps done', () => {
  const state = applyFactoryStep(withCarrot(), 'receive')
  const statuses = FACTORY_STEPS.map(({ id }) => factoryStepStatus(state, id))
  expect(statuses).toEqual(['done', 'current', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming', 'upcoming'])
  expect(statuses.filter((status) => status === 'current')).toHaveLength(1)
  expect(COPY['factory.station.locked']).toBe('Chưa tới bước này')
})

it('ignores factory steps outside the factory chapter', () => {
  const garden = {
    ...factoryReady(),
    quest: { chapter: 'garden' as const },
    inventory: { ...factoryReady().inventory, carrots: 0 as const },
  }
  expect(advance(garden, { type: 'FACTORY_STEP', step: 'receive' })).toBe(garden)
})

it('routes a legal factory step through advance without moving the chapter', () => {
  const factory = factoryReady()
  const next = advance(factory, { type: 'FACTORY_STEP', step: 'receive' })
  expect(next.progress.factoryStepsDone).toEqual(['receive'])
  expect(next.inventory.carrots).toBe(0)
  expect(next.quest.chapter).toBe('factory')
})

it('accepts a station at exactly the 2.2 m interaction range and rejects just beyond', () => {
  const onEdge = [{ at: 'receive' as const, x: 0, z: FACTORY_INTERACT_RANGE }]
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, 0, onEdge)).toBe('receive')

  const justOutside = [{ at: 'receive' as const, x: 0, z: FACTORY_INTERACT_RANGE + 0.001 }]
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, 0, justOutside)).toBeNull()
})

it('accepts an interaction on the 45-degree cone boundary and rejects just beyond', () => {
  const onEdge = [{
    at: 'wash' as const,
    x: Math.sin(FACTORY_INTERACT_HALF_ANGLE),
    z: Math.cos(FACTORY_INTERACT_HALF_ANGLE),
  }]
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, 0, onEdge)).toBe('wash')

  const beyondAngle = FACTORY_INTERACT_HALF_ANGLE + 0.01
  const justOutside = [{
    at: 'wash' as const,
    x: Math.sin(beyondAngle),
    z: Math.cos(beyondAngle),
  }]
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, 0, justOutside)).toBeNull()
})

it('selects the nearest station when several are in range and facing', () => {
  const points = [
    { at: 'wash' as const, x: 0, z: 1.6 },
    { at: 'dry' as const, x: 0, z: 1.2 },
  ]
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, 0, points)).toBe('dry')
})

it('returns null for a non-finite pose or yaw', () => {
  expect(nearestFactoryInteraction({ x: Number.NaN, z: 0 }, 0)).toBeNull()
  expect(nearestFactoryInteraction({ x: 0, z: Number.POSITIVE_INFINITY }, 0)).toBeNull()
  expect(nearestFactoryInteraction({ x: 0, z: 0 }, Number.NaN)).toBeNull()
})
