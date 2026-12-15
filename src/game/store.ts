import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialSave, restartSave } from './initial'
import { assertDurableInvariants, assertSaveTransition } from './invariants'
import { clearStoredPaintings, encodeStoredSave, SAVE_VERSION, saveStorage } from './persist'
import type { SaveState, ZoneId } from './types'
import {
  enterZone as applyZoneEntry,
  exitZone as applyZoneExit,
  isUnlocked,
  type GroundPoint,
} from './world'

type SceneId = SaveState['world']['sceneId']

interface Store {
  state: SaveState
  setSave: (updater: (state: SaveState) => SaveState) => void
  enterZone: (zone: ZoneId, fromPos: GroundPoint, spawn?: GroundPoint) => void
  exitZone: (sceneId: SceneId, fromPos: GroundPoint) => void
  restartAdventure: (profile?: SaveState['player']) => void
  reset: () => void
}

export const useGame = create<Store>()(
  persist(
    (set, get, api) => ({
      state: initialSave(),
      setSave: (updater) => {
        const { state } = get()
        const updated = updater(structuredClone(state))
        const { raw, state: next } = encodeStoredSave({ state: updated, version: SAVE_VERSION })
        if (import.meta.env.DEV) assertSaveTransition(state, next)
        else assertDurableInvariants(next)
        if (raw !== JSON.stringify({ state, version: SAVE_VERSION })) set({ state: next })
      },
      enterZone: (zone, fromPos, spawn) => {
        const { state, setSave } = get()
        if (!isUnlocked(state, zone)) return
        setSave((draft) => applyZoneEntry(draft, zone, fromPos, spawn))
      },
      exitZone: (sceneId, fromPos) => {
        const { state, setSave } = get()
        if (state.world.sceneId !== sceneId) return
        setSave((draft) => applyZoneExit(draft, sceneId, fromPos))
      },
      restartAdventure: (profile) => {
        const { state } = encodeStoredSave({
          state: restartSave(get().state, profile),
          version: SAVE_VERSION,
        })
        assertDurableInvariants(state)
        // Snapshot replacement intentionally bypasses the transition guard: a
        // restart regresses chapters, zones, rewards and other monotonic sections.
        // The replacement is still shape- and durable-invariant validated above.
        set({ state })
        // Persist writes on set(), so clear companion image data afterwards.
        clearStoredPaintings()
      },
      reset: () => {
        set({ state: initialSave() })
        // Persist writes on set(), so remove the main save first, then companion images.
        api.persist.clearStorage()
        clearStoredPaintings()
      },
    }),
    {
      name: 'ecocrayon-save',
      version: SAVE_VERSION,
      storage: saveStorage,
      partialize: (store) => store.state,
      merge: (persisted, current) => ({
        ...current,
        // The storage adapter validates non-null saves before they reach merge.
        state: (persisted as SaveState | undefined) ?? initialSave(),
      }),
    },
  ),
)
