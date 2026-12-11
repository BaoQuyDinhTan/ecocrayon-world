import { expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { sanitizeStoredSave } from '../../../src/game/persist'

function wrap(state: unknown, version = 1) {
  return JSON.stringify({ state, version })
}

it('decodes a progressed v1 save without dropping any fields', () => {
  const state = initialSave()
  state.player = { name: 'An', preset: 2 }
  state.world.sceneId = 'factory'
  state.world.positions.factory.z = -3
  state.world.unlockedZones.push('garden', 'factory', 'studio', 'gallery')
  state.quest.chapter = 'complete'
  state.inventory.crayonBoxes = 1
  state.progress.lessonsDone = ['name.carrot', 'color.match', 'shape.carrot']
  state.progress.factoryStepsDone = ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack']
  state.rewards = {
    stars: 18,
    greenPoints: 3,
    badges: ['scholar', 'gardener', 'maker', 'artist', 'master'],
    awarded: [
      'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot',
      'badge.gardener', 'item.crayonbox', 'badge.maker', 'badge.artist', 'badge.master', 'cert.maker',
    ],
  }
  state.paintings = [{ id: 'art-1', title: 'Carrot', createdAt: 17 }]
  state.settings = { muted: true, volume: 0.4, reducedMotion: true }
  state.flags = { certificateSeen: true, creditsSeen: true, certificateAt: 18 }
  expect(sanitizeStoredSave(wrap(state), 1)).toEqual(state)
})

it.each([null, '{bad json', 'null', '[]', '1', '{}'])('rejects unusable input %j', (raw) => {
  expect(sanitizeStoredSave(raw, 1)).toBeNull()
})

it('rejects a wrong or missing version even when the other version matches', () => {
  expect(sanitizeStoredSave(wrap(initialSave(), 2), 1)).toBeNull()
  expect(sanitizeStoredSave(wrap({ ...initialSave(), version: 99 }), 1)).toBeNull()
  expect(sanitizeStoredSave(JSON.stringify({ state: initialSave() }), 1)).toBeNull()
  expect(sanitizeStoredSave(wrap(initialSave()), 2)).toBeNull()
  expect(sanitizeStoredSave(wrap({ ...initialSave(), version: 2 }, 2), 2)).toBeNull()
})

it('rejects a durable save without the plaza', () => {
  const state = initialSave()
  state.world.unlockedZones = []
  expect(sanitizeStoredSave(wrap(state), 1)).toBeNull()
})

it('requires the carrot grant in a durable save even after receive consumes it', () => {
  const state = initialSave()
  state.progress.factoryStepsDone = ['receive']
  expect(sanitizeStoredSave(wrap(state), 1)).toBeNull()
  state.rewards.awarded.push('item.carrot')
  expect(sanitizeStoredSave(wrap(state), 1)).toEqual(state)
})

const invalidPatches = [
  { player: undefined },
  { player: { name: 3, preset: 0 } },
  { player: { name: '', preset: 3 } },
  { world: { ...initialSave().world, sceneId: 'garden' } },
  { world: { ...initialSave().world, unlockedZones: ['village'] } },
  { world: { ...initialSave().world, positions: { village: {}, factory: {} } } },
  { quest: { chapter: 'unknown' } },
  { inventory: { ...initialSave().inventory, planted: 'yes' } },
  { inventory: { ...initialSave().inventory, waterings: 4 } },
  { inventory: { ...initialSave().inventory, seeds: 2 } },
  { inventory: { ...initialSave().inventory, waterings: 2 } },
  { progress: { ...initialSave().progress, lessonsDone: ['unknown'] } },
  { progress: { ...initialSave().progress, factoryStepsDone: ['wash'] } },
  { rewards: { ...initialSave().rewards, greenPoints: -1 } },
  { rewards: { ...initialSave().rewards, stars: 1.5 } },
  { rewards: { ...initialSave().rewards, badges: ['badge.master'] } },
  { rewards: { ...initialSave().rewards, awarded: [1] } },
  { paintings: {} },
  { paintings: [{ id: 'art', title: '', createdAt: 'today' }] },
  { paintings: [{ id: 'art', title: '', createdAt: 1, image: 'data:image/webp;base64,' }] },
  { flags: { ...initialSave().flags, certificateAt: 'today' } },
  { flags: { ...initialSave().flags, certificateAt: 10 } },
  { settings: { ...initialSave().settings, volume: 1.1 } },
  { settings: { ...initialSave().settings, volume: -0.1 } },
  { settings: { ...initialSave().settings, volume: '1' } },
  { session: { mode: 'practice' } },
]

it.each(invalidPatches)('rejects invalid or out-of-schema fields: %j', (patch) => {
  expect(sanitizeStoredSave(wrap({ ...initialSave(), ...patch }), 1)).toBeNull()
})

it('rejects numeric overflow even though the text parses as JSON', () => {
  const raw = wrap(initialSave()).replace('"x":0', '"x":1e400')
  expect(sanitizeStoredSave(raw, 1)).toBeNull()
})
