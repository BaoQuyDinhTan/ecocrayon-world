import { expect, it } from 'vitest'
import { sceneCameraBlockerBoxes } from '../../../src/engine/camera/cameraBlockers'
import { distanceToPoint } from '../../../src/engine/collision/colliders'
import { FACTORY_CAMERA_BLOCKERS, FACTORY_COLLIDERS } from '../../../src/engine/factory/roomColliders'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_SPAWN,
  FACTORY_STATIONS,
  nearestFactoryInteraction,
} from '../../../src/game/factory'
import type { Collider } from '../../../src/game/types'

/** Separation between two collider footprints; > 0 means they do not overlap. */
function footprintGap(a: Collider, b: Collider): number {
  if (a.kind === 'circle' && b.kind === 'circle') {
    return Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r
  }
  if (a.kind === 'box' && b.kind === 'box') {
    const dx = Math.max(Math.abs(a.x - b.x) - a.hw - b.hw, 0)
    const dz = Math.max(Math.abs(a.z - b.z) - a.hd - b.hd, 0)
    return Math.hypot(dx, dz)
  }
  const box = a.kind === 'box' ? a : (b as Extract<Collider, { kind: 'box' }>)
  const circle = a.kind === 'circle' ? a : (b as Extract<Collider, { kind: 'circle' }>)
  const dx = Math.max(Math.abs(circle.x - box.x) - box.hw, 0)
  const dz = Math.max(Math.abs(circle.z - box.z) - box.hd, 0)
  return Math.hypot(dx, dz) - circle.r
}

it('pins the approved room bounds and door spawn', () => {
  expect(FACTORY_BOUNDS).toEqual({ minX: -7, maxX: 7, minZ: -5, maxZ: 5 })
  expect(FACTORY_SPAWN).toEqual({ x: 0, z: 4.4, yaw: Math.PI })
  expect(FACTORY_DOOR).toEqual({ x: 0, z: 5 })
})

it('keeps the spawn inside the room and clear of every station collider', () => {
  expect(FACTORY_SPAWN.x - FACTORY_BOUNDS.minX).toBeGreaterThanOrEqual(0.6)
  expect(FACTORY_BOUNDS.maxX - FACTORY_SPAWN.x).toBeGreaterThanOrEqual(0.6)
  expect(FACTORY_SPAWN.z - FACTORY_BOUNDS.minZ).toBeGreaterThanOrEqual(0.6)
  expect(FACTORY_BOUNDS.maxZ - FACTORY_SPAWN.z).toBeCloseTo(0.6)
  for (const collider of FACTORY_COLLIDERS) {
    expect(distanceToPoint(collider, FACTORY_SPAWN)).toBeGreaterThanOrEqual(0.6)
  }
})

it('puts the door trigger within reach once the player turns to it', () => {
  // The approved spawn faces into the room (yaw π), so the door sits behind it.
  expect(nearestFactoryInteraction({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z }, Math.PI)).toBeNull()
  expect(nearestFactoryInteraction({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z }, 0)).toBe('door')
})

it('lists the eight ordered stations inside the room', () => {
  expect(FACTORY_STATIONS.map(({ id }) => id)).toEqual([
    'receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack',
  ])
  for (const station of FACTORY_STATIONS) {
    expect(station.x).toBeGreaterThan(FACTORY_BOUNDS.minX + 0.6)
    expect(station.x).toBeLessThan(FACTORY_BOUNDS.maxX - 0.6)
    expect(station.z).toBeGreaterThan(FACTORY_BOUNDS.minZ + 0.6)
    expect(station.z).toBeLessThan(FACTORY_BOUNDS.maxZ - 0.6)
  }
})

it('keeps station colliders pairwise disjoint for sequential resolution', () => {
  expect(FACTORY_COLLIDERS).toHaveLength(FACTORY_STATIONS.length)
  for (const [index, first] of FACTORY_COLLIDERS.entries()) {
    for (const second of FACTORY_COLLIDERS.slice(index + 1)) {
      expect(footprintGap(first, second)).toBeGreaterThan(0)
    }
  }
})

it('builds camera blockers from the walls and stands, never the floor', () => {
  expect(FACTORY_CAMERA_BLOCKERS).toHaveLength(12)
  for (const box of FACTORY_CAMERA_BLOCKERS) {
    // Every blocker rises above the floor plane; a floor slab would sit at y ≈ 0.
    expect(box.position[1]).toBeGreaterThan(0.5)
    expect(box.size[1]).toBeGreaterThan(0)
  }
  expect(sceneCameraBlockerBoxes('factory', true)).toEqual(FACTORY_CAMERA_BLOCKERS)
  expect(sceneCameraBlockerBoxes('village', true)).not.toEqual(FACTORY_CAMERA_BLOCKERS)
})
