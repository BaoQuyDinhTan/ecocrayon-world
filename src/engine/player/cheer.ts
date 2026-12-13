/**
 * The smallest reward view the avatar needs. Both the durable save and the
 * practice clone satisfy it; the helper compares content, never object
 * identity, so cloned or manually rebuilt snapshots behave the same.
 */
export interface RewardSnapshot {
  stars: number
  badges: readonly string[]
}

/**
 * Whether the active save gained a star or a badge between two snapshots.
 * Only gains celebrate: unchanged, decreased, reordered, or snapshot-less
 * states stay quiet, including the first mounted frame and a reset. A star
 * decrease is quiet even if a malformed snapshot also adds a badge.
 */
export function cheerSignal(
  previous: RewardSnapshot | null | undefined,
  next: RewardSnapshot,
): boolean {
  if (previous === null || previous === undefined) return false
  if (next.stars > previous.stars) return true
  if (next.stars < previous.stars) return false
  if (next.badges.length < previous.badges.length) return false
  const held = new Set(previous.badges)
  return next.badges.some((badge) => !held.has(badge))
}
