import type { SaveState } from '../../src/game/types'

/** Ground position every practice test restores to on exit. */
export const RETURN_POSE = {
  sceneId: 'village' as const,
  position: { x: 3, y: 0, z: 4 },
}

/**
 * Valid snapshot immediately after the school, standing at the village spawn.
 * The seed is held and the bed is empty, so the garden flow can start at planting.
 */
export function gardenReadySave(): SaveState {
  return {
    version: 1,
    player: { name: 'Bin', preset: 0 },
    world: {
      sceneId: 'village',
      positions: {
        village: { x: 0, y: 0, z: 0 },
        factory: { x: 0, y: 0, z: 4.4 },
      },
      unlockedZones: ['plaza', 'school', 'garden'],
    },
    quest: { chapter: 'garden' },
    inventory: { seeds: 1, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
    progress: {
      lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
      factoryStepsDone: [],
    },
    rewards: {
      stars: 6,
      greenPoints: 0,
      badges: ['scholar'],
      awarded: [
        'lesson.name.carrot',
        'lesson.color.match',
        'lesson.shape.carrot',
        'item.seeds',
        'badge.scholar',
      ],
    },
    paintings: [],
    settings: { muted: false, volume: 1, reducedMotion: false },
    flags: { certificateSeen: false, creditsSeen: false, certificateAt: null },
  }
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
