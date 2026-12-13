import { CHAPTER_ORDER } from './invariants'
import { awardAll } from './rewards'
import type { BadgeId, SaveState } from './types'

/** The five MVP badges, in canonical display order. */
export const MVP_BADGES: readonly BadgeId[] = Object.freeze([
  'scholar',
  'gardener',
  'maker',
  'artist',
  'master',
])

const MIN_TITLE_LENGTH = 1
const MAX_TITLE_LENGTH = 24

/**
 * The achievement grid source: every MVP badge once, in canonical order, with
 * `earned` read from the reward ledger. The deferred ecohero badge is excluded.
 */
export function badgeProgress(state: SaveState): { id: BadgeId; earned: boolean }[] {
  return MVP_BADGES.map((id) => ({ id, earned: state.rewards.badges.includes(id) }))
}

/**
 * Hang the newest painting and finish the chapter. The rule needs painting
 * metadata, a finite injected timestamp, a trimmed 1–24 character title, and at
 * least the gallery chapter. Holding master is the idempotency guard: a second
 * hang changes neither the title, the date, nor the ledger.
 */
export function applyHang(state: SaveState, title: string, at: number): SaveState {
  const newestIndex = state.paintings.length - 1
  if (newestIndex < 0) return state
  if (!Number.isFinite(at)) return state
  if (typeof title !== 'string') return state

  const trimmed = title.trim()
  if (trimmed.length < MIN_TITLE_LENGTH || trimmed.length > MAX_TITLE_LENGTH) return state
  if (CHAPTER_ORDER.indexOf(state.quest.chapter) < CHAPTER_ORDER.indexOf('gallery')) return state
  if (state.rewards.badges.includes('master')) return state

  const awarded = awardAll(state, ['badge.master', 'cert.maker'])
  const paintings = awarded.paintings.map((painting, index) =>
    index === newestIndex ? { ...painting, title: trimmed } : painting,
  )
  return {
    ...awarded,
    paintings,
    quest: { ...awarded.quest, chapter: 'complete' },
    flags: { ...awarded.flags, certificateAt: at },
  }
}

/**
 * First view of the certificate marks it seen. Without a certificate timestamp,
 * or after the first view, the same state reference is returned.
 */
export function markCertificateSeen(state: SaveState): SaveState {
  if (state.flags.certificateAt === null || state.flags.certificateSeen) return state
  return { ...state, flags: { ...state.flags, certificateSeen: true } }
}
