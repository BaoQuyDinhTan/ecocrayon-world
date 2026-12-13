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

const COMPLETED_PAINTINGS = [
  { id: 'painting-1', title: 'Tranh một', createdAt: 1 },
  { id: 'painting-2', title: 'Tranh hai', createdAt: 2 },
] as const

/**
 * Real event replay to the gallery door: the full school, garden, and factory
 * journey, then two distinct painting saves. The first save grants the artist
 * badge and unlocks the gallery; the second stays in the gallery chapter and
 * exercises the two-painting cap. T30 finalises it with `PAINTING_HUNG`
 * (master, certificate, `complete`) so the fixture becomes fully event-built.
 */
export function completedSave(): SaveState {
  return COMPLETED_PAINTINGS.reduce<SaveState>(
    (state, meta) => advance(state, { type: 'PAINTING_SAVED', meta }),
    packedFactorySave(),
  )
}
