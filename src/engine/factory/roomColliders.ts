import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_SPAWN,
  FACTORY_STATIONS,
} from '../../game/factory'
import type { Collider } from '../../game/types'
import type { LayoutBox } from '../worldLayout'

export { FACTORY_BOUNDS, FACTORY_DOOR, FACTORY_SPAWN, FACTORY_STATIONS }

/** Half extents of a station stand's footprint. */
export const FACTORY_STATION_HALF_WIDTH = 0.65
export const FACTORY_STATION_HALF_DEPTH = 0.5

/**
 * Station stand footprints. They are disjoint along x, so the sequential
 * push-out in `resolveMove` stays sound; the room walls are handled by
 * `FACTORY_BOUNDS` for locomotion and by the camera blockers below.
 */
export const FACTORY_COLLIDERS: Collider[] = FACTORY_STATIONS.map(({ x, z }) => ({
  kind: 'box',
  x,
  z,
  hw: FACTORY_STATION_HALF_WIDTH,
  hd: FACTORY_STATION_HALF_DEPTH,
}))

/** Vertical span and depth of the rendered walls. */
export const FACTORY_WALL_HEIGHT = 4
const WALL_THICKNESS = 0.3
const WALL_OVERLAP = 0.4
const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ

/** Solid wall slabs for the camera ray; the floor is deliberately absent. */
export const FACTORY_WALL_BLOCKERS: LayoutBox[] = [
  { position: [0, FACTORY_WALL_HEIGHT / 2, FACTORY_BOUNDS.minZ], size: [ROOM_WIDTH + WALL_OVERLAP, FACTORY_WALL_HEIGHT, WALL_THICKNESS] },
  { position: [0, FACTORY_WALL_HEIGHT / 2, FACTORY_BOUNDS.maxZ], size: [ROOM_WIDTH + WALL_OVERLAP, FACTORY_WALL_HEIGHT, WALL_THICKNESS] },
  { position: [FACTORY_BOUNDS.minX, FACTORY_WALL_HEIGHT / 2, 0], size: [WALL_THICKNESS, FACTORY_WALL_HEIGHT, ROOM_DEPTH] },
  { position: [FACTORY_BOUNDS.maxX, FACTORY_WALL_HEIGHT / 2, 0], size: [WALL_THICKNESS, FACTORY_WALL_HEIGHT, ROOM_DEPTH] },
]

/** Camera obstruction for the station stands, matching their render boxes. */
export const FACTORY_STATION_BLOCKERS: LayoutBox[] = FACTORY_STATIONS.map(({ x, z }) => ({
  position: [x, 0.8, z],
  size: [FACTORY_STATION_HALF_WIDTH * 2, 1.6, FACTORY_STATION_HALF_DEPTH * 2],
}))

export const FACTORY_CAMERA_BLOCKERS: readonly LayoutBox[] = [
  ...FACTORY_WALL_BLOCKERS,
  ...FACTORY_STATION_BLOCKERS,
]
