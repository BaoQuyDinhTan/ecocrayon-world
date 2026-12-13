import type { CameraResult } from '../../game/types'

/**
 * Per-frame camera state shared between the rig and the avatar. Deliberately a
 * mutable module object: the rig writes it inside `useFrame`, and `Player`
 * reads it in its own frame to hide the avatar on the close/first rungs. It is
 * never React state and never persisted.
 *
 * `yaw` is a read-only snapshot of the orbit heading for E2E movement probes;
 * it is written every frame and never read back by gameplay.
 */
export const cameraState: {
  hidePlayer: boolean
  mode: CameraResult['mode']
  yaw: number
} = {
  hidePlayer: false,
  mode: 'third',
  yaw: 0,
}
