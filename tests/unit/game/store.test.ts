// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { initialSave, restartSave } from '../../../src/game/initial'
import { saveStorage } from '../../../src/game/persist'
import { useGame } from '../../../src/game/store'
import type { PaintingMeta, SaveState } from '../../../src/game/types'

const key = 'ecocrayon-save'
const paintingsKey = 'ecocrayon-paintings-v1'

beforeEach(() => useGame.getState().reset())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  useGame.getState().reset()
})

function rename(name: string) {
  useGame.getState().setSave((state) => ({ ...state, player: { ...state.player, name } }))
}

it('stores only SaveState in a single v1 envelope', () => {
  rename('An')
  expect(JSON.parse(localStorage.getItem(key) ?? '{}')).toEqual({
    state: { ...initialSave(), player: { name: 'An', preset: 0 } },
    version: 1,
  })
})

it('enters the unlocked factory and persists the origin pose and destination spawn', () => {
  useGame.getState().setSave((state) => {
    state.world.unlockedZones.push('factory')
    return state
  })
  const before = useGame.getState().state
  const { enterZone } = useGame.getState()
  expect(enterZone).toBeTypeOf('function')
  enterZone('factory', { x: 14, z: 11 }, { x: 0, y: 0, z: 4.4 })

  const expected = {
    ...before,
    world: {
      ...before.world,
      sceneId: 'factory',
      positions: { village: { x: 14, y: 0, z: 11 }, factory: { x: 0, y: 0, z: 4.4 } },
    },
  }
  expect(useGame.getState().state).toEqual(expected)
  expect(JSON.parse(localStorage.getItem(key) ?? '{}')).toEqual({ state: expected, version: 1 })
})

it('exits the factory and persists the interior pose while returning to the village', () => {
  useGame.getState().setSave((state) => {
    state.world.unlockedZones.push('factory')
    return state
  })
  const { enterZone, exitZone } = useGame.getState()
  expect(exitZone).toBeTypeOf('function')
  enterZone('factory', { x: 14, z: 11 }, { x: 0, y: 0, z: 4.4 })
  exitZone('factory', { x: 1.2, z: -2 })

  const state = useGame.getState().state
  expect(state.world.sceneId).toBe('village')
  expect(state.world.positions.village).toEqual({ x: 14, y: 0, z: 11 })
  expect(state.world.positions.factory).toEqual({ x: 1.2, y: 0, z: -2 })
  expect(JSON.parse(localStorage.getItem(key) ?? '{}')).toEqual({ state, version: 1 })
})

it('ignores an exit request from the wrong active scene', () => {
  const before = useGame.getState().state
  useGame.getState().exitZone('factory', { x: 1, z: 2 })
  expect(useGame.getState().state).toBe(before)
})

it('refuses to persist any change when the factory is locked', () => {
  rename('An')
  const before = useGame.getState().state
  const raw = localStorage.getItem(key)
  const { enterZone } = useGame.getState()
  expect(enterZone).toBeTypeOf('function')
  enterZone('factory', { x: 14, z: 11 }, { x: 0, y: 0, z: 4.4 })

  expect(useGame.getState().state).toBe(before)
  expect(localStorage.getItem(key)).toBe(raw)
})

it('rehydrates a mid-factory save with its saved interior position', async () => {
  const state = initialSave()
  state.player.name = 'Mai'
  state.world = {
    ...state.world,
    sceneId: 'factory',
    positions: { village: { x: 14, y: 0, z: 11 }, factory: { x: 2, y: 0, z: -1.5 } },
    unlockedZones: ['plaza', 'school', 'factory'],
  }
  localStorage.setItem(key, JSON.stringify({ state, version: 1 }))
  await useGame.persist.rehydrate()

  expect(useGame.getState().state.world.sceneId).toBe('factory')
  expect(useGame.getState().state.world.positions.factory).toEqual({ x: 2, y: 0, z: -1.5 })
})

it('hydrates a stored save under state without overwriting store actions', async () => {
  const state = initialSave()
  state.player.name = 'Mai'
  localStorage.setItem(key, JSON.stringify({ state, version: 1 }))
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(state)
  expect(useGame.getState()).not.toHaveProperty('player')
  expect(useGame.getState().setSave).toBeTypeOf('function')
  expect(useGame.getState().reset).toBeTypeOf('function')
})

it('hydrates a legacy v1 save exactly and does not rewrite it to add camera defaults', async () => {
  const legacy = initialSave()
  legacy.player.name = 'Cũ'
  legacy.settings = { muted: true, volume: 0.35, reducedMotion: true }
  const raw = JSON.stringify({ state: legacy, version: 1 })
  localStorage.setItem(key, raw)

  await useGame.persist.rehydrate()

  expect(useGame.getState().state).toEqual(legacy)
  expect(useGame.getState().state.settings).not.toHaveProperty('camera')
  expect(localStorage.getItem(key)).toBe(raw)
})

it.each([
  { mode: 'drag', sensitivity: 1.2 },
  { mode: 'free-look', sensitivity: 1.8 },
] as const)('persists and reloads the camera preference %j', async (camera) => {
  useGame.getState().setSave((save) => ({
    ...save,
    settings: { ...save.settings, camera },
  }))
  const raw = localStorage.getItem(key)
  expect(JSON.parse(raw ?? '{}')).toMatchObject({ state: { settings: { camera } }, version: 1 })

  useGame.getState().reset()
  localStorage.setItem(key, raw ?? '')
  await useGame.persist.rehydrate()

  expect(useGame.getState().state.settings.camera).toEqual(camera)
  expect(localStorage.getItem(key)).toBe(raw)
})

it.each([null, '{bad json', '{"state":{"version":1},"version":1}', '{"state":{},"version":2}'])(
  'rehydrates missing or unusable data (%j) to a fresh initial save',
  async (raw) => {
    rename('previous')
    const previous = useGame.getState().state
    if (raw === null) localStorage.removeItem(key)
    else localStorage.setItem(key, raw)
    await useGame.persist.rehydrate()
    expect(useGame.getState().state).toEqual(initialSave())
    expect(useGame.getState().state.world.positions).not.toBe(previous.world.positions)
  },
)

it('does not publish or persist an invariant-breaking update', () => {
  useGame.getState().setSave((state) => ({ ...state, quest: { chapter: 'school' } }))
  const before = useGame.getState().state
  const raw = localStorage.getItem(key)
  expect(() => useGame.getState().setSave(() => initialSave())).toThrow(/INV6/)
  expect(() => useGame.getState().setSave((state) => ({
    ...state, paintings: Array.from({ length: 3 }, () => ({ id: 'same', title: '', createdAt: 0 })),
  }))).toThrow(/INV8/)
  expect(useGame.getState().state).toBe(before)
  expect(localStorage.getItem(key)).toBe(raw)
})

it.each([true, false])('rejects image data before publishing or writing it (DEV=%s)', (dev) => {
  vi.stubEnv('DEV', dev)
  rename('An')
  const withImage = { id: 'art', title: '', createdAt: 1, image: 'data:image/webp;base64,AA==' }
  const metadata: PaintingMeta = withImage
  const before = useGame.getState().state
  const raw = localStorage.getItem(key)
  expect(() => useGame.getState().setSave((state) => ({
    ...state, paintings: [metadata],
  }))).toThrow(/save shape/i)
  expect(useGame.getState().state).toBe(before)
  expect(useGame.getState().state.paintings).toEqual([])
  expect(localStorage.getItem(key)).toBe(raw)
})

it('rejects a sparse metadata array that would serialize a hole as null', () => {
  const before = useGame.getState().state
  expect(() => useGame.getState().setSave((state) => ({
    ...state, paintings: new Array<PaintingMeta>(1),
  }))).toThrow(/save shape/i)
  expect(useGame.getState().state).toBe(before)
  expect(localStorage.getItem(key)).toBeNull()
})

it('rejects image data added by a prototype serializer before changing the save', () => {
  class PaintingWithSerializer implements PaintingMeta {
    id = 'art'
    title = ''
    createdAt = 1

    toJSON() {
      return { ...this, image: 'data:image/webp;base64,AA==' }
    }
  }
  rename('An')
  const before = useGame.getState().state
  const raw = localStorage.getItem(key)
  const painting: PaintingMeta = new PaintingWithSerializer()
  expect(() => useGame.getState().setSave((state) => ({
    ...state, paintings: [painting],
  }))).toThrow(/save shape/i)
  expect(useGame.getState().state).toBe(before)
  expect(localStorage.getItem(key)).toBe(raw)
  expect(() => saveStorage.setItem(key, {
    state: { ...before, paintings: [painting] }, version: 1,
  })).toThrow(/save shape/i)
  expect(localStorage.getItem(key)).toBe(raw)
})

it('publishes detached plain metadata that matches the validated envelope', async () => {
  class Painting implements PaintingMeta {
    id = 'art'
    title = 'Original'
    createdAt = 1
  }
  const painting = new Painting()
  useGame.getState().setSave((state) => ({ ...state, paintings: [painting] }))
  const published = useGame.getState().state.paintings[0]
  expect(published).toEqual({ id: 'art', title: 'Original', createdAt: 1 })
  expect(Object.getPrototypeOf(published)).toBe(Object.prototype)
  painting.title = 'Changed after commit'
  expect(published?.title).toBe('Original')
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.paintings[0]).toEqual(published)
})

it('isolates rejected or throwing updater mutations from live and persisted state', () => {
  useGame.getState().setSave((state) => ({ ...state, quest: { chapter: 'school' } }))
  const before = useGame.getState().state
  const raw = localStorage.getItem(key)
  expect(() => useGame.getState().setSave((state) => {
    state.quest.chapter = 'intro'
    return state
  })).toThrow(/INV6/)
  expect(() => useGame.getState().setSave((state) => {
    state.player.name = 'changed'
    throw new Error('updater failure')
  })).toThrow('updater failure')
  expect(useGame.getState().state).toBe(before)
  expect(before.quest.chapter).toBe('school')
  expect(before.player.name).toBe('')
  expect(localStorage.getItem(key)).toBe(raw)
})

it('publishes a changed draft once and skips notifications and writes for a no-op', () => {
  const before = useGame.getState().state
  const listener = vi.fn()
  const unsubscribe = useGame.subscribe(listener)
  try {
    useGame.getState().setSave((state) => state)
    expect(useGame.getState().state).toBe(before)
    expect(localStorage.getItem(key)).toBeNull()
    expect(listener).not.toHaveBeenCalled()
    useGame.getState().setSave((state) => {
      state.player.name = 'An'
      return state
    })
    expect(before.player.name).toBe('')
    expect(useGame.getState().state.player.name).toBe('An')
    expect(listener).toHaveBeenCalledTimes(1)
  } finally {
    unsubscribe()
  }
})

it('clears the main save on reset and leaves unrelated keys intact', async () => {
  rename('An')
  localStorage.setItem('unrelated', 'keep')
  try {
    useGame.getState().reset()
    expect(useGame.getState().state).toEqual(initialSave())
    expect(localStorage.getItem(key)).toBeNull()
    await useGame.persist.rehydrate()
    expect(localStorage.getItem(key)).toBeNull()
    expect(localStorage.getItem('unrelated')).toBe('keep')
  } finally {
    localStorage.removeItem('unrelated')
  }
})

it('clears painting images on reset while removing the save and keeping unrelated keys', async () => {
  rename('An')
  localStorage.setItem(paintingsKey, 'image-bytes')
  localStorage.setItem('unrelated', 'keep')
  try {
    useGame.getState().reset()
    expect(useGame.getState().state).toEqual(initialSave())
    expect(localStorage.getItem(key)).toBeNull()
    expect(localStorage.getItem(paintingsKey)).toBeNull()
    await useGame.persist.rehydrate()
    expect(localStorage.getItem(key)).toBeNull()
    expect(localStorage.getItem(paintingsKey)).toBeNull()
    expect(localStorage.getItem('unrelated')).toBe('keep')
  } finally {
    localStorage.removeItem('unrelated')
  }
})

it('hydrates from memory after a quota failure even when an older browser save still exists', async () => {
  rename('older')
  const original = localStorage.getItem(key)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  expect(() => rename('newer')).not.toThrow()
  expect(localStorage.getItem(key)).toBe(original)
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.player.name).toBe('newer')
  useGame.getState().reset()
  expect(localStorage.getItem(key)).toBeNull()
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(initialSave())
})

it('flushes the pending write on access after storage recovers', async () => {
  rename('older')
  const original = localStorage.getItem(key)
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  rename('newer')
  await useGame.persist.rehydrate()
  expect(localStorage.getItem(key)).toBe(original)
  write.mockRestore()
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.player.name).toBe('newer')
  expect(JSON.parse(localStorage.getItem(key) ?? '{}').state.player.name).toBe('newer')
  localStorage.removeItem(key)
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(initialSave())
})

it('works in memory if the localStorage getter is unavailable', async () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  rename('offline')
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.player.name).toBe('offline')
  expect(() => useGame.getState().reset()).not.toThrow()
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(initialSave())
})

it('retains the last successful save if storage becomes unreadable', async () => {
  rename('last saved')
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.player.name).toBe('last saved')
})

it('does not rehydrate a stale browser save after storage refuses to remove it', async () => {
  rename('stale')
  const raw = localStorage.getItem(key)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  useGame.getState().reset()
  expect(localStorage.getItem(key)).toBe(raw)
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(initialSave())
})

it('flushes the pending deletion on access after storage recovers', async () => {
  rename('stale')
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  useGame.getState().reset()
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(initialSave())
  expect(localStorage.getItem(key)).not.toBeNull()
  write.mockRestore()
  remove.mockRestore()
  await useGame.persist.rehydrate()
  expect(localStorage.getItem(key)).toBeNull()
  expect(useGame.getState().state).toEqual(initialSave())
  const replacement = initialSave()
  replacement.player.name = 'replacement'
  localStorage.setItem(key, JSON.stringify({ state: replacement, version: 1 }))
  await useGame.persist.rehydrate()
  expect(useGame.getState().state).toEqual(replacement)
})

it('does not resurrect a pending save after an external deletion', async () => {
  rename('browser baseline')
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  rename('pending')
  localStorage.removeItem(key)
  write.mockRestore()
  await useGame.persist.rehydrate()
  expect(localStorage.getItem(key)).toBeNull()
  expect(useGame.getState().state).toEqual(initialSave())
})

it('does not flush a pending deletion over a separately updated save', async () => {
  rename('browser baseline')
  const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  useGame.getState().reset()
  const replacement = initialSave()
  replacement.player.name = 'external update'
  const raw = JSON.stringify({ state: replacement, version: 1 })
  localStorage.setItem(key, raw)
  remove.mockRestore()
  await useGame.persist.rehydrate()
  expect(localStorage.getItem(key)).toBe(raw)
  expect(useGame.getState().state).toEqual(replacement)
})

it('keeps a pending value in memory while the browser baseline cannot be read', async () => {
  rename('browser baseline')
  const raw = localStorage.getItem(key)
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  rename('pending')
  write.mockRestore()
  const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  await useGame.persist.rehydrate()
  expect(useGame.getState().state.player.name).toBe('pending')
  read.mockRestore()
  expect(localStorage.getItem(key)).toBe(raw)
  await useGame.persist.rehydrate()
  expect(JSON.parse(localStorage.getItem(key) ?? '{}').state.player.name).toBe('pending')
})

function advancedSave(preset: 0 | 1 | 2) {
  useGame.getState().setSave((save) => {
    save.player = { name: 'Bé An', preset }
    save.settings = { muted: true, volume: 0.35, reducedMotion: true }
    save.quest.chapter = 'gallery'
    save.world.sceneId = 'factory'
    save.world.unlockedZones.push('garden', 'factory', 'studio', 'gallery')
    save.world.positions.village = { x: 9, y: 0, z: -4 }
    save.world.positions.factory = { x: 2, y: 0, z: 7 }
    save.inventory.seeds = 1
    save.progress.lessonsDone.push('name.carrot')
    save.rewards.awarded.push('item.seeds', 'lesson.name.carrot')
    save.rewards.stars = 2
    save.paintings = [{ id: 'art', title: 'Tranh của em', createdAt: 1 }]
    save.flags.certificateSeen = true
    save.flags.creditsSeen = true
    return save
  })
}

function restartedFrom(preset: 0 | 1 | 2): SaveState {
  return {
    ...initialSave(),
    player: { name: 'Bé An', preset },
    settings: { muted: true, volume: 0.35, reducedMotion: true },
  }
}

it('builds a fresh adventure snapshot that copies the whole profile and settings objects', () => {
  const previous = initialSave()
  previous.player = { name: 'Bé An', preset: 2 }
  const settings = {
    muted: true, volume: 0.4, reducedMotion: true,
    camera: { mode: 'free-look', sensitivity: 1.4 },
  } as unknown as SaveState['settings']
  previous.settings = settings

  const next = restartSave(previous)
  expect(next).toEqual({ ...initialSave(), player: { name: 'Bé An', preset: 2 }, settings })
  expect(next.player).not.toBe(previous.player)
  expect(next.settings).not.toBe(settings)
})

it.each([0, 1, 2] as const)('restarts an advanced adventure with preset %i and the exact profile', (preset) => {
  advancedSave(preset)
  localStorage.setItem(paintingsKey, 'image-bytes')
  localStorage.setItem('unrelated', 'keep')
  expect(useGame.getState().restartAdventure).toBeTypeOf('function')

  useGame.getState().restartAdventure()

  expect(useGame.getState().state).toEqual(restartedFrom(preset))
  expect(localStorage.getItem(key)).toBe(JSON.stringify({ state: restartedFrom(preset), version: 1 }))
  expect(localStorage.getItem(paintingsKey)).toBeNull()
  expect(localStorage.getItem('unrelated')).toBe('keep')
  localStorage.removeItem('unrelated')
})

it('restarts with a newly chosen profile while keeping settings and clearing paints', () => {
  advancedSave(2)
  localStorage.setItem(paintingsKey, 'image-bytes')

  useGame.getState().restartAdventure({ name: 'Lan', preset: 1 })

  const expected = { ...restartedFrom(1), player: { name: 'Lan', preset: 1 } }
  expect(useGame.getState().state).toEqual(expected)
  expect(localStorage.getItem(key)).toBe(JSON.stringify({ state: expected, version: 1 }))
  expect(localStorage.getItem(paintingsKey)).toBeNull()
})

it('replaces a completed snapshot directly instead of applying the chapter transition guard', () => {
  useGame.getState().setSave((save) => ({ ...save, quest: { chapter: 'complete' } }))

  expect(() => useGame.getState().restartAdventure()).not.toThrow()
  expect(useGame.getState().state.quest.chapter).toBe('intro')
})

it('validates the restart through persistence and leaves bytes untouched when settings are malformed', () => {
  rename('An')
  const raw = localStorage.getItem(key)
  const live = useGame.getState().state
  ;(live.settings as { volume: number }).volume = 2

  expect(() => useGame.getState().restartAdventure()).toThrow(/save shape/i)
  expect(localStorage.getItem(key)).toBe(raw)
})

it('publishes the restarted save when companion painting cleanup fails', () => {
  advancedSave(2)
  localStorage.setItem(paintingsKey, 'image-bytes')
  const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  try {
    expect(() => useGame.getState().restartAdventure()).not.toThrow()
    expect(useGame.getState().state).toEqual(restartedFrom(2))
    expect(localStorage.getItem(key)).toBe(JSON.stringify({ state: restartedFrom(2), version: 1 }))
    expect(localStorage.getItem(paintingsKey)).toBe('image-bytes')
  } finally {
    remove.mockRestore()
    localStorage.removeItem(paintingsKey)
  }
})

it('rehydrates the restarted profile without reseeding adventure progress', async () => {
  advancedSave(1)
  useGame.getState().restartAdventure()
  const raw = localStorage.getItem(key)
  expect(raw).not.toBeNull()
  localStorage.removeItem(paintingsKey)

  useGame.getState().reset()
  localStorage.setItem(key, raw ?? '')
  await useGame.persist.rehydrate()

  expect(useGame.getState().state).toEqual(restartedFrom(1))
  expect(useGame.getState().state.paintings).toEqual([])
  expect(useGame.getState().state.quest.chapter).toBe('intro')
})

it('retains camera preferences through adventure restart and reload', async () => {
  advancedSave(1)
  useGame.getState().setSave((save) => ({
    ...save,
    settings: { ...save.settings, camera: { mode: 'free-look', sensitivity: 1.6 } },
  }))

  useGame.getState().restartAdventure()

  const expected = {
    ...restartedFrom(1),
    settings: {
      muted: true, volume: 0.35, reducedMotion: true,
      camera: { mode: 'free-look', sensitivity: 1.6 },
    },
  }
  expect(useGame.getState().state).toEqual(expected)
  const raw = localStorage.getItem(key)
  expect(JSON.parse(raw ?? '{}')).toMatchObject({
    state: { settings: { camera: { mode: 'free-look', sensitivity: 1.6 } } }, version: 1,
  })

  useGame.getState().reset()
  localStorage.setItem(key, raw ?? '')
  await useGame.persist.rehydrate()

  expect(useGame.getState().state).toEqual(expected)
  expect(localStorage.getItem(key)).toBe(raw)
})

it('keeps full reset independent from adventure restart', () => {
  advancedSave(0)
  useGame.getState().restartAdventure()
  expect(useGame.getState().state.player.name).toBe('Bé An')

  useGame.getState().reset()

  expect(useGame.getState().state).toEqual(initialSave())
  expect(localStorage.getItem(key)).toBeNull()
})

it.each([null, 'existing'])('recovers a previously unreadable key with browser value %j', (browserName) => {
  const unopenedKey = `previously-unreadable-${browserName}`
  const pending = initialSave()
  pending.player.name = 'pending'
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  try {
    saveStorage.setItem(unopenedKey, { state: pending, version: 1 })
    write.mockRestore()
    if (browserName !== null) {
      const existing = initialSave()
      existing.player.name = browserName
      localStorage.setItem(unopenedKey, JSON.stringify({ state: existing, version: 1 }))
    }
    expect(saveStorage.getItem(unopenedKey)).toMatchObject({
      state: { player: { name: browserName ?? 'pending' } }, version: 1,
    })
    expect(JSON.parse(localStorage.getItem(unopenedKey) ?? '{}').state.player.name).toBe(browserName ?? 'pending')
  } finally {
    saveStorage.removeItem(unopenedKey)
  }
})
