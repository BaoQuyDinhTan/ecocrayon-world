import { expect, it } from 'vitest'
import { distanceToPoint } from '../../../src/engine/collision/colliders'
import {
  PLAZA_RADIUS,
  TREE_SPOTS,
  VILLAGE_COLLIDERS,
  VILLAGE_PATHS,
  WORLD_BOUNDS,
  ZONE_ANCHORS,
} from '../../../src/engine/worldLayout'
import type { Collider } from '../../../src/game/types'

// --- Verbatim from the plan (Task 8, Step 1) ---

it('keeps the plaza free of colliders', () => {
  for (const c of VILLAGE_COLLIDERS) expect(distanceToPoint(c, { x: 0, z: 0 })).toBeGreaterThan(3)
})
it('places every zone anchor inside the bounds', () => {
  for (const a of Object.values(ZONE_ANCHORS)) {
    expect(Math.abs(a.x)).toBeLessThanOrEqual(28)
    expect(Math.abs(a.z)).toBeLessThanOrEqual(28)
  }
})

// --- Collider/layout sanity ---

it('bounds the village to 60 × 60', () => {
  expect(WORLD_BOUNDS).toEqual({ minX: -30, maxX: 30, minZ: -30, maxZ: 30 })
})

it('anchors all six zones exactly once', () => {
  expect(Object.keys(ZONE_ANCHORS).sort()).toEqual(['factory', 'gallery', 'garden', 'plaza', 'school', 'studio'])
})

it('lets the player stand at every zone anchor', () => {
  for (const a of Object.values(ZONE_ANCHORS)) {
    for (const c of VILLAGE_COLLIDERS) {
      expect(distanceToPoint(c, a)).toBeGreaterThanOrEqual(0.4)
    }
  }
})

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

it('keeps colliders from overlapping each other', () => {
  // Task 6 review ruling: sequential per-collider push-out is only sound when
  // colliders never overlap, so the village must ship disjoint footprints.
  for (const [i, a] of VILLAGE_COLLIDERS.entries()) {
    for (const b of VILLAGE_COLLIDERS.slice(i + 1)) {
      expect(footprintGap(a, b)).toBeGreaterThan(0)
    }
  }
})

it('scatters vegetation around the village', () => {
  expect(TREE_SPOTS.length).toBeGreaterThanOrEqual(12)
})


it('renders one walkway per hero zone from the shared plaza radius', () => {
  expect(PLAZA_RADIUS).toBe(6)
  expect(VILLAGE_PATHS.map(({ zone }) => zone).sort())
    .toEqual(['factory', 'gallery', 'garden', 'school', 'studio'])
  for (const path of VILLAGE_PATHS) {
    expect(path.width).toBe(1.6)
    expect(path.target).toBe(ZONE_ANCHORS[path.zone])
  }
})
