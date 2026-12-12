import type { CameraMode, CameraSettings } from './types'

export const CAMERA_MODES: readonly CameraMode[] = ['drag', 'free-look']
export const CAMERA_SENSITIVITY_MIN = 0.5
export const CAMERA_SENSITIVITY_MAX = 2
export const CAMERA_SENSITIVITY_STEP = 0.1

// Legacy v1 saves have no camera preference; consumers treat this as their value.
export const DEFAULT_CAMERA_SETTINGS: Readonly<CameraSettings> = Object.freeze({
  mode: 'drag',
  sensitivity: 1,
})

export function formatCameraSensitivity(sensitivity: number): string {
  return `${sensitivity.toFixed(1)}×`
}
