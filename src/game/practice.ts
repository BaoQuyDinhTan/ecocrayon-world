import { advance } from './advance'
import { FACTORY_SPAWN } from './factory'
import { COPY } from './data/copy.vi'
import { CHAPTER_ORDER } from './invariants'
import type { Chapter, GameEvent, SaveState, ZoneId } from './types'

/** The plaza is a meeting point, never a replayable lesson zone. */
type PracticeZone = Exclude<ZoneId, 'plaza'>

const NATURAL_CHAPTER: Record<PracticeZone, Chapter> = {
  school: 'school',
  garden: 'garden',
  factory: 'factory',
  studio: 'studio',
  gallery: 'gallery',
}

/** The chapter reached when the zone's own flow is complete. */
const COMPLETION_CHAPTER: Record<PracticeZone, Chapter> = {
  school: 'garden',
  garden: 'factory',
  factory: 'studio',
  studio: 'gallery',
  gallery: 'complete',
}

/** Structural session fields used by the pure practice helpers. */
export interface PracticeSessionState {
  mode: 'quest' | 'practice'
  practice: SaveState | null
}

function isPracticeZone(zone: ZoneId): zone is PracticeZone {
  return zone !== 'plaza'
}

/**
 * Deep-clones the durable save and resets the entered zone's local progress.
 * The garden branch also clears a non-empty factory prefix: a replayed harvest
 * sets the carrot, and INV4 forbids holding one while factory steps are done,
 * even inside the ephemeral clone. Rewards, badges, stars, chapter, unlocks,
 * and all other inventory are copied unchanged, and the durable argument is
 * never mutated.
 */
export function createPractice(durable: SaveState, zone: ZoneId): SaveState {
  const clone = structuredClone(durable)
  if (!isPracticeZone(zone)) return clone

  switch (zone) {
    case 'school':
      clone.progress.lessonsDone = []
      return clone
    case 'garden':
      clone.inventory = { ...clone.inventory, planted: false, waterings: 0, seeds: 1 }
      // A replayed harvest sets the carrot to 1, which INV4 rejects while a
      // completed factory prefix remains in the clone. The prefix is durable
      // progress, not garden state, so the garden clone must drop it.
      if (clone.progress.factoryStepsDone.length > 0) {
        clone.progress = { ...clone.progress, factoryStepsDone: [] }
      }
      return clone
    case 'factory':
      clone.progress.factoryStepsDone = []
      clone.inventory = { ...clone.inventory, carrots: 1 }
      // Practice renders the factory room while the durable save stays in the
      // village, so the clone carries its own scene and spawn.
      clone.world = {
        ...clone.world,
        sceneId: 'factory',
        positions: { ...clone.world.positions, factory: { x: FACTORY_SPAWN.x, y: 0, z: FACTORY_SPAWN.z } },
      }
      return clone
    case 'studio':
    case 'gallery':
      return clone
  }
}

/** The save a component should read: the practice clone when present. */
export function activeSave(
  session: Pick<PracticeSessionState, 'practice'>,
  durable: SaveState,
): SaveState {
  return session.practice ?? durable
}

/** HUD label shown while practice mode is active; empty in normal play. */
export function practiceHeader(session: Pick<PracticeSessionState, 'mode'>): string {
  return session.mode === 'practice' ? COPY['practice.header'] : ''
}

/**
 * Practice is offered only after the zone's own chapter has been passed.
 * This reads quest progress, never the live scene.
 */
export function isCompletedZone(save: SaveState, zone: ZoneId): boolean {
  if (!isPracticeZone(zone)) return false
  const milestone = CHAPTER_ORDER.indexOf(COMPLETION_CHAPTER[zone])
  const current = CHAPTER_ORDER.indexOf(save.quest.chapter)
  return current >= milestone
}

/**
 * Replays an event inside a practice clone. The clone is staged at the zone's
 * natural chapter so completed chapters can re-run their local flow, then the
 * input `quest` and `world.unlockedZones` are restored exactly. `award` still
 * blocks duplicate stars, badges, and items.
 */
export function advancePractice(state: SaveState, event: GameEvent, zone: ZoneId): SaveState {
  const chapter = isPracticeZone(zone) ? NATURAL_CHAPTER[zone] : 'intro'
  const staged: SaveState = { ...state, quest: { chapter } }
  const advanced = advance(staged, event)
  if (advanced === staged) return state
  return {
    ...advanced,
    quest: state.quest,
    world: { ...advanced.world, unlockedZones: state.world.unlockedZones },
  }
}
