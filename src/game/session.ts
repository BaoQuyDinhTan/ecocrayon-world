import { create } from 'zustand'
import type { PanelId, SaveState, Vec3, ZoneId } from './types'

export interface Session {
  mode: 'quest' | 'practice'
  panel: PanelId | null
  frameloop: 'always' | 'never'
  lockedAttempt: ZoneId | null
  practice: SaveState | null
  practiceZone: ZoneId | null
  practicePrompt: ZoneId | null
  practiceReturn: { sceneId: 'village' | 'factory'; position: Vec3 } | null
  openPanel: (panel: PanelId) => void
  closePanel: () => void
  setFrameloop: (frameloop: Session['frameloop']) => void
  noteLockedAttempt: (zone: ZoneId) => void
  clearLockedAttempt: () => void
}

export const useSession = create<Session>()((set) => ({
  mode: 'quest',
  panel: null,
  frameloop: 'always',
  lockedAttempt: null,
  practice: null,
  practiceZone: null,
  practicePrompt: null,
  practiceReturn: null,
  openPanel: (panel) => set({ panel, frameloop: 'never' }),
  closePanel: () => set({ panel: null, frameloop: 'always' }),
  setFrameloop: (frameloop) => set({ frameloop }),
  noteLockedAttempt: (lockedAttempt) => set({ lockedAttempt }),
  clearLockedAttempt: () => set({ lockedAttempt: null }),
}))
