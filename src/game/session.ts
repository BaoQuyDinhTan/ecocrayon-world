import { create } from 'zustand'
import { advance } from './advance'
import type { GardenAction } from './garden'
import { assertInvariants, assertPracticeUntouched } from './invariants'
import { activeSave, advancePractice, createPractice } from './practice'
import { useGame } from './store'
import type { GameEvent, PanelId, SaveState, Vec3, ZoneId } from './types'

export type PracticeReturn = {
  sceneId: SaveState['world']['sceneId']
  position: Vec3
}

export interface Session {
  mode: 'quest' | 'practice'
  panel: PanelId | null
  frameloop: 'always' | 'never'
  worldEpoch: number
  lockedAttempt: ZoneId | null
  /** Nearest interactable zone published by the engine trigger; ephemeral. */
  nearbyZone: ZoneId | null
  /** Nearest offered garden action published by the same trigger; ephemeral. */
  nearbyGarden: GardenAction | null
  practice: SaveState | null
  practiceZone: ZoneId | null
  practicePrompt: ZoneId | null
  practiceReturn: PracticeReturn | null
  /** Dev-only pre-entry durable snapshot compared on exit; never persisted. */
  practiceBaseline: SaveState | null
  openPanel: (panel: PanelId) => void
  closePanel: () => void
  setFrameloop: (frameloop: Session['frameloop']) => void
  setNearbyZone: (zone: ZoneId | null) => void
  setNearbyGarden: (action: GardenAction | null) => void
  noteLockedAttempt: (zone: ZoneId) => void
  clearLockedAttempt: () => void
  offerPractice: (zone: ZoneId) => void
  dismissPractice: () => void
  enterPractice: (durable: SaveState, zone: ZoneId, returnTo: PracticeReturn) => void
  exitPractice: () => PracticeReturn | null
  resetWorld: () => void
}

export const useSession = create<Session>()((set, get) => ({
  mode: 'quest',
  panel: null,
  frameloop: 'always',
  worldEpoch: 0,
  lockedAttempt: null,
  nearbyZone: null,
  nearbyGarden: null,
  practice: null,
  practiceZone: null,
  practicePrompt: null,
  practiceReturn: null,
  practiceBaseline: null,
  openPanel: (panel) => set({ panel, frameloop: 'never', nearbyZone: null, nearbyGarden: null }),
  closePanel: () => set({ panel: null, frameloop: 'always', nearbyGarden: null }),
  setFrameloop: (frameloop) => set(frameloop === 'never'
    ? { frameloop, nearbyZone: null, nearbyGarden: null }
    : { frameloop }),
  // Change-only: returning the same state object skips subscribers and writes.
  setNearbyZone: (nearbyZone) => set((state) => state.nearbyZone === nearbyZone ? state : { nearbyZone }),
  setNearbyGarden: (nearbyGarden) => set((state) => state.nearbyGarden === nearbyGarden
    ? state
    : { nearbyGarden }),
  noteLockedAttempt: (lockedAttempt) => set({ lockedAttempt }),
  clearLockedAttempt: () => set({ lockedAttempt: null }),
  offerPractice: (practicePrompt) => set({ practicePrompt, frameloop: 'never', nearbyZone: null, nearbyGarden: null }),
  dismissPractice: () => set({ practicePrompt: null, frameloop: 'always', nearbyGarden: null }),
  enterPractice: (durable, zone, returnTo) => set({
    mode: 'practice',
    practice: createPractice(durable, zone),
    practiceZone: zone,
    practiceReturn: returnTo,
    practiceBaseline: structuredClone(durable),
    practicePrompt: null,
    panel: null,
    frameloop: 'always',
    nearbyZone: null,
    nearbyGarden: null,
  }),
  exitPractice: () => {
    const { practice, practiceReturn, practiceBaseline } = get()
    if (practice === null) return null
    set({
      mode: 'quest',
      practice: null,
      practiceZone: null,
      practicePrompt: null,
      practiceReturn: null,
      practiceBaseline: null,
      panel: null,
      frameloop: 'always',
      nearbyZone: null,
      nearbyGarden: null,
    })
    // Spec §7.3: practice must leave the durable save byte-identical.
    if (import.meta.env.DEV && practiceBaseline !== null) {
      assertPracticeUntouched(practiceBaseline, useGame.getState().state)
    }
    return practiceReturn
  },
  resetWorld: () => set(({ worldEpoch }) => ({
    worldEpoch: worldEpoch + 1,
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practicePrompt: null,
    practiceReturn: null,
    practiceBaseline: null,
    nearbyZone: null,
    nearbyGarden: null,
    lockedAttempt: null,
  })),
}))

/** The only progress selector components use: practice clone or durable save. */
export function useActiveSave(): SaveState {
  const practice = useSession((session) => session.practice)
  const durable = useGame((store) => store.state)
  return activeSave({ practice }, durable)
}

/** Route a save edit to the practice clone when one exists. */
export function applyActive(updater: (state: SaveState) => SaveState): void {
  const { practice } = useSession.getState()
  if (practice !== null) {
    const updated = updater(structuredClone(practice))
    if (import.meta.env.DEV) assertInvariants(updated)
    useSession.setState({ practice: updated })
    return
  }
  useGame.getState().setSave(updater)
}

/** Route a game event to `advancePractice` in practice, `advance` otherwise. */
export function applyActiveEvent(event: GameEvent): void {
  const { practice, practiceZone } = useSession.getState()
  if (practice !== null) {
    if (practiceZone === null) return
    const updated = advancePractice(practice, event, practiceZone)
    if (updated !== practice) useSession.setState({ practice: updated })
    return
  }
  useGame.getState().setSave((state) => advance(state, event))
}
