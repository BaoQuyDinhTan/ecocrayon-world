import type { Chapter, FactoryStepId, RewardId, SaveState } from './types'

export const CHAPTER_ORDER: readonly Chapter[] = [
  'intro', 'school', 'garden', 'factory', 'studio', 'gallery', 'complete',
]
export const FACTORY_STEP_ORDER: readonly FactoryStepId[] = Object.freeze([
  'receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack',
])

const starGrants = {
  'lesson.name.carrot': 2,
  'lesson.color.match': 2,
  'lesson.shape.carrot': 2,
  'item.carrot': 3,
  'item.crayonbox': 4,
  'badge.artist': 3,
  'badge.master': 2,
} satisfies Partial<Record<RewardId, number>>

export class InvariantError extends Error {
  override name = 'InvariantError'
}

export function assertInvariants(state: SaveState): void {
  const { seeds, carrots, crayonBoxes, planted, waterings } = state.inventory
  if ([seeds, carrots, crayonBoxes].some((count) => count !== 0 && count !== 1)) {
    throw new InvariantError('INV1: each item count must be 0 or 1')
  }
  if ((planted && seeds !== 0) || (waterings > 0 && !planted)) {
    throw new InvariantError('INV2: planting consumes the seed and watering requires a planted bed')
  }
  if (![0, 1, 2, 3].includes(waterings)) {
    throw new InvariantError('INV3: a bed can be watered at most three times')
  }

  const { factoryStepsDone } = state.progress
  if (factoryStepsDone.some((step, index) => step !== FACTORY_STEP_ORDER[index])) {
    throw new InvariantError('INV5: factory steps must be a prefix of the factory process')
  }
  if (factoryStepsDone.length > 0 && carrots !== 0) {
    throw new InvariantError('INV4: the carrot must be consumed when receive is complete')
  }

  const { stars, greenPoints, badges, awarded } = state.rewards
  const certificateAt = state.flags.certificateAt
  if ((certificateAt !== null) !== badges.includes('master')) {
    throw new InvariantError('INV11: certificate timestamp and master badge must be set together')
  }

  const grants = new Set(awarded)
  const grantedStars = Object.entries(starGrants).reduce(
    (total, [grant, count]) => grants.has(grant) ? total + count : total, 0,
  )
  const grantedGreenPoints = [1, 2, 3].filter((watering) => grants.has(`gp.water.${watering}`)).length
  if (
    grants.size !== awarded.length ||
    badges.some((badge) => !grants.has(`badge.${badge}`)) ||
    (seeds === 1 && !grants.has('item.seeds')) ||
    (carrots === 1 && !grants.has('item.carrot')) ||
    (crayonBoxes === 1 && !grants.has('item.crayonbox')) ||
    (certificateAt !== null && !grants.has('cert.maker')) ||
    stars > grantedStars || greenPoints > grantedGreenPoints
  ) {
    throw new InvariantError('INV7: applied rewards must be recorded once in the grant ledger')
  }

  const { paintings } = state
  if (paintings.length > 2 || new Set(paintings.map(({ id }) => id)).size !== paintings.length) {
    throw new InvariantError('INV8: at most two paintings with unique ids may be saved')
  }
}

export function assertDurableInvariants(state: SaveState): void {
  assertInvariants(state)
  if (!state.world.unlockedZones.includes('plaza')) {
    throw new InvariantError('INV9: the plaza must always be unlocked')
  }
  if (state.progress.factoryStepsDone.length > 0 && !state.rewards.awarded.includes('item.carrot')) {
    throw new InvariantError('INV4: a completed receive requires an earned carrot')
  }
}

// Only compare consecutive durable updates; hydration and reset replace the snapshot.
export function assertSaveTransition(before: SaveState, after: SaveState): void {
  assertDurableInvariants(after)
  const previous = before.inventory
  const next = after.inventory
  if (!previous.planted && next.planted && previous.seeds !== 1) {
    throw new InvariantError('INV2: planting requires a seed to consume')
  }
  const wateringsAdded = next.waterings - previous.waterings
  if (wateringsAdded > 0) {
    const expectedGrants = Array.from(
      { length: wateringsAdded }, (_, index) => `gp.water.${previous.waterings + index + 1}`,
    )
    const greenPointsAdded = after.rewards.greenPoints - before.rewards.greenPoints
    if (greenPointsAdded !== wateringsAdded || expectedGrants.some(
      (id) => before.rewards.awarded.includes(id) || !after.rewards.awarded.includes(id),
    )) {
      throw new InvariantError('INV7: each watering must apply its matching green point grant')
    }
  }
  const previousSteps = before.progress.factoryStepsDone.length
  const nextSteps = after.progress.factoryStepsDone.length
  const receiving = previousSteps === 0 && nextSteps > 0
  const consumedCarrot = previous.carrots === 1 && next.carrots === 0
  if (receiving !== consumedCarrot) {
    throw new InvariantError('INV4: receive requires and consumes the carrot exactly once')
  }
  if (nextSteps < previousSteps) {
    throw new InvariantError('INV5: completed factory steps cannot be lost')
  }

  const gainedCarrot = previous.carrots === 0 && next.carrots === 1
  const emptiedBed = previous.planted && !next.planted
  if (gainedCarrot || emptiedBed || next.waterings < previous.waterings) {
    if (!gainedCarrot || !emptiedBed || previous.waterings !== 3 || next.waterings !== 0) {
      throw new InvariantError('INV3: harvest requires three waterings, grants the carrot, and resets the bed')
    }
  }

  if (CHAPTER_ORDER.indexOf(after.quest.chapter) < CHAPTER_ORDER.indexOf(before.quest.chapter)) {
    throw new InvariantError('INV6: quest chapter cannot regress')
  }
  if (before.rewards.awarded.some((id) => !after.rewards.awarded.includes(id))) {
    throw new InvariantError('INV7: previously applied grants must remain recorded')
  }
  if (before.world.unlockedZones.some((zone) => !after.world.unlockedZones.includes(zone))) {
    throw new InvariantError('INV9: unlocked zones cannot be removed')
  }
}

export function assertPracticeUntouched(before: SaveState, after: SaveState): void {
  // Settings are explicit user preferences, not practice progress: a child may
  // change volume or motion while a settings panel is open during practice.
  // Every gameplay field is still compared byte-for-byte.
  const gameplay = ({ settings: _settings, ...rest }: SaveState): Omit<SaveState, 'settings'> => rest
  if (JSON.stringify(gameplay(before)) !== JSON.stringify(gameplay(after))) {
    throw new InvariantError('INV10: practice must leave the durable save byte-identical')
  }
}
