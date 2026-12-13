import { advance } from '../../src/game/advance'
import { initialSave } from '../../src/game/initial'
import { FACTORY_STEP_ORDER } from '../../src/game/invariants'
import type { SaveState } from '../../src/game/types'

const LESSON_ORDER = ['name.carrot', 'color.match', 'shape.carrot'] as const

/** Ground position every practice test restores to on exit. */
export const RETURN_POSE = {
  sceneId: 'village' as const,
  position: { x: 3, y: 0, z: 4 },
}

/**
 * Valid snapshot immediately after the school, standing at the village spawn.
 * Replays the real prefixed sequence from `initialSave()` so the seed, stars,
 * lessons, and grants come from `advance` rather than a hand-authored ledger.
 */
export function gardenReadySave(): SaveState {
  let state: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  state = advance(state, { type: 'TUTORIAL_DONE' })
  for (const lessonId of LESSON_ORDER) {
    state = advance(state, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  }
  return state
}

/**
 * Real replay to the factory door: tutorial, three lessons, plant, three
 * waterings, harvest. It is the only valid state holding the carrot.
 */
export function factoryReadySave(): SaveState {
  let state: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  state = advance(state, { type: 'TUTORIAL_DONE' })
  for (const lessonId of LESSON_ORDER) {
    state = advance(state, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  }
  state = advance(state, { type: 'PLANTED' })
  for (let watering = 0; watering < 3; watering += 1) state = advance(state, { type: 'WATERED' })
  return advance(state, { type: 'HARVESTED' })
}

/**
 * Real replay through all eight factory steps. It ends in the studio chapter
 * with the crayon box, the maker badge, and the studio unlocked.
 */
export function packedFactorySave(): SaveState {
  return FACTORY_STEP_ORDER.reduce<SaveState>(
    (state, step) => advance(state, { type: 'FACTORY_STEP', step }),
    factoryReadySave(),
  )
}

/**
 * Real event replay to the studio door: the factory is packed, so the save
 * holds the crayon box, the maker badge, 13 stars, and the studio chapter and
 * unlock. It is the same replay source as `packedFactorySave()`; the studio
 * spec names the stop point instead of hand-authoring a ledger.
 */
export function studioReadySave(): SaveState {
  return packedFactorySave()
}

/**
 * Synthetic completed snapshot for Stage 3 practice tests.
 *
 * This is invariant-valid by construction. T29 replaces the body with the
 * real event replay through studio (16 stars, 4 badges); T30 finalises it with
 * `PAINTING_HUNG` (18 stars, 5 badges, `certificateAt`) so the fixture becomes
 * fully event-built.
 */
export function completedSave(): SaveState {
  return {
    version: 1,
    player: { name: 'Bin', preset: 0 },
    world: {
      sceneId: 'village',
      positions: {
        village: { x: 0, y: 0, z: 0 },
        factory: { x: 0, y: 0, z: 4.4 },
      },
      unlockedZones: ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery'],
    },
    quest: { chapter: 'complete' },
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 },
    progress: {
      lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
      factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack'],
    },
    rewards: {
      stars: 18,
      greenPoints: 3,
      badges: ['scholar', 'gardener', 'maker', 'artist', 'master'],
      awarded: [
        'lesson.name.carrot',
        'lesson.color.match',
        'lesson.shape.carrot',
        'item.seeds',
        'badge.scholar',
        'gp.water.1',
        'gp.water.2',
        'gp.water.3',
        'item.carrot',
        'badge.gardener',
        'item.crayonbox',
        'badge.maker',
        'badge.artist',
        'badge.master',
        'cert.maker',
      ],
    },
    paintings: [
      { id: 'painting-1', title: 'Bức tranh một', createdAt: 1 },
      { id: 'painting-2', title: 'Bức tranh hai', createdAt: 2 },
    ],
    settings: { muted: false, volume: 1, reducedMotion: false },
    flags: { certificateSeen: false, creditsSeen: false, certificateAt: 1 },
  }
}
