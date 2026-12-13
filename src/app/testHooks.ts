import type { Chapter, SaveState, Vec3 } from '../game/types'

/** The read-only surface Playwright uses to observe movement and progress. */
export interface TestHooksApi {
  playerPosition(): Vec3
  cameraYaw(): number
  snapshot(): SaveState
  chapter(): Chapter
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
