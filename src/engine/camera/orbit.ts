export type Orbit = {
  /** Horizontal look heading; yaw 0 looks along +Z. */
  yaw: number
  pitch: number
}

export const INITIAL_ORBIT: Readonly<Orbit> = { yaw: 0, pitch: 0.22 }

const MIN_PITCH = (-10 * Math.PI) / 180
const MAX_PITCH = (55 * Math.PI) / 180
const YAW_SENSITIVITY = 0.0035
const PITCH_SENSITIVITY = 0.003

export function dragOrbit(orbit: Orbit, dx: number, dy: number): void {
  orbit.yaw -= dx * YAW_SENSITIVITY
  const pitch = orbit.pitch + dy * PITCH_SENSITIVITY
  orbit.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch))
}
