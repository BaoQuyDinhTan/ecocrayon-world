// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { useGame } from '../../../src/game/store'
import type { PaintingMeta } from '../../../src/game/types'

const key = 'ecocrayon-save'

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
