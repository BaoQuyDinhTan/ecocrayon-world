import { expect, it } from 'vitest'
import { distanceToPoint } from '../../../src/engine/collision/colliders'
import { VILLAGE_MODEL, modelForScene } from '../../../src/engine/collision/worldModels'
import {
  PLAZA_RADIUS,
  TREE_SPOTS,
  VILLAGE_PATHS,
  WORLD_BOUNDS,
  ZONE_ANCHORS,
} from '../../../src/engine/worldLayout'

// --- Verbatim intent from the plan (Task 8, Step 1; migrated to the model) ---

it('keeps the plaza free of colliders', () => {
  for (const solid of VILLAGE_MODEL.solids) {
    expect(distanceToPoint(solid.shape, { x: 0, z: 0 }), solid.id).toBeGreaterThan(3)
  }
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
  expect(VILLAGE_MODEL.bounds).toBe(WORLD_BOUNDS)
})

it('anchors all six zones exactly once', () => {
  expect(Object.keys(ZONE_ANCHORS).sort()).toEqual(['factory', 'gallery', 'garden', 'plaza', 'school', 'studio'])
})

it('lets the player stand at every zone anchor', () => {
  const model = modelForScene('village', true)
  for (const a of Object.values(ZONE_ANCHORS)) {
    for (const solid of model.solids) {
      expect(distanceToPoint(solid.shape, a), `${solid.id} at anchor`).toBeGreaterThanOrEqual(0.4)
    }
  }
})

/** Separation between two solid footprints; > 0 means they do not overlap. */
function footprintGap(
  a: (typeof VILLAGE_MODEL)['solids'][number]['shape'],
  b: (typeof VILLAGE_MODEL)['solids'][number]['shape'],
): number {
  if (a.kind === 'circle' && b.kind === 'circle') {
    return Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r
  }
  if (a.kind === 'box' && b.kind === 'box') {
    const dx = Math.max(Math.abs(a.x - b.x) - a.hw - b.hw, 0)
    const dz = Math.max(Math.abs(a.z - b.z) - a.hd - b.hd, 0)
    return Math.hypot(dx, dz)
  }
  const box = a.kind === 'box' ? a : b
  const circle = a.kind === 'circle' ? a : b
  if (box.kind !== 'box' || circle.kind !== 'circle') throw new Error('mixed footprints expected')
  const dx = Math.max(Math.abs(circle.x - box.x) - box.hw, 0)
  const dz = Math.max(Math.abs(circle.z - box.z) - box.hd, 0)
  return Math.hypot(dx, dz) - circle.r
}

it('keeps structural solids from overlapping each other', () => {
  // The iterative solver now resolves overlapping prop clusters, but building,
  // fence, pillar and tree footprints remain a clean structural skeleton.
  const structural = VILLAGE_MODEL.solids.filter(({ id, category }) => (
    category === 'building' || category === 'fence' || id.startsWith('village.tree.')
  ))
  for (const [index, first] of structural.entries()) {
    for (const second of structural.slice(index + 1)) {
      expect(
        footprintGap(first.shape, second.shape),
        `${first.id} vs ${second.id}`,
      ).toBeGreaterThan(0)
    }
  }
})

it('keeps every village solid inside the world bounds', () => {
  for (const { id, shape } of VILLAGE_MODEL.solids) {
    const hw = shape.kind === 'box' ? shape.hw : shape.r
    const hd = shape.kind === 'box' ? shape.hd : shape.r
    expect(shape.x - hw, id).toBeGreaterThanOrEqual(WORLD_BOUNDS.minX)
    expect(shape.x + hw, id).toBeLessThanOrEqual(WORLD_BOUNDS.maxX)
    expect(shape.z - hd, id).toBeGreaterThanOrEqual(WORLD_BOUNDS.minZ)
    expect(shape.z + hd, id).toBeLessThanOrEqual(WORLD_BOUNDS.maxZ)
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
