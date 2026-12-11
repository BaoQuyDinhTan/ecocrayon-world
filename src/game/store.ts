import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialSave } from './initial'
import { assertSaveTransition } from './invariants'
import { SAVE_VERSION, saveStorage } from './persist'
import type { SaveState } from './types'

interface Store {
  state: SaveState
  setSave: (updater: (state: SaveState) => SaveState) => void
  reset: () => void
}

export const useGame = create<Store>()(
  persist(
    (set, _get, api) => ({
      state: initialSave(),
      setSave: (updater) => set(({ state }) => {
        const next = updater(state)
        if (import.meta.env.DEV) assertSaveTransition(state, next)
        return { state: next }
      }),
      reset: () => {
        set({ state: initialSave() })
        // Persist writes on set(), so clearing must be the last storage operation.
        api.persist.clearStorage()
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
