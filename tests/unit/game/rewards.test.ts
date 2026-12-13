import { describe, expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { award, awardAll, REWARDS } from '../../../src/game/rewards'
import type { RewardId } from '../../../src/game/types'

const allIds: RewardId[] = [
  'lesson.name.carrot',
  'lesson.color.match',
  'lesson.shape.carrot',
  'badge.scholar',
  'badge.gardener',
  'badge.maker',
  'badge.artist',
  'badge.master',
  'badge.ecohero',
  'gp.water.1',
  'gp.water.2',
  'gp.water.3',
  'item.seeds',
  'item.carrot',
  'item.crayonbox',
  'cert.maker',
  'cert.gardener',
  'cert.scientist',
  'cert.ambassador',
]

describe('REWARDS', () => {
  it('defines an entry for every reward id', () => {
    expect(Object.keys(REWARDS).sort()).toEqual([...allIds].sort())
  })
})

describe('award', () => {
  it('grants stars once', () => {
    const a = award(initialSave(), 'item.carrot')
    expect(award(a, 'item.carrot')).toEqual(a) // no state change on replay
    expect(a.rewards.stars).toBe(3)
  })

  it('never grants two carrots', () => {
    const a = award(initialSave(), 'item.carrot')
    expect(award({ ...a, rewards: { ...a.rewards, awarded: [] } }, 'item.carrot').inventory.carrots).toBe(1)
  })

  it('records every applied id', () => {
    expect(award(initialSave(), 'badge.scholar').rewards.badges).toContain('scholar')
    expect(award(initialSave(), 'badge.scholar').rewards.awarded).toContain('badge.scholar')
  })

  it('totals 18 stars across the MVP table', () => {
    const ids: RewardId[] = [
      'lesson.name.carrot',
      'lesson.color.match',
      'lesson.shape.carrot',
      'item.carrot',
      'item.crayonbox',
      'badge.artist',
      'badge.master',
    ]
    expect(awardAll(initialSave(), ids).rewards.stars).toBe(18)
  })

  it('grants one green point per watering', () => {
    const state = awardAll(initialSave(), ['gp.water.1', 'gp.water.2', 'gp.water.3'])
    expect(state.rewards.greenPoints).toBe(3)
    expect(state.rewards.awarded).toEqual(['gp.water.1', 'gp.water.2', 'gp.water.3'])
  })

  it('grants the seed without stars', () => {
    const state = award(initialSave(), 'item.seeds')
    expect(state.inventory.seeds).toBe(1)
    expect(state.rewards.stars).toBe(0)
  })

  it('grants the crayon box with its stars', () => {
    const state = award(initialSave(), 'item.crayonbox')
    expect(state.inventory.crayonBoxes).toBe(1)
    expect(state.rewards.stars).toBe(4)
  })

  it('does not duplicate a badge already held', () => {
    const a = award(initialSave(), 'badge.scholar')
    const replayed = award({ ...a, rewards: { ...a.rewards, awarded: [] } }, 'badge.scholar')
    expect(replayed.rewards.badges).toEqual(['scholar'])
  })

  it('records deferred certificates without changing counters', () => {
    const state = award(initialSave(), 'cert.gardener')
    expect(state.rewards.awarded).toEqual(['cert.gardener'])
    expect(state.rewards.stars).toBe(0)
    expect(state.rewards.greenPoints).toBe(0)
    expect(state.rewards.badges).toEqual([])
    expect(state.inventory).toEqual(initialSave().inventory)
  })

  it('does not mutate the state it is given', () => {
    const before = initialSave()
    const snapshot = structuredClone(before)
    award(before, 'badge.master')
    expect(before).toEqual(snapshot)
  })
})
