import { expect, it } from 'vitest'
import { cheerSignal } from '../../../src/engine/player/cheer'

it('covers star, badge, and combined gains', () => {
  const base = { stars: 4, badges: ['scholar'] as const }
  expect(cheerSignal(base, { stars: 5, badges: ['scholar'] })).toBe(true)
  expect(cheerSignal(base, { stars: 4, badges: ['scholar', 'gardener'] })).toBe(true)
  expect(cheerSignal(base, { stars: 7, badges: ['scholar', 'gardener'] })).toBe(true)
})

it('ignores unchanged or decreased rewards', () => {
  const base = { stars: 4, badges: ['scholar', 'gardener'] as const }
  expect(cheerSignal(base, { stars: 4, badges: ['scholar', 'gardener'] })).toBe(false)
  expect(cheerSignal(base, { stars: 3, badges: ['scholar'] })).toBe(false)
  expect(cheerSignal({ stars: 4, badges: [] }, { stars: 4, badges: [] })).toBe(false)
})

it('never cheers without a previous snapshot', () => {
  const next = { stars: 9, badges: ['scholar', 'artist'] as const }
  expect(cheerSignal(null, next)).toBe(false)
  expect(cheerSignal(undefined, next)).toBe(false)
})

it('compares content, not object identity, across cloned snapshots', () => {
  const base = { stars: 4, badges: ['scholar'] as const }
  const clone = structuredClone(base)
  expect(cheerSignal(base, clone)).toBe(false)
  expect(cheerSignal(structuredClone(base), { stars: 4, badges: ['scholar', 'artist'] })).toBe(true)
  // Reordering existing badges is not a gain.
  expect(cheerSignal({ stars: 4, badges: ['scholar', 'artist'] }, { stars: 4, badges: ['artist', 'scholar'] })).toBe(false)
  // A malformed star decrease is quiet even if it also adds a badge.
  expect(cheerSignal({ stars: 4, badges: ['scholar'] }, { stars: 3, badges: ['scholar', 'artist'] })).toBe(false)
})

it('cheers for a first badge on an empty history and tolerates read-only arrays', () => {
  const previous = { stars: 0, badges: Object.freeze([] as string[]) }
  expect(cheerSignal(previous, { stars: 0, badges: Object.freeze(['ecohero']) })).toBe(true)
  expect(cheerSignal({ stars: 0, badges: [] }, { stars: 2, badges: [] })).toBe(true)
})
