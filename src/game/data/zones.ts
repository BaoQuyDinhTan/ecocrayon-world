import type { ZoneId } from '../types'
import type { CopyKey } from './copy.vi'

/** How the player commits to entering a zone. */
export type ZoneEntry = 'panel' | 'scene' | 'walk'

/** Zones that open a DOM panel rather than a scene or a walk-in. */
export type PanelZoneId = Extract<ZoneId, 'school' | 'studio' | 'gallery'>

export interface ZoneData {
  /** Entry verb. */
  entry: ZoneEntry
  /** Proximity-pill copy key, shown while the zone is unlocked. */
  promptKey: CopyKey
  /** Closed-gate sign copy key, shown while the zone is locked. */
  lockedKey: CopyKey
  /** Destination scene for `entry: 'scene'` zones. */
  scene?: 'factory'
}

/**
 * Content for the six zones: entry kind and the copy keys the HUD prompt reads.
 * Physical trigger coordinates intentionally live in `engine/village/
 * ZoneTrigger.tsx`, so `game/` never imports the engine layout.
 */
export const ZONES: Record<ZoneId, ZoneData> = {
  plaza: { entry: 'walk', promptKey: 'prompt.plaza', lockedKey: 'prompt.locked' },
  school: { entry: 'panel', promptKey: 'prompt.school', lockedKey: 'prompt.locked' },
  garden: { entry: 'walk', promptKey: 'prompt.garden', lockedKey: 'prompt.locked.garden' },
  factory: { entry: 'scene', promptKey: 'prompt.factory', lockedKey: 'prompt.locked', scene: 'factory' },
  studio: { entry: 'panel', promptKey: 'prompt.studio', lockedKey: 'prompt.locked' },
  gallery: { entry: 'panel', promptKey: 'prompt.gallery', lockedKey: 'prompt.locked' },
}

const ZONE_IDS = ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery'] as const

/** Runtime guard for data that crossed a session/store boundary. */
export function isZoneId(value: unknown): value is ZoneId {
  return typeof value === 'string' && (ZONE_IDS as readonly string[]).includes(value)
}

/** Entry verb for a zone; unknown runtime values safely behave as walk-in. */
export function entryFor(zone: ZoneId): ZoneEntry {
  return isZoneId(zone) ? ZONES[zone].entry : 'walk'
}

/** True for the three zones whose entry opens a panel. */
export function isPanelZone(zone: ZoneId): zone is PanelZoneId {
  return zone === 'school' || zone === 'studio' || zone === 'gallery'
}
