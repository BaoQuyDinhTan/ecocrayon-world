import { expect, it } from 'vitest'
import { advance } from '../../../src/game/advance'
import {
  MVP_BADGES,
  applyHang,
  badgeProgress,
  markCertificateSeen,
} from '../../../src/game/gallery'
import { assertDurableInvariants, assertInvariants } from '../../../src/game/invariants'
import type { SaveState } from '../../../src/game/types'
import {
  COMPLETED_AT,
  COMPLETED_TITLE,
  completedSave,
  galleryReadySave,
} from '../../fixtures/saves'

const AT = 1_700_000_000_000
const TITLE = 'Tác phẩm của em'

function galleryBase(): SaveState {
  return galleryReadySave()
}

// --- Guards ---

it('rejects a missing painting, a non-finite date, and a chapter before the gallery', () => {
  const base = galleryBase()
  const noPainting: SaveState = { ...base, paintings: [] }
  expect(applyHang(noPainting, TITLE, AT)).toBe(noPainting)

  const beforeGallery: SaveState = { ...base, quest: { chapter: 'studio' } }
  expect(applyHang(beforeGallery, TITLE, AT)).toBe(beforeGallery)

  for (const at of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    expect(applyHang(base, TITLE, at)).toBe(base)
  }
})

it('rejects non-strings, blank titles, and titles longer than 24 characters', () => {
  const base = galleryBase()
  for (const title of ['', '   ', 'a'.repeat(25), null, 42]) {
    expect(applyHang(base, title as unknown as string, AT)).toBe(base)
  }
})

// --- Title rules ---

it('trims the title, accepts 1–24 characters, and writes only the newest painting', () => {
  const base = galleryBase()
  const oldest = base.paintings[0]
  const newestBefore = base.paintings.at(-1)
  if (!oldest || !newestBefore) throw new Error('Expected two fixture paintings')

  const hung = applyHang(base, `  ${TITLE}  `, AT)
  expect(hung).not.toBe(base)
  expect(hung.paintings.at(-1)?.title).toBe(TITLE)
  expect(hung.paintings[0]).toEqual(oldest)
  expect(base.paintings.at(-1)).toEqual(newestBefore)

  expect(applyHang(base, 'x'.repeat(24), AT).paintings.at(-1)?.title).toBe('x'.repeat(24))
  expect(applyHang(base, 'x', AT).paintings.at(-1)?.title).toBe('x')
})

// --- Full plan case ---

it('awards master and cert.maker exactly once, stamps the date, and completes the chapter', () => {
  const base = galleryBase()
  const hung = advance(base, { type: 'PAINTING_HUNG', title: TITLE, at: AT })

  expect(hung).not.toBe(base)
  expect(hung.rewards.badges).toContain('master')
  expect(hung.rewards.badges.filter((badge) => badge === 'master')).toHaveLength(1)
  expect(hung.rewards.awarded.filter((id) => id === 'badge.master')).toHaveLength(1)
  expect(hung.rewards.awarded.filter((id) => id === 'cert.maker')).toHaveLength(1)
  expect(hung.rewards.awarded.slice(-2)).toEqual(['badge.master', 'cert.maker'])
  expect(hung.rewards.stars).toBe(base.rewards.stars + 2)
  expect(hung.flags.certificateAt).toBe(AT)
  expect(hung.flags.certificateSeen).toBe(false)
  expect(hung.quest.chapter).toBe('complete')
  expect(hung.paintings.at(-1)?.title).toBe(TITLE)
  expect(hung.world.unlockedZones).toEqual(base.world.unlockedZones)
  expect(() => assertInvariants(hung)).not.toThrow()

  const replay = advance(hung, { type: 'PAINTING_HUNG', title: 'Lần hai', at: AT + 1 })
  expect(replay).toBe(hung)
  expect(replay.flags.certificateAt).toBe(AT)
  expect(replay.paintings.at(-1)?.title).toBe(TITLE)
  expect(replay.rewards.awarded).toEqual(hung.rewards.awarded)
})

// --- Routing ---

it('delegates from the gallery chapter through advance and stays inert outside it', () => {
  const base = galleryBase()

  expect(advance(base, { type: 'PAINTING_HUNG', title: TITLE, at: AT }))
    .toEqual(applyHang(base, TITLE, AT))

  for (const chapter of ['intro', 'school', 'garden', 'factory', 'studio'] as const) {
    const earlier: SaveState = { ...base, quest: { chapter } }
    expect(advance(earlier, { type: 'PAINTING_HUNG', title: TITLE, at: AT }), chapter).toBe(earlier)
  }

  expect(advance(base, { type: 'PAINTING_HUNG', title: '', at: AT })).toBe(base)
})

// --- Certificate view ---

it('marks the certificate seen once, only when a certificate exists', () => {
  const ready = galleryBase()
  expect(ready.flags.certificateAt).toBeNull()
  expect(markCertificateSeen(ready)).toBe(ready)

  const hung = applyHang(ready, TITLE, AT)
  const seen = markCertificateSeen(hung)
  expect(seen).not.toBe(hung)
  expect(seen.flags).toEqual({ ...hung.flags, certificateSeen: true })
  expect(seen.paintings).toEqual(hung.paintings)
  expect(seen.rewards).toEqual(hung.rewards)
  expect(seen.quest).toEqual(hung.quest)
  expect(markCertificateSeen(seen)).toBe(seen)
})

// --- Badge progress ---

it('reports the five MVP badges in canonical order and excludes ecohero', () => {
  expect(MVP_BADGES).toEqual(['scholar', 'gardener', 'maker', 'artist', 'master'])

  const ready = galleryBase()
  const before = structuredClone(ready)
  expect(badgeProgress(ready)).toEqual([
    { id: 'scholar', earned: true },
    { id: 'gardener', earned: true },
    { id: 'maker', earned: true },
    { id: 'artist', earned: true },
    { id: 'master', earned: false },
  ])
  expect(badgeProgress(ready).map(({ id }) => id)).not.toContain('ecohero')
  expect(ready).toEqual(before)

  expect(badgeProgress(completedSave())).toEqual([
    { id: 'scholar', earned: true },
    { id: 'gardener', earned: true },
    { id: 'maker', earned: true },
    { id: 'artist', earned: true },
    { id: 'master', earned: true },
  ])
})

// --- Event-built completed fixture ---

it('builds the completed fixture with 18 stars, five badges, and a dated certificate', () => {
  const save = completedSave()

  expect(save.quest.chapter).toBe('complete')
  expect(save.rewards.stars).toBe(18)
  expect(save.rewards.badges).toEqual(['scholar', 'gardener', 'maker', 'artist', 'master'])
  expect(save.rewards.awarded.slice(-2)).toEqual(['badge.master', 'cert.maker'])
  expect(save.rewards.awarded.filter((id) => id === 'badge.master' || id === 'cert.maker'))
    .toHaveLength(2)
  expect(save.flags).toEqual({
    certificateSeen: false,
    creditsSeen: false,
    certificateAt: COMPLETED_AT,
  })
  expect(save.paintings.at(-1)?.title).toBe(COMPLETED_TITLE)
  expect(save.paintings[0]?.title).toBe('Tranh một')
  expect(() => assertDurableInvariants(save)).not.toThrow()
})
