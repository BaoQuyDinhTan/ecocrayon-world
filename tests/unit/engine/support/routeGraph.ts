import type { Point2 } from '../../../../src/engine/collision/colliders'
import { distanceToPoint } from '../../../../src/engine/collision/colliders'
import type { WorldModel } from '../../../../src/engine/collision/modelTypes'

/**
 * Test-only clearance graph (spec §2.6): a grid BFS inflated by the player
 * radius proves the same routes the browser later walks with real keys. It is
 * deliberately not a runtime navmesh.
 */

const CELL = 0.2
const ORTHOGONAL = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const

export interface ReachedGrid {
  model: WorldModel
  radius: number
  visited: Uint8Array
  cols: number
  rows: number
  minX: number
  minZ: number
}

export function freePoint(model: WorldModel, point: Point2, radius = 0.4): boolean {
  if (
    point.x < model.bounds.minX
    || point.x > model.bounds.maxX
    || point.z < model.bounds.minZ
    || point.z > model.bounds.maxZ
  ) {
    return false
  }
  return model.solids.every((solid) => distanceToPoint(solid.shape, point) >= radius - 1e-9)
}

function nearestCell(origin: number, value: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.round((value - origin) / CELL)))
}

/**
 * Flood-fill every grid cell a player-radius circle can occupy from `start`.
 * Diagonal steps require both orthogonal neighbours to be free, so the path
 * can never squeeze through a collider corner.
 */
export function reachableFrom(model: WorldModel, start: Point2, radius = 0.4): ReachedGrid {
  const minX = model.bounds.minX
  const minZ = model.bounds.minZ
  const cols = Math.floor((model.bounds.maxX - model.bounds.minX) / CELL) + 1
  const rows = Math.floor((model.bounds.maxZ - model.bounds.minZ) / CELL) + 1
  const visited = new Uint8Array(cols * rows)
  const free = new Int8Array(cols * rows).fill(-1)
  const index = (col: number, row: number) => row * cols + col
  const isFree = (col: number, row: number): boolean => {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return false
    const key = index(col, row)
    const cached = free[key]
    if (cached !== -1) return cached === 1
    const point = { x: minX + col * CELL, z: minZ + row * CELL }
    const result = freePoint(model, point, radius)
    free[key] = result ? 1 : 0
    return result
  }

  const startCol = nearestCell(minX, start.x, cols)
  const startRow = nearestCell(minZ, start.z, rows)
  if (!isFree(startCol, startRow)) {
    throw new Error(`route start ${start.x},${start.z} is not a free ${radius} m point`)
  }

  const queue: number[] = [index(startCol, startRow)]
  visited[queue[0] ?? 0] = 1
  for (let head = 0; head < queue.length; head += 1) {
    const key = queue[head] ?? 0
    const col = key % cols
    const row = Math.floor(key / cols)
    for (const [dx, dz] of ORTHOGONAL) {
      const nextCol = col + dx
      const nextRow = row + dz
      if (!isFree(nextCol, nextRow)) continue
      const next = index(nextCol, nextRow)
      if (visited[next] === 1) continue
      visited[next] = 1
      queue.push(next)
    }
    for (const [dx, dz] of DIAGONAL) {
      const nextCol = col + dx
      const nextRow = row + dz
      if (!isFree(nextCol, nextRow)) continue
      if (!isFree(col + dx, row) || !isFree(col, row + dz)) continue
      const next = index(nextCol, nextRow)
      if (visited[next] === 1) continue
      visited[next] = 1
      queue.push(next)
    }
  }

  return { model, radius, visited, cols, rows, minX, minZ }
}

/** A reached cell whose centre is within a cell of the required point. */
export function reaches(reached: ReachedGrid, point: Point2): boolean {
  const col = nearestCell(reached.minX, point.x, reached.cols)
  const row = nearestCell(reached.minZ, point.z, reached.rows)
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      const c = col + dc
      const r = row + dr
      if (c < 0 || r < 0 || c >= reached.cols || r >= reached.rows) continue
      if (reached.visited[r * reached.cols + c] !== 1) continue
      const x = reached.minX + c * CELL
      const z = reached.minZ + r * CELL
      if (Math.hypot(x - point.x, z - point.z) <= CELL * 1.5) return true
    }
  }
  return false
}
