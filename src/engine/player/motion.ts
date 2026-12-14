/** Pure walk/idle math for the presentational player rig. */

export const WALK_SPEED = 3.2
/** Distance from hip to sole at rest; used to keep the stance foot planted. */
export const LEG_REACH = 0.46
/** Peak hip swing at full walking speed, radians. */
export const HIP_SWING = 0.52

export interface StrideState {
  phase: number
  amplitude: number
}

export interface WalkPose {
  /** Vertical offset that compensates for leg rotation and grounds the stance foot. */
  bodyY: number
  legLeftX: number
  legRightX: number
  kneeLeftX: number
  kneeRightX: number
  armLeftX: number
  armRightX: number
  elbowLeftX: number
  elbowRightX: number
  upperLean: number
  upperRoll: number
  headTiltZ: number
  headNodX: number
  stride: number
}

export const REST_WALK_POSE: Readonly<WalkPose> = Object.freeze({
  bodyY: 0,
  legLeftX: 0,
  legRightX: 0,
  kneeLeftX: 0,
  kneeRightX: 0,
  armLeftX: 0,
  armRightX: 0,
  elbowLeftX: -0.16,
  elbowRightX: -0.16,
  upperLean: 0,
  upperRoll: 0,
  headTiltZ: 0,
  headNodX: 0,
  stride: 0,
})

/** Advance the eased stride amplitude and phase with the frame delta. */
export function advanceStride(
  state: StrideState,
  speed: number,
  dt: number,
  reducedMotion: boolean,
): StrideState {
  if (reducedMotion || !Number.isFinite(speed) || speed < 0.05 || !Number.isFinite(dt) || dt <= 0) {
    return { phase: state.phase, amplitude: 0 }
  }
  const target = Math.min(1, speed / WALK_SPEED) * 0.68
  const amplitude = state.amplitude + (target - state.amplitude) * Math.min(1, dt * 9)
  // Distance-driven cadence with a base step rate so slow walks still read.
  const phase = (state.phase + dt * (4.4 + speed * 1.75)) % (Math.PI * 2)
  return { phase, amplitude }
}

/** Convert the current stride state into limb rotations and a grounded bob. */
export function walkPose(
  state: StrideState,
  reducedMotion: boolean,
): WalkPose {
  if (reducedMotion) return REST_WALK_POSE
  const { phase, amplitude } = state
  const stride = amplitude / 0.68
  const angle = Math.sin(phase) * amplitude * 0.78
  const hip = Math.max(-HIP_SWING, Math.min(HIP_SWING, angle))
  // Lower the body as the legs spread so the planted sole stays on the ground.
  const bodyY = -LEG_REACH * (1 - Math.cos(hip)) * stride
  // Knees flex during the forward swing half of each leg's cycle.
  const swingLift = Math.max(0, Math.cos(phase)) * stride
  const swingLiftOpposite = Math.max(0, -Math.cos(phase)) * stride
  return {
    bodyY,
    legLeftX: -hip,
    legRightX: hip,
    kneeLeftX: Math.min(0.62, swingLift * amplitude * 1.75),
    kneeRightX: Math.min(0.62, swingLiftOpposite * amplitude * 1.75),
    armLeftX: hip * 0.86,
    armRightX: -hip * 0.86,
    elbowLeftX: -0.16 - Math.max(0, -hip) * 0.55,
    elbowRightX: -0.16 - Math.max(0, hip) * 0.55,
    upperLean: 0.045 * stride,
    upperRoll: Math.sin(phase) * 0.028 * stride,
    headTiltZ: -Math.sin(phase) * 0.022 * stride,
    headNodX: -0.045 * stride * 0.4 + Math.sin(phase * 2) * 0.008 * stride,
    stride,
  }
}
