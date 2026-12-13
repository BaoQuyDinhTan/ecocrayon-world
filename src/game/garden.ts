import { award, awardAll } from './rewards'
import type { SaveState } from './types'

/** A grounded action the garden interaction points can offer. */
export type GardenAction = 'plant' | 'water' | 'harvest'

/** The two garden interact points: the bed itself and the watering can. */
export type GardenPoint = 'bed' | 'can'

/** Plants a held seed; empty or already-planted beds are a no-op. */
export function applyPlant(state: SaveState): SaveState {
  const { seeds, planted } = state.inventory
  if (seeds !== 1 || planted) return state
  return {
    ...state,
    inventory: { ...state.inventory, seeds: 0, planted: true, waterings: 0 },
  }
}

/** Waters a growing bed once, awarding that watering's green point. */
export function applyWater(state: SaveState): SaveState {
  const { planted, waterings } = state.inventory
  if (!planted || waterings >= 3) return state

  const nextWatering = waterings === 0 ? 1 : waterings === 1 ? 2 : 3
  const awarded = award(state, `gp.water.${nextWatering}`)
  return { ...awarded, inventory: { ...awarded.inventory, waterings: nextWatering } }
}

/** Harvests a fully watered bed, granting the carrot and gardener badge. */
export function applyHarvest(state: SaveState): SaveState {
  const { planted, waterings } = state.inventory
  if (!planted || waterings !== 3) return state

  const awarded = awardAll(state, ['item.carrot', 'badge.gardener'])
  return {
    ...awarded,
    inventory: {
      ...awarded.inventory,
      // Practice replays already hold the grant, so the item is still set here.
      carrots: 1,
      waterings: 0,
      planted: false,
    },
  }
}

/** Growth mesh index: 0 mound, 1 sprout, 2 leafy, 3 ready; empty bed is 0. */
export function growthStage(state: SaveState): 0 | 1 | 2 | 3 {
  if (!state.inventory.planted) return 0
  return state.inventory.waterings
}

/**
 * The action an interact point offers for this save, if any. Positions and
 * facing belong to the engine; this is pure eligibility only.
 */
export function gardenActionFor(save: SaveState, at: GardenPoint): GardenAction | null {
  const { seeds, planted, waterings } = save.inventory
  if (planted) {
    if (waterings < 3) return 'water'
    return at === 'bed' ? 'harvest' : null
  }
  return at === 'bed' && seeds === 1 ? 'plant' : null
}
