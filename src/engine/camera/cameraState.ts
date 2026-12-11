import type { CameraResult } from '../../game/types'

/**
 * Per-frame camera state shared between the rig and the avatar. Deliberately a
 * mutable module object: the rig writes it inside `useFrame`, and `Player`
 * reads it in its own frame to hide the avatar on the close/first rungs. It is
 * never React state and never persisted.
 */
export const cameraState: { hidePlayer: boolean; mode: CameraResult['mode'] } = {
  hidePlayer: false,
  mode: 'third',
}
