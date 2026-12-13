import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import { initialSave } from '../../../src/game/initial'
import { assertDurableInvariants } from '../../../src/game/invariants'
import { applyPainting } from '../../../src/game/paintings'
import type { Chapter, PaintingMeta, SaveState } from '../../../src/game/types'

function withStudio(save: SaveState): SaveState {
  const unlockedZones: SaveState['world']['unlockedZones'] = save.world.unlockedZones.includes('studio')
    ? save.world.unlockedZones
    : [...save.world.unlockedZones, 'studio']
  return {
    ...save,
    world: { ...save.world, unlockedZones },
    quest: { chapter: 'studio' },
    inventory: { ...save.inventory, crayonBoxes: 1 },
    rewards: { ...save.rewards, awarded: [...save.rewards.awarded, 'item.crayonbox'] },
  }
}

function meta(id: string): PaintingMeta {
  return { id, title: id, createdAt: 1 }
}

it('applies metadata without mutating the input and is idempotent by painting id', () => {
  const start = withStudio(initialSave())
  const before = structuredClone(start)

  const once = applyPainting(start, meta('p1'))
  const replay = applyPainting(once, meta('p1'))

  expect(start).toEqual(before)
  expect(once.paintings).toEqual([meta('p1')])
  expect(replay).toBe(once)
  expect(once.rewards).toEqual(start.rewards)
  expect(once.inventory).toEqual(start.inventory)
  expect(once.quest).toEqual(start.quest)
  expect(once.world).toEqual(start.world)
})

it('keeps metadata for at most two paintings and replaces the oldest', () => {
  let state = initialSave()
  for (let index = 0; index < 3; index += 1) state = applyPainting(state, meta(`p${index}`))

  expect(state.paintings.map((painting) => painting.id)).toEqual(['p1', 'p2'])
})

it('rejects painting saves before the studio chapter', () => {
  const chapters: Chapter[] = ['intro', 'school', 'garden', 'factory']
  for (const chapter of chapters) {
    const state: SaveState = { ...initialSave(), quest: { chapter } }
    expect(advance(state, { type: 'PAINTING_SAVED', meta: meta('p1') }), chapter).toBe(state)
  }
})

it('awards the artist badge once, unlocks the gallery and advances the chapter', () => {
  const start = withStudio(initialSave())
  const first = advance(start, { type: 'PAINTING_SAVED', meta: meta('p1') })
  const replay = advance(first, { type: 'PAINTING_SAVED', meta: meta('p1') })
  const second = advance(replay, { type: 'PAINTING_SAVED', meta: meta('p2') })

  expect(first.quest.chapter).toBe('gallery')
  expect(first.world.unlockedZones).toContain('gallery')
  expect(first.paintings).toEqual([meta('p1')])
  expect(first.rewards.badges.filter((badge) => badge === 'artist')).toEqual(['artist'])
  expect(first.rewards.stars).toBe(start.rewards.stars + 3)
  expect(() => assertDurableInvariants(first)).not.toThrow()

  expect(replay).toBe(first)
  expect(second.rewards.badges.filter((badge) => badge === 'artist')).toEqual(['artist'])
  expect(second.rewards.stars).toBe(first.rewards.stars)
  expect(second.paintings).toEqual([meta('p1'), meta('p2')])
})

it('applies new metadata at gallery or complete without regressing the chapter', () => {
  const first = advance(withStudio(initialSave()), { type: 'PAINTING_SAVED', meta: meta('base') })

  for (const chapter of ['gallery', 'complete'] as const) {
    const state: SaveState = { ...first, quest: { chapter } }
    const next = advance(state, { type: 'PAINTING_SAVED', meta: meta('later') })

    expect(next.quest.chapter).toBe(chapter)
    expect(next.paintings.map((painting) => painting.id)).toEqual(['base', 'later'])
    expect(next.world.unlockedZones).toEqual(state.world.unlockedZones)
  }
})
