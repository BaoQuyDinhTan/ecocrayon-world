import { expect, it } from 'vitest'
import { sceneCameraBlockerBoxes } from '../../../src/engine/camera/cameraBlockers'
import { distanceToPoint } from '../../../src/engine/collision/colliders'
import {
  FACTORY_DOOR_HEAD_RENDER_BOX,
  FACTORY_INTERIOR_BOUNDS,
  FACTORY_MODEL,
  FACTORY_WALL_HEIGHT,
  FACTORY_WALL_RENDER_BOXES,
} from '../../../src/engine/collision/worldModels'
import { FACTORY_CAMERA_BLOCKERS } from '../../../src/engine/factory/roomColliders'
import { stepPlayer } from '../../../src/engine/player/stepPlayer'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_SPAWN,
  FACTORY_STATIONS,
  nearestFactoryInteraction,
} from '../../../src/game/factory'
import type { Collider, PlayerState } from '../../../src/game/types'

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

const STATION_SOLIDS = FACTORY_MODEL.solids.filter(({ category }) => category === 'station')
const WALL_SOLIDS = FACTORY_MODEL.solids.filter(({ category }) => category === 'wall')

it('closes the interior wall above the exit door up to the ceiling', () => {
  const [x, y, z] = FACTORY_DOOR_HEAD_RENDER_BOX.position
  const [width, height, depth] = FACTORY_DOOR_HEAD_RENDER_BOX.size
  expect(x).toBe(0)
  expect(z).toBe(FACTORY_BOUNDS.maxZ)
  expect(width).toBeGreaterThanOrEqual(2.4)
  expect(depth).toBeGreaterThanOrEqual(0.3)
  expect(y - height / 2).toBeLessThanOrEqual(2.45)
  expect(y + height / 2).toBeGreaterThanOrEqual(FACTORY_WALL_HEIGHT)
})

it('pins the approved room bounds and door spawn', () => {
  expect(FACTORY_BOUNDS).toEqual({ minX: -7, maxX: 7, minZ: -5, maxZ: 5 })
  expect(FACTORY_SPAWN).toEqual({ x: 0, z: 4.4, yaw: Math.PI })
  expect(FACTORY_DOOR).toEqual({ x: 0, z: 5 })
})

it('derives the player-centre interior clamp from the wall faces and body radius', () => {
  expect(FACTORY_INTERIOR_BOUNDS.minX).toBeCloseTo(-6.45, 10)
  expect(FACTORY_INTERIOR_BOUNDS.maxX).toBeCloseTo(6.45, 10)
  expect(FACTORY_INTERIOR_BOUNDS.minZ).toBeCloseTo(-4.45, 10)
  expect(FACTORY_INTERIOR_BOUNDS.maxZ).toBeCloseTo(4.45, 10)
  expect(FACTORY_SPAWN.x).toBeGreaterThanOrEqual(FACTORY_INTERIOR_BOUNDS.minX)
  expect(FACTORY_SPAWN.x).toBeLessThanOrEqual(FACTORY_INTERIOR_BOUNDS.maxX)
  expect(FACTORY_SPAWN.z).toBeGreaterThanOrEqual(FACTORY_INTERIOR_BOUNDS.minZ)
  expect(FACTORY_SPAWN.z).toBeLessThanOrEqual(FACTORY_INTERIOR_BOUNDS.maxZ)
  expect(FACTORY_MODEL.bounds).toBe(FACTORY_INTERIOR_BOUNDS)
})

it('keeps the spawn inside the room and clear of every station and wall', () => {
  for (const solid of STATION_SOLIDS) {
    expect(distanceToPoint(solid.shape, FACTORY_SPAWN), solid.id).toBeGreaterThanOrEqual(0.6)
  }
  for (const solid of WALL_SOLIDS) {
    expect(distanceToPoint(solid.shape, FACTORY_SPAWN), solid.id).toBeGreaterThanOrEqual(0.4 - 1e-9)
  }
  expect(distanceToPoint(
    FACTORY_MODEL.solids.find(({ id }) => id === 'factory.door')?.shape
      ?? { kind: 'box', x: 0, z: 0, hw: 0, hd: 0 },
    FACTORY_SPAWN,
  )).toBeGreaterThanOrEqual(0.4 - 1e-9)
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

it('keeps station solids pairwise disjoint for sequential resolution', () => {
  expect(STATION_SOLIDS).toHaveLength(FACTORY_STATIONS.length)
  for (const [index, first] of STATION_SOLIDS.entries()) {
    for (const second of STATION_SOLIDS.slice(index + 1)) {
      expect(footprintGap(first.shape, second.shape), `${first.id} vs ${second.id}`).toBeGreaterThan(0)
    }
  }
})

it('keeps every station inside the interior faces', () => {
  for (const solid of STATION_SOLIDS) {
    if (solid.shape.kind !== 'box') throw new Error('station must be a box')
    expect(solid.shape.x - solid.shape.hw).toBeGreaterThan(FACTORY_BOUNDS.minX + 0.15)
    expect(solid.shape.x + solid.shape.hw).toBeLessThan(FACTORY_BOUNDS.maxX - 0.15)
    expect(solid.shape.z - solid.shape.hd).toBeGreaterThan(FACTORY_BOUNDS.minZ + 0.15)
    expect(solid.shape.z + solid.shape.hd).toBeLessThan(FACTORY_BOUNDS.maxZ - 0.15)
  }
})

it('builds camera blockers from the walls and stands, never the floor', () => {
  expect(FACTORY_CAMERA_BLOCKERS).toHaveLength(12)
  for (const box of FACTORY_CAMERA_BLOCKERS) {
    // Every blocker rises above the floor plane; a floor slab would sit at y ≈ 0.
    expect(box.position[1]).toBeGreaterThan(0.5)
    expect(box.size[1]).toBeGreaterThan(0)
  }
  const blockers = sceneCameraBlockerBoxes('factory', true)
  expect(blockers.slice(0, FACTORY_CAMERA_BLOCKERS.length)).toEqual(FACTORY_CAMERA_BLOCKERS)
  expect(blockers.length).toBeGreaterThanOrEqual(FACTORY_CAMERA_BLOCKERS.length)
  expect(sceneCameraBlockerBoxes('village', true)).not.toEqual(FACTORY_CAMERA_BLOCKERS)
})

function walkFactory(
  start: PlayerState,
  moveX: number,
  moveZ: number,
  frames: number,
  model: typeof FACTORY_MODEL = FACTORY_MODEL,
): PlayerState {
  let player = start
  for (let frame = 0; frame < frames; frame += 1) {
    player = stepPlayer(player, { moveX, moveZ, run: false }, 0.05, model)
  }
  return player
}

function at(x: number, z: number): PlayerState {
  return { position: { x, y: 0, z }, velocity: { x: 0, z: 0 }, yaw: 0 }
}

it('models every factory wall exactly at the approved shell', () => {
  const walls = new Map(
    WALL_SOLIDS.map(({ id, shape }) => [id, shape]),
  )
  expect(walls.size).toBe(5)
  expect(walls.get('factory.wall.north')).toEqual({ kind: 'box', x: 0, z: -5, hw: 7.2, hd: 0.15 })
  expect(walls.get('factory.wall.south.west')).toEqual({ kind: 'box', x: -4.1, z: 5, hw: 2.9, hd: 0.15 })
  expect(walls.get('factory.wall.south.east')).toEqual({ kind: 'box', x: 4.1, z: 5, hw: 2.9, hd: 0.15 })
  expect(walls.get('factory.wall.east')).toEqual({ kind: 'box', x: 7, z: 0, hw: 0.15, hd: 5 })
  expect(walls.get('factory.wall.west')).toEqual({ kind: 'box', x: -7, z: 0, hw: 0.15, hd: 5 })
})

it('renders the same five wall slabs that collide', () => {
  expect(FACTORY_WALL_RENDER_BOXES).toEqual([
    { position: [0, 2, -5], size: [14.4, 4, 0.3] },
    { position: [-4.1, 2, 5], size: [5.8, 4, 0.3] },
    { position: [4.1, 2, 5], size: [5.8, 4, 0.3] },
    { position: [7, 2, 0], size: [0.3, 4, 10] },
    { position: [-7, 2, 0], size: [0.3, 4, 10] },
  ])
  for (const box of FACTORY_WALL_RENDER_BOXES) {
    const matches = WALL_SOLIDS.filter(({ shape, bottom, top }) => (
      shape.kind === 'box'
      && shape.x === box.position[0]
      && shape.z === box.position[2]
      && shape.hw * 2 === box.size[0]
      && shape.hd * 2 === box.size[2]
      && top - bottom === box.size[1]
      && (top + bottom) / 2 === box.position[1]
    ))
    expect(matches).toHaveLength(1)
  }
})

it('stops the avatar body at the interior face on every wall', () => {
  expect(walkFactory(at(6, 0), 1, 0, 80).position.x).toBeCloseTo(6.45, 5)
  expect(walkFactory(at(-6, 0), -1, 0, 80).position.x).toBeCloseTo(-6.45, 5)
  expect(walkFactory(at(0, -4), 0, -1, 80).position.z).toBeCloseTo(-4.45, 5)
  expect(walkFactory(at(0, 4), 0, 1, 80).position.z).toBeCloseTo(4.45, 5)
})

it('keeps the storage crates and barrels visually and physically disjoint', () => {
  const storage = FACTORY_MODEL.solids.filter(({ id }) => (
    id.startsWith('factory.crate.') || id.startsWith('factory.barrel.')
  ))
  expect(storage).toHaveLength(5)
  for (const [index, first] of storage.entries()) {
    for (const second of storage.slice(index + 1)) {
      expect(footprintGap(first.shape, second.shape), `${first.id} vs ${second.id}`).toBeGreaterThan(0)
    }
  }
})

it('pins the exact closed-door footprint independent of the renderer', () => {
  const door = FACTORY_MODEL.solids.find(({ id }) => id === 'factory.door')
  expect(door?.shape).toEqual({ kind: 'box', x: 0, z: 4.9, hw: 1.2, hd: 0.05 })
  expect(door?.bottom).toBe(0)
  expect(door?.top).toBeCloseTo(2.45, 9)
  expect(door?.camera).toBe(false)
})

it('stops the body on the shell solids even when the safety clamp is widened', () => {
  const widened = { ...FACTORY_MODEL, bounds: FACTORY_BOUNDS }
  expect(walkFactory(at(6, 0), 1, 0, 80, widened).position.x).toBeCloseTo(6.45, 5)
  expect(walkFactory(at(-6, 0), -1, 0, 80, widened).position.x).toBeCloseTo(-6.45, 5)
  expect(walkFactory(at(0, -4), 0, -1, 80, widened).position.z).toBeCloseTo(-4.45, 5)
  // The closed door solid, not the bounds clamp, stops the doorway.
  expect(walkFactory(at(0, 3.5), 0, 1, 80, widened).position.z).toBeCloseTo(4.45, 5)
})

it('closes the doorway void but keeps the threshold and door prompt working', () => {
  const threshold = FACTORY_MODEL.surfaces.find(({ id }) => id === 'factory.threshold')
  expect(threshold).toBeDefined()
  expect(threshold?.category).toBe('threshold')
  expect(threshold?.top).toBeCloseTo(0.08, 9)
  if (!threshold) throw new Error('threshold missing')
  expect(threshold.shape.z + threshold.shape.hd).toBeLessThanOrEqual(FACTORY_BOUNDS.maxZ)
  expect(threshold.shape.z - threshold.shape.hd).toBeGreaterThanOrEqual(FACTORY_BOUNDS.minZ)

  const doorway = walkFactory(at(0, 3.5), 0, 1, 80)
  expect(doorway.position.z).toBeCloseTo(4.45, 5)
  expect(doorway.position.z).toBeLessThanOrEqual(FACTORY_BOUNDS.maxZ - 0.4)
  expect(doorway.position.y).toBeCloseTo(0.08, 6)
  expect(nearestFactoryInteraction({ x: doorway.position.x, z: doorway.position.z }, 0)).toBe('door')

  const wall = walkFactory(at(4.1, 3.5), 0, 1, 80)
  expect(wall.position.z).toBeCloseTo(4.45, 5)
})

it('models solid crates, barrels and the doorway stop inside the room', () => {
  const byId = new Map(FACTORY_MODEL.solids.map((solid) => [solid.id, solid]))
  for (const [id, kind] of [
    ['factory.crate.0', 'box'],
    ['factory.crate.1', 'box'],
    ['factory.crate.2', 'box'],
    ['factory.barrel.0', 'circle'],
    ['factory.barrel.1', 'circle'],
    ['factory.door', 'box'],
  ] as const) {
    const solid = byId.get(id)
    expect(solid, id).toBeDefined()
    expect(solid?.shape.kind).toBe(kind)
    expect(solid?.category).toBe('prop')
    const { hw, hd } = solid?.shape.kind === 'box'
      ? { hw: solid.shape.hw, hd: solid.shape.hd }
      : { hw: solid?.shape.r ?? 0, hd: solid?.shape.r ?? 0 }
    expect((solid?.shape.x ?? 0) - hw, id).toBeGreaterThanOrEqual(FACTORY_BOUNDS.minX)
    expect((solid?.shape.x ?? 0) + hw, id).toBeLessThanOrEqual(FACTORY_BOUNDS.maxX)
    expect((solid?.shape.z ?? 0) - hd, id).toBeGreaterThanOrEqual(FACTORY_BOUNDS.minZ)
    expect((solid?.shape.z ?? 0) + hd, id).toBeLessThanOrEqual(FACTORY_BOUNDS.maxZ)
  }

  const door = byId.get('factory.door')
  expect(door?.top).toBeGreaterThan(2)
  expect(distanceToPoint(door?.shape ?? { kind: 'box', x: 0, z: 0, hw: 0, hd: 0 }, { x: 0, z: 4.35 }))
    .toBeGreaterThanOrEqual(0.5 - 1e-9)
})
