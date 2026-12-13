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
      const { x, z } = getPlayerPose()
      return { x, y: 0, z }
    },
    playerYaw: () => getPlayerPose().yaw,
    cameraYaw: () => cameraState.yaw,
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
