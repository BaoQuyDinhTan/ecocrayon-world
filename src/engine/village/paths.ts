import type { Point2 } from '../collision/colliders'

export interface PathStrip {
  /** Centre of the walkway body in world space. */
  centre: [number, number, number]
  length: number
  width: number
  angle: number
  /** The two darker edge strips, parallel to the body. */
  edges: [[number, number, number], [number, number, number]]
}

const DEFAULT_START = 5.5
const DEFAULT_Y = 0.026

/**
 * Pure transform for one straight walkway from the plaza rim to its anchor.
 * Keeping this out of the JSX makes the length, direction and edge offsets
 * testable, and gives future path layouts one source of truth.
 */
export function pathStrip(
  target: Point2,
  width: number,
  start = DEFAULT_START,
  y = DEFAULT_Y,
): PathStrip {
  const reach = Math.hypot(target.x, target.z)
  if (!Number.isFinite(reach) || reach <= start) {
    return {
      centre: [0, y, 0],
      length: 0,
      width,
      angle: 0,
      edges: [[0, y, 0], [0, y, 0]],
    }
  }

  const centreDistance = (start + reach) / 2
  const length = reach - start
  const dirX = target.x / reach
  const dirZ = target.z / reach
  const angle = Math.atan2(target.x, target.z)
  const edgeOffset = width / 2 + 0.07
  const edgeX = Math.cos(angle) * edgeOffset
  const edgeZ = -Math.sin(angle) * edgeOffset
  const x = dirX * centreDistance
  const z = dirZ * centreDistance

  return {
    centre: [x, y, z],
    length,
    width,
    angle,
    edges: [
      [x + edgeX, y + 0.001, z + edgeZ],
      [x - edgeX, y + 0.001, z - edgeZ],
    ],
  }
}
