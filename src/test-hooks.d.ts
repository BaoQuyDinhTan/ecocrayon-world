import type { TestHooksApi } from './app/testHooks'

declare global {
  interface Window {
    /** Hooks build only (`VITE_TEST_HOOKS=1`); absent in production. */
    readonly __ECOCRAYON__?: Readonly<TestHooksApi>
  }
}

export {}
