import { expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'

it('starts a version-1 game in the village with only the plaza and school open', () => {
  expect(initialSave()).toEqual({
    version: 1,
    player: { name: '', preset: 0 },
    world: {
      sceneId: 'village',
      positions: { village: { x: 0, y: 0, z: 0 }, factory: { x: 0, y: 0, z: 4.4 } },
      unlockedZones: ['plaza', 'school'],
    },
    quest: { chapter: 'intro' },
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
    progress: { lessonsDone: [], factoryStepsDone: [] },
    rewards: { stars: 0, greenPoints: 0, badges: [], awarded: [] },
    paintings: [],
    settings: { muted: false, volume: 1, reducedMotion: false },
    flags: { certificateSeen: false, creditsSeen: false, certificateAt: null },
  })
})

it('gives each new game independent nested data', () => {
  const first = initialSave()
  const second = initialSave()
  first.world.positions.village.x = 7
  first.world.unlockedZones.push('garden')
  first.rewards.awarded.push('item.seeds')
  expect(second.world.positions.village.x).toBe(0)
  expect(second.world.unlockedZones).toEqual(['plaza', 'school'])
  expect(second.rewards.awarded).toEqual([])
})
