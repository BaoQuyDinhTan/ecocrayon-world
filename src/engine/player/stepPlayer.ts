import type { Collider, InputFrame, PlayerState } from '../../game/types'
import { resolveMove } from '../collision/resolve'
import type { Bounds } from '../collision/resolve'

export const MAX_DT = 0.05

const WALK_SPEED = 3.2
const RUN_SPEED = 6
const ACCELERATION = 20
const DECELERATION = 25
const YAW_SPEED_THRESHOLD = 0.1
const STOP_SPEED_THRESHOLD = 0.05

type Axis2 = { x: number; z: number }

function clampDt(dt: number): number {
  if (!Number.isFinite(dt) || dt <= 0) return 0
  return Math.min(dt, MAX_DT)
}

function targetVelocity(input: InputFrame): Axis2 {
  const length = Math.hypot(input.moveX, input.moveZ)
  if (!Number.isFinite(length) || length === 0) return { x: 0, z: 0 }
  const speed = input.run ? RUN_SPEED : WALK_SPEED
  return { x: (input.moveX / length) * speed, z: (input.moveZ / length) * speed }
}

/** Move `velocity` toward `target` at the acceleration or deceleration rate. */
function approach(velocity: Axis2, target: Axis2, dt: number): Axis2 {
  const dvx = target.x - velocity.x
  const dvz = target.z - velocity.z
  const dv = Math.hypot(dvx, dvz)
  const slowing = Math.hypot(target.x, target.z) < Math.hypot(velocity.x, velocity.z)
  const maxDv = (slowing ? DECELERATION : ACCELERATION) * dt
  if (dv <= maxDv) return target
  return { x: velocity.x + (dvx / dv) * maxDv, z: velocity.z + (dvz / dv) * maxDv }
}

export function stepPlayer(
  prev: PlayerState,
  input: InputFrame,
  dt: number,
  colliders: Collider[],
  bounds: Bounds,
): PlayerState {
  const dtClamped = clampDt(dt)
  const velocity = approach(prev.velocity, targetVelocity(input), dtClamped)

  // Trapezoidal integration: the frame moves with the average of the
  // previous and next velocity, which keeps the result frame-rate
  // independent below the clamp (spec §6 Movement).
  const delta = {
    x: ((prev.velocity.x + velocity.x) / 2) * dtClamped,
    z: ((prev.velocity.z + velocity.z) / 2) * dtClamped,
  }
  const position = resolveMove(
    { x: prev.position.x, z: prev.position.z },
    delta,
    colliders,
    bounds,
  )

  // Yaw follows the velocity direction (yaw 0 faces +Z, matching the
  // spawn convention in the spec); the idle heading is kept.
  const yaw = Math.hypot(velocity.x, velocity.z) > YAW_SPEED_THRESHOLD
    ? Math.atan2(velocity.x, velocity.z)
    : prev.yaw
  // Snap tiny residual speeds to a full stop.
  const settled: Axis2 = Math.hypot(velocity.x, velocity.z) < STOP_SPEED_THRESHOLD
    ? { x: 0, z: 0 }
    : velocity

  return {
    position: { x: position.x, y: prev.position.y, z: position.z },
    velocity: settled,
    yaw,
  }
}
