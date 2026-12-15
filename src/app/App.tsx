import { cameraState } from '../engine/camera/cameraState'
import { getPlayerPose } from '../engine/player/pose'
import { readRendererInfo } from '../engine/rendererInfo'
import { useSession } from '../game/session'
import { useGame } from '../game/store'
import { ErrorBoundary } from './ErrorBoundary'
import { PanelHost } from './PanelHost'
import { Providers } from './providers'
import { Screens } from './screens'
import { installTestHooks, type TestHooksApi } from './testHooks'

// Keep the direct env comparison so the Vite build can drop the hooks call.
if (import.meta.env.VITE_TEST_HOOKS === '1') {
  const hooks: TestHooksApi = {
    playerPosition: () => {
      // Runtime feet height is derived every frame (spec §2.5). The saved
      // ground pose stays flat; this hook is the only place tests can observe
      // the derived step lift without reading engine internals.
      const { x, y, z } = getPlayerPose()
      return { x, y: y ?? 0, z }
    },
    playerYaw: () => getPlayerPose().yaw,
    cameraYaw: () => cameraState.yaw,
    cameraPosition: () => ({ ...cameraState.position }),
    cameraDistance: () => cameraState.distance,
    cameraMode: () => cameraState.mode,
    gardenAction: () => useSession.getState().nearbyGarden,
    snapshot: () => structuredClone(useGame.getState().state),
    chapter: () => useGame.getState().state.quest.chapter,
    rendererInfo: () => readRendererInfo(),
  }
  installTestHooks(hooks)
}

export function App() {
  return (
    <Providers>
      <ErrorBoundary>
        <Screens />
        <PanelHost />
      </ErrorBoundary>
    </Providers>
  )
}
