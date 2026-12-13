import type { BadgeId, RewardId, SaveState } from './types'

export type RewardDef = {
  stars?: number
  green?: number
  badge?: BadgeId
  item?: 'seeds' | 'carrot' | 'crayonbox'
}

// Spec §14. Ids absent from the MVP still get a definition so every grant is
// recorded in the ledger; deferred certificates are placeholders.
export const REWARDS: Record<RewardId, RewardDef> = {
  'lesson.name.carrot': { stars: 2 },
  'lesson.color.match': { stars: 2 },
  'lesson.shape.carrot': { stars: 2 },
  'item.seeds': { item: 'seeds' },
  'badge.scholar': { badge: 'scholar' },
  'gp.water.1': { green: 1 },
  'gp.water.2': { green: 1 },
  'gp.water.3': { green: 1 },
  'item.carrot': { stars: 3, item: 'carrot' },
  'badge.gardener': { badge: 'gardener' },
  'item.crayonbox': { stars: 4, item: 'crayonbox' },
  'badge.maker': { badge: 'maker' },
  'badge.artist': { stars: 3, badge: 'artist' },
  'badge.master': { stars: 2, badge: 'master' },
  'cert.maker': {},
  'badge.ecohero': { badge: 'ecohero' },
  'cert.gardener': {},
  'cert.scientist': {},
  'cert.ambassador': {},
}

function grantItem(
  inventory: SaveState['inventory'],
  item: RewardDef['item'],
): SaveState['inventory'] {
  switch (item) {
    case 'seeds':
      return { ...inventory, seeds: 1 }
    case 'carrot':
      return { ...inventory, carrots: 1 }
    case 'crayonbox':
      return { ...inventory, crayonBoxes: 1 }
    default:
      return inventory
  }
}

export function award(state: SaveState, id: RewardId): SaveState {
  if (state.rewards.awarded.includes(id)) return state
  const def = REWARDS[id]
  const badges = def.badge && !state.rewards.badges.includes(def.badge)
    ? [...state.rewards.badges, def.badge]
    : state.rewards.badges
  return {
    ...state,
    inventory: grantItem(state.inventory, def.item),
    rewards: {
      ...state.rewards,
      stars: state.rewards.stars + (def.stars ?? 0),
      greenPoints: state.rewards.greenPoints + (def.green ?? 0),
      badges,
      awarded: [...state.rewards.awarded, id],
    },
  }
}

export function awardAll(state: SaveState, ids: RewardId[]): SaveState {
  return ids.reduce(award, state)
}
