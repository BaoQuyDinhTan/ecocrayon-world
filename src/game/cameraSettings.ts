import type { CameraMode, CameraSettings } from './types'

export const CAMERA_MODES: readonly CameraMode[] = ['drag', 'free-look']
export const CAMERA_SENSITIVITY_MIN = 0.5
export const CAMERA_SENSITIVITY_MAX = 2
export const CAMERA_SENSITIVITY_STEP = 0.1

// New players and legacy v1 saves without a camera preference default to
// free mouse-look. A stored `{ mode: 'drag' }` remains an explicit choice.
export const DEFAULT_CAMERA_SETTINGS: Readonly<CameraSettings> = Object.freeze({
  mode: 'free-look',
  sensitivity: 1,
})

/** Resolve the effective preference without writing defaults into the save. */
export function effectiveCameraSettings(
  settings: { camera?: CameraSettings } | undefined,
): CameraSettings {
  return settings?.camera ?? DEFAULT_CAMERA_SETTINGS
}

export function formatCameraSensitivity(sensitivity: number): string {
  return `${sensitivity.toFixed(1)}×`
}
