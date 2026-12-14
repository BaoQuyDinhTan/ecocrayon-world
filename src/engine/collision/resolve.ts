import type { Collider } from '../../game/types'
import type { Bounds, Point2 } from './colliders'

export type { Bounds } from './colliders'

export interface ResolveOptions {
  /** Player footprint radius; defaults to 0.4. */
  radius?: number
  /** Longest movement per substep; defaults to 0.10. */
  maxSubstep?: number
  /** Residual push-out passes per substep; defaults to 4. */
  iterations?: number
}

const DEFAULT_RADIUS = 0.4
const DEFAULT_MAX_SUBSTEP = 0.1
const DEFAULT_ITERATIONS = 4
const MAX_SUBSTEPS = 10_000
const EPSILON = 1e-4
const PENETRATION_EPSILON = 1e-9

type Axis = 'x' | 'z'

interface ForbiddenRange {
  min: number
  max: number
}

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0
}

function clamp(value: number, min: number, max: number): number {
  const lower = Number.isFinite(min) ? min : -Infinity
  const upper = Number.isFinite(max) ? max : Infinity
  return Math.min(Math.max(value, lower), upper)
}

function positiveOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback
}

function iterationsOr(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) return DEFAULT_ITERATIONS
  return Math.max(1, Math.floor(value))
}

function forbiddenRange(
  collider: Collider,
  axis: Axis,
  fixed: number,
  radius: number,
): ForbiddenRange | null {
  if (collider.kind === 'box') {
    const perpendicular = axis === 'x'
      ? Math.max(Math.abs(fixed - collider.z) - collider.hd, 0)
      : Math.max(Math.abs(fixed - collider.x) - collider.hw, 0)

    if (perpendicular >= radius - EPSILON) return null

    const reach = Math.sqrt(Math.max(0, radius ** 2 - perpendicular ** 2))
    const half = axis === 'x' ? collider.hw : collider.hd
    const center = axis === 'x' ? collider.x : collider.z
    return { min: center - half - reach, max: center + half + reach }
  }

  const perpendicular = axis === 'x'
    ? Math.abs(fixed - collider.z)
    : Math.abs(fixed - collider.x)
  const combinedRadius = radius + collider.r

  if (perpendicular >= combinedRadius - EPSILON) return null

  const reach = Math.sqrt(Math.max(0, combinedRadius ** 2 - perpendicular ** 2))
  const center = axis === 'x' ? collider.x : collider.z
  return { min: center - reach, max: center + reach }
}

function resolveAxis(
  position: Point2,
  previous: Point2,
  axis: Axis,
  colliders: readonly Collider[],
  radius: number,
): Point2 {
  let coordinate = position[axis]

  for (const collider of colliders) {
    const range = forbiddenRange(collider, axis, position[axis === 'x' ? 'z' : 'x'], radius)
    if (!range) continue
    if (coordinate <= range.min + EPSILON || coordinate >= range.max - EPSILON) continue

    const previousCoordinate = previous[axis]
    coordinate = Math.abs(previousCoordinate - range.min) <= Math.abs(previousCoordinate - range.max)
      ? range.min
      : range.max
  }

  return { ...position, [axis]: coordinate }
}

/**
 * Push a circle out of one collider along the nearest legal side. This removes
 * the residual overlaps that sequential per-axis resolution can leave between
 * adjacent or overlapping footprints.
 */
export function pushOutOfCollider(position: Point2, collider: Collider, radius = DEFAULT_RADIUS): Point2 {
  if (collider.kind === 'box') {
    const dx = position.x - collider.x
    const dz = position.z - collider.z
    const outsideX = Math.max(Math.abs(dx) - collider.hw, 0)
    const outsideZ = Math.max(Math.abs(dz) - collider.hd, 0)
    const distance = Math.hypot(outsideX, outsideZ)

    if (distance >= radius - PENETRATION_EPSILON) return position

    if (distance > PENETRATION_EPSILON) {
      const push = radius - distance
      return {
        x: position.x + (dx >= 0 ? 1 : -1) * (outsideX / distance) * push,
        z: position.z + (dz >= 0 ? 1 : -1) * (outsideZ / distance) * push,
      }
    }

    // The centre is inside the box (or exactly on it): exit through the
    // nearest face, never through a corner.
    const overlapX = collider.hw + radius - Math.abs(dx)
    const overlapZ = collider.hd + radius - Math.abs(dz)
    if (overlapX <= 0 || overlapZ <= 0) return position
    if (overlapX < overlapZ) {
      return { x: collider.x + (dx >= 0 ? 1 : -1) * (collider.hw + radius), z: position.z }
    }
    return { x: position.x, z: collider.z + (dz >= 0 ? 1 : -1) * (collider.hd + radius) }
  }

  const dx = position.x - collider.x
  const dz = position.z - collider.z
  const distance = Math.hypot(dx, dz)
  const combined = collider.r + radius

  if (distance >= combined - PENETRATION_EPSILON) return position
  if (distance > PENETRATION_EPSILON) {
    const scale = combined / distance
    return { x: collider.x + dx * scale, z: collider.z + dz * scale }
  }
  return { x: collider.x + combined, z: collider.z }
}

function pushOutAll(position: Point2, colliders: readonly Collider[], radius: number, iterations: number): Point2 {
  let resolved = position
  for (let pass = 0; pass < iterations; pass += 1) {
    let moved = false
    for (const collider of colliders) {
      const before = resolved
      resolved = pushOutOfCollider(resolved, collider, radius)
      if (resolved.x !== before.x || resolved.z !== before.z) moved = true
    }
    if (!moved) break
  }
  return resolved
}

/**
 * Move a 0.4 m circle from `from` by `delta` without penetrating a solid or
 * leaving `bounds` (Stage 11 spec §2.5). Movement is split so no substep is
 * longer than `maxSubstep`, each substep resolves X then Z (preserving wall
 * sliding), and residual overlaps are removed by iterative push-out. A start
 * inside a solid resolves to the nearest legal side.
 */
export function resolveMove(
  from: Point2,
  delta: Point2,
  solids: readonly Collider[],
  bounds: Bounds,
  options: ResolveOptions = {},
): Point2 {
  const radius = positiveOr(options.radius, DEFAULT_RADIUS)
  const maxSubstep = positiveOr(options.maxSubstep, DEFAULT_MAX_SUBSTEP)
  const iterations = iterationsOr(options.iterations)

  const start = {
    x: finiteOrZero(from.x),
    z: finiteOrZero(from.z),
  }
  const requested = {
    x: finiteOrZero(delta.x),
    z: finiteOrZero(delta.z),
  }
  const requestedLength = Math.hypot(requested.x, requested.z)
  // A pathological finite delta is truncated to the largest distance this call
  // can advance in legal substeps; otherwise the cap would create substeps
  // longer than `maxSubstep` and let fast bodies tunnel.
  const allowedLength = MAX_SUBSTEPS * maxSubstep
  const scale = requestedLength > allowedLength ? allowedLength / requestedLength : 1
  const movement = { x: requested.x * scale, z: requested.z * scale }

  const length = Math.hypot(movement.x, movement.z)
  const steps = Math.max(1, Math.min(MAX_SUBSTEPS, Math.ceil(length / maxSubstep)))
  const stepDelta = { x: movement.x / steps, z: movement.z / steps }
  let position = start

  for (let step = 0; step < steps; step += 1) {
    const previous = position
    const target = {
      x: previous.x + stepDelta.x,
      z: previous.z + stepDelta.z,
    }

    position = resolveAxis({ x: target.x, z: previous.z }, previous, 'x', solids, radius)
    position = resolveAxis({ x: position.x, z: target.z }, previous, 'z', solids, radius)
    position = pushOutAll(position, solids, radius, iterations)
  }

  return {
    x: clamp(finiteOrZero(position.x), bounds.minX, bounds.maxX),
    z: clamp(finiteOrZero(position.z), bounds.minZ, bounds.maxZ),
  }
}
