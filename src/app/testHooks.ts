import type { GardenAction } from '../game/garden'
import type { Chapter, SaveState, Vec3 } from '../game/types'
import type { RendererInfo } from '../engine/rendererInfo'

/** The read-only surface Playwright uses to observe movement and progress. */
export interface TestHooksApi {
  playerPosition(): Vec3
  /** The avatar's displayed heading; the interact cone uses this value. */
  playerYaw(): number
  cameraYaw(): number
  cameraPosition(): Vec3
  cameraDistance(): number
  cameraMode(): 'third' | 'close' | 'first'
  /** The garden action currently offered, if any; ephemeral UI state only. */
  gardenAction(): GardenAction | null
  snapshot(): SaveState
  chapter(): Chapter
  /** Last rendered draw calls and triangles; read-only budget evidence. */
  rendererInfo(): RendererInfo
}

/**
 * Attach the read-only E2E hooks to `window.__ECOCRAYON__`.
 *
 * Production builds call this too, but `VITE_TEST_HOOKS` is not `"1"`, so the
 * hook is never defined. The object is frozen and non-configurable so a test
 * (or page script) cannot swap it for a mutating implementation.
 */
export function installTestHooks(api: TestHooksApi): void {
  if (import.meta.env.VITE_TEST_HOOKS !== '1') return
  Object.defineProperty(window, '__ECOCRAYON__', {
    value: Object.freeze(api),
    writable: false,
    configurable: false,
    enumerable: false,
  })
}
