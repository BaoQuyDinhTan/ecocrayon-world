import { create } from 'zustand'
import type { PanelId, SaveState, Vec3, ZoneId } from './types'

export interface Session {
  mode: 'quest' | 'practice'
  panel: PanelId | null
  frameloop: 'always' | 'never'
  worldEpoch: number
  lockedAttempt: ZoneId | null
  /** Nearest interactable zone published by the engine trigger; ephemeral. */
  nearbyZone: ZoneId | null
  practice: SaveState | null
  practiceZone: ZoneId | null
  practicePrompt: ZoneId | null
  practiceReturn: { sceneId: 'village' | 'factory'; position: Vec3 } | null
  openPanel: (panel: PanelId) => void
  closePanel: () => void
  setFrameloop: (frameloop: Session['frameloop']) => void
  setNearbyZone: (zone: ZoneId | null) => void
  noteLockedAttempt: (zone: ZoneId) => void
  clearLockedAttempt: () => void
  resetWorld: () => void
}

export const useSession = create<Session>()((set) => ({
  mode: 'quest',
  panel: null,
  frameloop: 'always',
  worldEpoch: 0,
  lockedAttempt: null,
  nearbyZone: null,
  practice: null,
  practiceZone: null,
  practicePrompt: null,
  practiceReturn: null,
  openPanel: (panel) => set({ panel, frameloop: 'never', nearbyZone: null }),
  closePanel: () => set({ panel: null, frameloop: 'always' }),
  setFrameloop: (frameloop) => set(frameloop === 'never' ? { frameloop, nearbyZone: null } : { frameloop }),
  // Change-only: returning the same state object skips subscribers and writes.
  setNearbyZone: (nearbyZone) => set((state) => state.nearbyZone === nearbyZone ? state : { nearbyZone }),
  noteLockedAttempt: (lockedAttempt) => set({ lockedAttempt }),
  clearLockedAttempt: () => set({ lockedAttempt: null }),
  resetWorld: () => set(({ worldEpoch }) => ({ worldEpoch: worldEpoch + 1, nearbyZone: null, lockedAttempt: null })),
}))
