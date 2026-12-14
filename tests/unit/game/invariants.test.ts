import { expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import {
  assertInvariants,
  assertPracticeUntouched,
  assertSaveTransition,
  InvariantError,
} from '../../../src/game/invariants'
import type { FactoryStepId, SaveState } from '../../../src/game/types'

it.each(['seeds', 'carrots', 'crayonBoxes'] as const)('INV1 rejects an invalid %s count', (item) => {
  const state = initialSave()
  Object.assign(state.inventory, { [item]: 2 })
  expect(() => assertInvariants(state)).toThrow(InvariantError)
  expect(() => assertInvariants(state)).toThrow(/INV1/)
})

it.each([
  { planted: true, seeds: 1 },
  { planted: false, waterings: 2 },
  { planted: true, waterings: 4 },
])('INV2–3 reject an impossible garden bed (%j)', (inventory) => {
  const state = initialSave()
  Object.assign(state.inventory, inventory)
  expect(() => assertInvariants(state)).toThrow(/INV[23]/)
})

function gardenReady(): SaveState {
  const state = initialSave()
  state.quest.chapter = 'garden'
  state.world.unlockedZones.push('garden')
  state.inventory = { ...state.inventory, planted: true, waterings: 3 }
  state.rewards = {
    stars: 6,
    greenPoints: 3,
    badges: ['scholar'],
    awarded: [
      'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3',
    ],
  }
  state.progress.lessonsDone = ['name.carrot', 'color.match', 'shape.carrot']
  return state
}

function harvested(): SaveState {
  const state = gardenReady()
  state.inventory = { ...state.inventory, planted: false, waterings: 0, carrots: 1 }
  state.quest.chapter = 'factory'
  state.world.unlockedZones.push('factory')
  state.rewards.stars += 3
  state.rewards.badges.push('gardener')
  state.rewards.awarded.push('item.carrot', 'badge.gardener')
  return state
}

it('requires a held seed to plant, and a new matching grant and point on each watering', () => {
  const seed = initialSave()
  seed.inventory.seeds = 1
  seed.rewards.awarded.push('item.seeds')
  const planted = structuredClone(seed)
  planted.inventory.seeds = 0
  planted.inventory.planted = true
  expect(() => assertSaveTransition(seed, planted)).not.toThrow()
  const seedless = structuredClone(seed)
  seedless.inventory.seeds = 0
  expect(() => assertSaveTransition(seedless, planted)).toThrow(/INV2/)

  const watered = structuredClone(planted)
  watered.inventory.waterings = 1
  expect(() => assertSaveTransition(planted, watered)).toThrow(/INV7/)
  watered.rewards.awarded.push('gp.water.2')
  watered.rewards.greenPoints = 1
  expect(() => assertSaveTransition(planted, watered)).toThrow(/INV7/)
  watered.rewards.awarded[1] = 'gp.water.1'
  expect(() => assertSaveTransition(planted, watered)).not.toThrow()
  const missingPoint = structuredClone(watered)
  missingPoint.rewards.greenPoints = 0
  expect(() => assertSaveTransition(planted, missingPoint)).toThrow(/INV7/)
  const previouslyGranted = structuredClone(planted)
  previouslyGranted.rewards.awarded.push('gp.water.1')
  expect(() => assertSaveTransition(previouslyGranted, watered)).toThrow(/INV7/)
})

it('keeps the plaza open for durable updates even when both snapshots lack it', () => {
  const state = initialSave()
  state.world.unlockedZones = []
  expect(() => assertSaveTransition(state, structuredClone(state))).toThrow(/INV9/)
})

it('INV3 accepts a ready bed and harvest, and rejects early or incomplete harvests', () => {
  const ready = gardenReady()
  const after = harvested()
  expect(() => assertInvariants(ready)).not.toThrow()
  expect(() => assertSaveTransition(ready, ready)).not.toThrow()
  expect(() => assertSaveTransition(ready, after)).not.toThrow()

  const beforeThirdWatering = gardenReady()
  beforeThirdWatering.inventory.waterings = 2
  expect(() => assertSaveTransition(beforeThirdWatering, after)).toThrow(/INV3/)

  const bedNotReset = harvested()
  bedNotReset.inventory = { ...ready.inventory, carrots: 1 }
  expect(() => assertSaveTransition(ready, bedNotReset)).toThrow(/INV3/)

  const missingCarrot = harvested()
  missingCarrot.inventory.carrots = 0
  expect(() => assertSaveTransition(ready, missingCarrot)).toThrow(/INV3/)

  expect(() => assertSaveTransition(ready, beforeThirdWatering)).toThrow(/INV3/)
})

it('INV4 consumes a carrot on receive only', () => {
  const before = harvested()
  const received = harvested()
  received.inventory.carrots = 0
  received.progress.factoryStepsDone = ['receive']
  expect(() => assertSaveTransition(before, received)).not.toThrow()
  expect(() => assertSaveTransition(received, received)).not.toThrow()

  const washed = structuredClone(received)
  washed.progress.factoryStepsDone.push('wash')
  expect(() => assertSaveTransition(received, washed)).not.toThrow()
  expect(() => assertSaveTransition(gardenReady(), received)).toThrow(/INV4/)

  const unconsumed = structuredClone(received)
  unconsumed.inventory.carrots = 1
  expect(() => assertInvariants(unconsumed)).toThrow(/INV4/)

  const lost = harvested()
  lost.inventory.carrots = 0
  expect(() => assertSaveTransition(before, lost)).toThrow(/INV4/)
})

it.each<FactoryStepId[][]>([[['wash']], [['receive', 'cut']], [['receive', 'receive']]])(
  'INV5 rejects a non-prefix (%j)',
  (factoryStepsDone) => {
    const state = initialSave()
    state.progress.factoryStepsDone = factoryStepsDone
    expect(() => assertInvariants(state)).toThrow(/INV5/)
  },
)

it('INV5 does not let a durable save lose factory steps', () => {
  const before = harvested()
  before.inventory.carrots = 0
  before.progress.factoryStepsDone = ['receive', 'wash']
  const after = structuredClone(before)
  after.progress.factoryStepsDone.pop()
  expect(() => assertSaveTransition(before, after)).toThrow(/INV5/)
})

it('INV6 and INV9 permit progression and independent world movement but forbid regression', () => {
  const before = gardenReady()
  const after = harvested()
  expect(() => assertSaveTransition(before, after)).not.toThrow()

  const factory = structuredClone(after)
  factory.world.sceneId = 'factory'
  expect(() => assertSaveTransition(after, factory)).not.toThrow()
  expect(() => assertSaveTransition(factory, after)).not.toThrow()

  const earlier = structuredClone(after)
  earlier.quest.chapter = 'garden'
  expect(() => assertSaveTransition(after, earlier)).toThrow(/INV6/)

  const locked = structuredClone(after)
  locked.world.unlockedZones = ['plaza', 'school', 'factory']
  expect(() => assertSaveTransition(after, locked)).toThrow(/INV9/)
})

it.each([
  (state: SaveState) => { state.inventory.seeds = 1 },
  (state: SaveState) => { state.inventory.carrots = 1 },
  (state: SaveState) => { state.inventory.crayonBoxes = 1 },
  (state: SaveState) => { state.rewards.stars = 2 },
  (state: SaveState) => { state.rewards.greenPoints = 1 },
  (state: SaveState) => { state.rewards.badges = ['scholar'] },
  (state: SaveState) => { state.rewards.awarded = ['item.seeds', 'item.seeds'] },
])('INV7 rejects applied rewards missing a unique ledger entry (case %#)', (mutate) => {
  const state = initialSave()
  mutate(state)
  expect(() => assertInvariants(state)).toThrow(/INV7/)
})

it('INV7 preserves the grant ledger after a consumable has been spent', () => {
  const before = gardenReady()
  const after = structuredClone(before)
  after.rewards.awarded = after.rewards.awarded.filter((id) => id !== 'item.seeds')
  expect(() => assertSaveTransition(before, after)).toThrow(/INV7/)
})

it('INV8 accepts two unique paintings and rejects excess or duplicate metadata', () => {
  const state = initialSave()
  const first = { id: 'a', title: '', createdAt: 1 }
  const second = { ...first, id: 'b' }
  state.paintings = [first, second]
  expect(() => assertInvariants(state)).not.toThrow()
  state.paintings.push({ ...first, id: 'c' })
  expect(() => assertInvariants(state)).toThrow(/INV8/)
  state.paintings = [first, { ...first, title: 'new title' }]
  expect(() => assertInvariants(state)).toThrow(/INV8/)
})

it('INV10 compares durable snapshots and detects a changed durable save', () => {
  const before = harvested()
  const after = structuredClone(before)
  expect(() => assertPracticeUntouched(before, after)).not.toThrow()
  after.world.positions.village.x = 1
  expect(() => assertPracticeUntouched(before, after)).toThrow(/INV10/)

  const preferred = structuredClone(before)
  preferred.settings.muted = !preferred.settings.muted
  expect(() => assertPracticeUntouched(before, preferred)).not.toThrow()
})

it('accepts a standalone practice-shaped snapshot with a previously earned carrot restored', () => {
  const state = harvested()
  state.quest.chapter = 'complete'
  state.inventory.crayonBoxes = 1
  state.rewards.awarded.push('item.crayonbox')
  expect(() => assertInvariants(state)).not.toThrow()
})

it('INV11 requires a timestamp exactly when the bare master badge is held', () => {
  const state = initialSave()
  state.flags.certificateAt = 0
  expect(() => assertInvariants(state)).toThrow(/INV11/)
  state.rewards.badges = ['master']
  state.rewards.awarded = ['badge.master', 'cert.maker']
  expect(() => assertInvariants(state)).not.toThrow()
  state.flags.certificateAt = null
  expect(() => assertInvariants(state)).toThrow(/INV11/)
})
