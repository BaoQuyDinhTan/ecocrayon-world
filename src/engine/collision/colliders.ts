import type { Collider } from '../../game/types'

/** The avatar body radius; clearance audits add a further 0.25 m margin. */
export const PLAYER_RADIUS = 0.4

export interface Point2 {
  x: number
  z: number
}

export interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export function distanceToPoint(collider: Collider, point: Point2): number {
  if (collider.kind === 'box') {
    const dx = Math.max(Math.abs(point.x - collider.x) - collider.hw, 0)
    const dz = Math.max(Math.abs(point.z - collider.z) - collider.hd, 0)
    return Math.hypot(dx, dz)
  }

  return Math.max(0, Math.hypot(point.x - collider.x, point.z - collider.z) - collider.r)
}

export function distanceToCollider(point: Point2, collider: Collider): number {
  return distanceToPoint(collider, point)
}
