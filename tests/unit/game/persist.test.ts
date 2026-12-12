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

it('accepts every complete camera preference and round-trips it unchanged', () => {
  const preferences = [
    { mode: 'drag', sensitivity: 1 },
    { mode: 'drag', sensitivity: 1.3 },
    { mode: 'free-look', sensitivity: 1.7 },
    { mode: 'free-look', sensitivity: 2 },
  ] as const
  for (const camera of preferences) {
    const state = initialSave()
    state.settings = { ...state.settings, camera }
    expect(sanitizeStoredSave(wrap(state), 1)).toEqual(state)
  }
})

it('accepts the boundary camera sensitivities 0.5 and 2', () => {
  for (const sensitivity of [0.5, 2]) {
    const state = initialSave()
    state.settings = { ...state.settings, camera: { mode: 'drag', sensitivity } }
    expect(sanitizeStoredSave(wrap(state), 1)).toEqual(state)
  }
})

it.each([0.49, 2.01, 0, -1])('rejects out-of-range camera sensitivity %s', (sensitivity) => {
  const state = initialSave()
  state.settings = { ...state.settings, camera: { mode: 'drag', sensitivity } }
  expect(sanitizeStoredSave(wrap(state), 1)).toBeNull()
})

it('rejects camera preference overloads, partial records, and unknown modes', () => {
  const base = initialSave().settings
  const invalidCameras = [
    { mode: 'orbit', sensitivity: 1 },
    { mode: 'DRAG', sensitivity: 1 },
    { mode: 'drag' },
    { sensitivity: 1 },
    { mode: 'drag', sensitivity: 1, invert: true },
    { mode: 'drag', sensitivity: 1, extra: true },
    null,
    [],
  ]
  for (const camera of invalidCameras) {
    const state = initialSave()
    state.settings = { ...base, camera } as unknown as typeof base
    expect(sanitizeStoredSave(wrap(state), 1), JSON.stringify(camera)).toBeNull()
  }
})

it('rejects a camera sensitivity that overflows or is not finite', () => {
  const state = initialSave()
  state.settings = { ...state.settings, camera: { mode: 'drag', sensitivity: 1 } }
  const raw = wrap(state)
  expect(sanitizeStoredSave(raw.replace('"sensitivity":1', '"sensitivity":1e400'), 1)).toBeNull()
  expect(sanitizeStoredSave(raw.replace('"sensitivity":1', '"sensitivity":null'), 1)).toBeNull()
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
