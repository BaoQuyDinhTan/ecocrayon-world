import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  applyHarvest,
  applyPlant,
  applyWater,
  gardenActionFor,
  growthStage,
} from '../../../src/game/garden'
import { initialSave } from '../../../src/game/initial'
import { assertInvariants } from '../../../src/game/invariants'
import type { Chapter, GameEvent, SaveState } from '../../../src/game/types'

function seeded(): SaveState {
  const base = initialSave()
  return { ...base, inventory: { ...base.inventory, seeds: 1 } }
}

function planted(): SaveState {
  return applyPlant(seeded())
}

function ready(): SaveState {
  let state = planted()
  for (let watering = 0; watering < 3; watering += 1) state = applyWater(state)
  return state
}

// --- Verbatim from the plan (Task 16, Step 1) ---

it('plants by consuming the seed', () => {
  const s = applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } })
  expect(s.inventory.planted).toBe(true)
  expect(s.inventory.seeds).toBe(0)
})
it('cannot water an empty bed', () =>
  expect(applyWater(initialSave())).toEqual(initialSave()))
it('needs three waterings to harvest and awards the garden table', () => {
  let s = applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } })
  for (let i = 0; i < 3; i++) s = applyWater(s)
  expect(s.inventory.waterings).toBe(3)
  expect(s.rewards.greenPoints).toBe(3)
  const harvested = applyHarvest(s)
  expect(harvested.inventory.carrots).toBe(1)
  expect(harvested.rewards.stars).toBe(3)
  expect(harvested.rewards.badges).toContain('gardener')
  expect(() => assertInvariants(s)).not.toThrow()
})
it('does not harvest before ready', () => {
  const s = applyWater(applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } }))
  expect(applyHarvest(s)).toEqual(s)
})
it('awards each green point and the harvest once, even on replay', () => {
  const ready = applyWater(applyWater(applyWater(applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } }))))
  const harvested = applyHarvest(ready)
  expect(applyHarvest(harvested)).toEqual(harvested)
})

// --- Focused garden reducer coverage ---

it('does not plant without a seed or over a planted bed', () => {
  const empty = initialSave()
  expect(applyPlant(empty)).toBe(empty)

  const growing = planted()
  expect(applyPlant(growing)).toBe(growing)
})

it('starts a newly planted bed at zero waterings and ignores extra watering', () => {
  expect(planted().inventory.waterings).toBe(0)

  const full = ready()
  expect(applyWater(full)).toBe(full)
})

it('keeps each watering grant and point exactly once', () => {
  let s = planted()
  for (let watering = 1; watering <= 3; watering += 1) {
    s = applyWater(s)
    expect(s.inventory.waterings).toBe(watering)
    expect(s.rewards.greenPoints).toBe(watering)
    expect(s.rewards.awarded.filter((id) => id === `gp.water.${watering}`)).toHaveLength(1)
  }
})

it('treats a fourth watering as a same-reference no-op', () => {
  const full = ready()
  const awarded = [...full.rewards.awarded]
  const watered = applyWater(full)
  expect(watered).toBe(full)
  expect(watered.rewards.greenPoints).toBe(3)
  expect(watered.rewards.awarded).toEqual(awarded)
  expect(watered.inventory.waterings).toBe(3)
})

it('derives the growth stage from the planted bed only', () => {
  expect(growthStage(initialSave())).toBe(0)
  expect(growthStage(planted())).toBe(0)

  let s = planted()
  for (let watering = 1; watering <= 3; watering += 1) {
    s = applyWater(s)
    expect(growthStage(s)).toBe(watering)
  }

  expect(growthStage(applyHarvest(s))).toBe(0)
})

it('offers only legal garden actions at each interact point', () => {
  const empty = initialSave()
  expect(gardenActionFor(empty, 'bed')).toBeNull()
  expect(gardenActionFor(empty, 'can')).toBeNull()

  const sown = seeded()
  expect(gardenActionFor(sown, 'bed')).toBe('plant')
  expect(gardenActionFor(sown, 'can')).toBeNull()

  const growing = planted()
  expect(gardenActionFor(growing, 'bed')).toBe('water')
  expect(gardenActionFor(growing, 'can')).toBe('water')

  const readyBed = ready()
  expect(gardenActionFor(readyBed, 'bed')).toBe('harvest')
  expect(gardenActionFor(readyBed, 'can')).toBeNull()

  const harvested = applyHarvest(readyBed)
  expect(gardenActionFor(harvested, 'bed')).toBeNull()
  expect(gardenActionFor(harvested, 'can')).toBeNull()
})

it('guards garden events to the garden chapter', () => {
  const chapters: Chapter[] = ['intro', 'school', 'factory', 'studio', 'gallery', 'complete']
  const events: GameEvent[] = [{ type: 'PLANTED' }, { type: 'WATERED' }, { type: 'HARVESTED' }]
  for (const chapter of chapters) {
    const s = { ...seeded(), quest: { chapter } }
    for (const event of events) expect(advance(s, event), `${chapter} ${event.type}`).toBe(s)
  }
})

it('returns the same state when a garden action is not yet legal', () => {
  const garden = { ...seeded(), quest: { chapter: 'garden' as const } }
  expect(advance(garden, { type: 'WATERED' })).toBe(garden)
  expect(advance(garden, { type: 'HARVESTED' })).toBe(garden)

  const emptyGarden = { ...initialSave(), quest: { chapter: 'garden' as const } }
  expect(advance(emptyGarden, { type: 'PLANTED' })).toBe(emptyGarden)
})

it('harvests through the router, moves to the factory and unlocks it', () => {
  let s: SaveState = {
    ...seeded(),
    quest: { chapter: 'garden' },
    world: { ...initialSave().world, unlockedZones: ['plaza', 'school', 'garden'] },
  }
  s = advance(s, { type: 'PLANTED' })
  expect(s.inventory.planted).toBe(true)
  s = advance(s, { type: 'WATERED' })
  expect(s.inventory.waterings).toBe(1)
  s = advance(s, { type: 'WATERED' })
  s = advance(s, { type: 'WATERED' })
  expect(growthStage(s)).toBe(3)

  const harvested = advance(s, { type: 'HARVESTED' })
  expect(harvested.inventory).toMatchObject({ carrots: 1, planted: false, waterings: 0 })
  expect(harvested.quest.chapter).toBe('factory')
  expect(harvested.world.unlockedZones).toEqual(['plaza', 'school', 'garden', 'factory'])
  expect(advance(harvested, { type: 'HARVESTED' })).toBe(harvested)
})
