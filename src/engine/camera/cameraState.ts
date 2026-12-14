import type { CameraResult } from '../../game/types'

/**
 * Per-frame camera state shared between the rig and the avatar/tests.
 * Deliberately a mutable module object: never React state and never persisted.
 */
export const cameraState: {
  hidePlayer: boolean
  mode: CameraResult['mode']
  yaw: number
  distance: number
  position: { x: number; y: number; z: number }
} = {
  hidePlayer: false,
  mode: 'third',
  yaw: 0,
  distance: 0,
  position: { x: 0, y: 0, z: 0 },
}
