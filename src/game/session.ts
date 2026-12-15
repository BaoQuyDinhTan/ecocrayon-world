import { create } from 'zustand'
import { advance } from './advance'
import type { FactoryInteraction } from './factory'
import type { GardenAction } from './garden'
import { assertInvariants, assertPracticeUntouched } from './invariants'
import { activeSave, advancePractice, createPractice, type PracticeSessionState } from './practice'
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
  /** Nearest factory door or station published by the factory sensor. */
  nearbyFactory: FactoryInteraction | null
  /** True only while the dry station's 2 s bar is running; discrete, never per frame. */
  factoryDryRunning: boolean
  /** Transient wax pot colour for station 6; never persisted or saved. */
  factoryColour: string | null
  practice: SaveState | null
  practiceZone: ZoneId | null
  practicePrompt: ZoneId | null
  practiceReturn: PracticeReturn | null
  /** Dev-only pre-entry durable snapshot compared on exit; never persisted. */
  practiceBaseline: SaveState | null
  /** True while the app routes an explicit restart through avatar setup. */
  restartRequested: boolean
  /** One-shot entry intent armed by a trusted Start/Continue/Enter gesture. */
  lookEntryRequested: boolean
  /** HUD minimap visibility survives panel flows and in-session restarts. */
  mapVisible: boolean
  openPanel: (panel: PanelId) => void
  closePanel: () => void
  setFrameloop: (frameloop: Session['frameloop']) => void
  setNearbyZone: (zone: ZoneId | null) => void
  setNearbyGarden: (action: GardenAction | null) => void
  setNearbyFactory: (interaction: FactoryInteraction | null) => void
  setFactoryDryRunning: (running: boolean) => void
  setFactoryColour: (colour: string | null) => void
  noteLockedAttempt: (zone: ZoneId) => void
  clearLockedAttempt: () => void
  offerPractice: (zone: ZoneId) => void
  dismissPractice: () => void
  enterPractice: (durable: SaveState, zone: ZoneId, returnTo: PracticeReturn) => void
  exitPractice: () => PracticeReturn | null
  requestRestart: () => void
  clearRestartRequest: () => void
  toggleMap: () => void
  armLookEntry: () => void
  consumeLookEntry: () => boolean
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
  nearbyFactory: null,
  factoryDryRunning: false,
  factoryColour: null,
  practice: null,
  practiceZone: null,
  practicePrompt: null,
  practiceReturn: null,
  practiceBaseline: null,
  restartRequested: false,
  lookEntryRequested: false,
  mapVisible: true,
  openPanel: (panel) => set({
    panel,
    frameloop: 'never',
    nearbyZone: null,
    nearbyGarden: null,
    nearbyFactory: null,
    factoryDryRunning: false,
  }),
  closePanel: () => set({
    panel: null,
    frameloop: 'always',
    nearbyGarden: null,
    nearbyFactory: null,
    factoryDryRunning: false,
  }),
  setFrameloop: (frameloop) => set(frameloop === 'never'
    ? { frameloop, nearbyZone: null, nearbyGarden: null, nearbyFactory: null, factoryDryRunning: false }
    : { frameloop }),
  // Change-only: returning the same state object skips subscribers and writes.
  setNearbyZone: (nearbyZone) => set((state) => state.nearbyZone === nearbyZone ? state : { nearbyZone }),
  setNearbyGarden: (nearbyGarden) => set((state) => state.nearbyGarden === nearbyGarden
    ? state
    : { nearbyGarden }),
  setNearbyFactory: (nearbyFactory) => set((state) => state.nearbyFactory === nearbyFactory
    ? state
    : { nearbyFactory }),
  setFactoryDryRunning: (factoryDryRunning) => set((state) => state.factoryDryRunning === factoryDryRunning
    ? state
    : { factoryDryRunning }),
  setFactoryColour: (factoryColour) => set((state) => state.factoryColour === factoryColour
    ? state
    : { factoryColour }),
  noteLockedAttempt: (lockedAttempt) => set({ lockedAttempt }),
  clearLockedAttempt: () => set({ lockedAttempt: null }),
  offerPractice: (practicePrompt) => set({
    practicePrompt,
    frameloop: 'never',
    nearbyZone: null,
    nearbyGarden: null,
    nearbyFactory: null,
    factoryDryRunning: false,
  }),
  dismissPractice: () => set({
    practicePrompt: null,
    frameloop: 'always',
    nearbyGarden: null,
    nearbyFactory: null,
    factoryDryRunning: false,
  }),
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
    nearbyFactory: null,
    factoryDryRunning: false,
    factoryColour: null,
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
      nearbyFactory: null,
      factoryDryRunning: false,
      factoryColour: null,
    })
    // Spec §7.3: practice must leave the durable save byte-identical.
    if (import.meta.env.DEV && practiceBaseline !== null) {
      assertPracticeUntouched(practiceBaseline, useGame.getState().state)
    }
    return practiceReturn
  },
  requestRestart: () => set({
    panel: null,
    frameloop: 'always',
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practicePrompt: null,
    practiceReturn: null,
    practiceBaseline: null,
    nearbyZone: null,
    nearbyGarden: null,
    nearbyFactory: null,
    factoryDryRunning: false,
    factoryColour: null,
    lockedAttempt: null,
    restartRequested: true,
    lookEntryRequested: false,
  }),
  clearRestartRequest: () => set({ restartRequested: false }),
  toggleMap: () => set(({ mapVisible }) => ({ mapVisible: !mapVisible })),
  armLookEntry: () => set({ lookEntryRequested: true }),
  consumeLookEntry: () => {
    if (!get().lookEntryRequested) return false
    set({ lookEntryRequested: false })
    return true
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
    nearbyFactory: null,
    factoryDryRunning: false,
    factoryColour: null,
    lockedAttempt: null,
    restartRequested: false,
    lookEntryRequested: false,
  })),
}))

/** The scene rendered and simulated: practice clone first, durable save second. */
export function activeSceneId(
  session: Pick<PracticeSessionState, 'practice'>,
  durable: SaveState,
): SaveState['world']['sceneId'] {
  return activeSave(session, durable).world.sceneId
}

/** The only progress selector components use: practice clone or durable save. */
export function useActiveSave(): SaveState {
  const practice = useSession((session) => session.practice)
  const durable = useGame((store) => store.state)
  return activeSave({ practice }, durable)
}

/** Active scene selector for world visibility, physics and HUD. */
export function useActiveScene(): SaveState['world']['sceneId'] {
  const practice = useSession((session) => session.practice)
  const durable = useGame((store) => store.state)
  return activeSceneId({ practice }, durable)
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
