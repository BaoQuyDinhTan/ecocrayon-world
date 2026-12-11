import type { Collider } from '../../game/types'
import type { Bounds, Point2 } from './colliders'

export type { Bounds } from './colliders'

const PLAYER_RADIUS = 0.4
const EPSILON = 1e-4

type Axis = 'x' | 'z'

interface ForbiddenRange {
  min: number
  max: number
}

function forbiddenRange(collider: Collider, axis: Axis, fixed: number): ForbiddenRange | null {
  if (collider.kind === 'box') {
    const perpendicular = axis === 'x'
      ? Math.max(Math.abs(fixed - collider.z) - collider.hd, 0)
      : Math.max(Math.abs(fixed - collider.x) - collider.hw, 0)

    if (perpendicular >= PLAYER_RADIUS - EPSILON) return null

    const reach = Math.sqrt(Math.max(0, PLAYER_RADIUS ** 2 - perpendicular ** 2))
    const half = axis === 'x' ? collider.hw : collider.hd
    const center = axis === 'x' ? collider.x : collider.z
    return { min: center - half - reach, max: center + half + reach }
  }

  const perpendicular = axis === 'x'
    ? Math.abs(fixed - collider.z)
    : Math.abs(fixed - collider.x)
  const combinedRadius = PLAYER_RADIUS + collider.r

  if (perpendicular >= combinedRadius - EPSILON) return null

  const reach = Math.sqrt(Math.max(0, combinedRadius ** 2 - perpendicular ** 2))
  const center = axis === 'x' ? collider.x : collider.z
  return { min: center - reach, max: center + reach }
}

function resolveAxis(
  position: Point2,
  previous: Point2,
  axis: Axis,
  colliders: Collider[],
): Point2 {
  let coordinate = position[axis]

  for (const collider of colliders) {
    const range = forbiddenRange(collider, axis, position[axis === 'x' ? 'z' : 'x'])
    if (!range) continue
    if (coordinate <= range.min + EPSILON || coordinate >= range.max - EPSILON) continue

    const previousCoordinate = previous[axis]
    coordinate = Math.abs(previousCoordinate - range.min) <= Math.abs(previousCoordinate - range.max)
      ? range.min
      : range.max
  }

  return { ...position, [axis]: coordinate }
}

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return 0
  const lower = Number.isFinite(min) ? min : -Infinity
  const upper = Number.isFinite(max) ? max : Infinity
  return Math.min(Math.max(value, lower), upper)
}

export function resolveMove(
  from: Point2,
  delta: Point2,
  colliders: Collider[],
  bounds: Bounds,
): Point2 {
  const start = {
    x: finiteOrZero(from.x),
    z: finiteOrZero(from.z),
  }
  const movement = {
    x: finiteOrZero(delta.x),
    z: finiteOrZero(delta.z),
  }

  let position = { x: start.x + movement.x, z: start.z }
  position = resolveAxis(position, start, 'x', colliders)
  position = { ...position, z: start.z + movement.z }
  position = resolveAxis(position, start, 'z', colliders)
  position = resolveAxis(position, position, 'x', colliders)
  position = resolveAxis(position, position, 'z', colliders)

  return {
    x: clamp(finiteOrZero(position.x), bounds.minX, bounds.maxX),
    z: clamp(finiteOrZero(position.z), bounds.minZ, bounds.maxZ),
  }
}
