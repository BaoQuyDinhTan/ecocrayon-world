import type { SaveState } from './types'

export function initialSave(): SaveState {
  return {
    version: 1,
    player: { name: '', preset: 0 },
    world: {
      sceneId: 'village',
      positions: { village: { x: 0, y: 0, z: 0 }, factory: { x: 0, y: 0, z: 4.4 } },
      unlockedZones: ['plaza', 'school'],
    },
    quest: { chapter: 'intro' },
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
    progress: { lessonsDone: [], factoryStepsDone: [] },
    rewards: { stars: 0, greenPoints: 0, badges: [], awarded: [] },
    paintings: [],
    settings: { muted: false, volume: 1, reducedMotion: false },
    flags: { certificateSeen: false, creditsSeen: false, certificateAt: null },
  }
}

export function restartSave(previous: SaveState, profile?: SaveState['player']): SaveState {
  const fresh = initialSave()
  return {
    ...fresh,
    player: structuredClone(profile ?? previous.player),
    settings: { ...fresh.settings, ...structuredClone(previous.settings) },
  }
}
