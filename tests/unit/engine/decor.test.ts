import { expect, it } from 'vitest'
import {
  DECOR,
  DECOR_CLEARANCE,
  generateDecor,
  treeVariant,
} from '../../../src/engine/village/decor'
import {
  distanceToRect,
  distanceToSegment,
  GARDEN_FENCE,
  GARDEN_GATE_BAR,
  GARDEN_GATE_PILLARS,
  HERO_FOOTPRINTS,
  PLAZA_RADIUS,
  TREE_SPOTS,
  VILLAGE_PATHS,
  WORLD_HALF,
  ZONE_ANCHORS,
} from '../../../src/engine/worldLayout'

const KINDS = ['bushes', 'flowers', 'stones', 'grass'] as const

it('assigns a deterministic tree family and uses every family', () => {
  expect(Array.from({ length: 12 }, (_, index) => treeVariant(index)))
    .toEqual(Array.from({ length: 12 }, (_, index) => treeVariant(index)))
  expect(new Set(Array.from({ length: 12 }, (_, index) => treeVariant(index)))).toEqual(
    new Set(['broadleaf', 'pine', 'poplar']),
  )
  expect(treeVariant(-4)).toBe(treeVariant(2))
  expect(treeVariant(2.9)).toBe(treeVariant(2))
})

it('generates the same full decor set on every call', () => {
  expect(generateDecor()).toEqual(DECOR)
  expect(DECOR).not.toBe(generateDecor())
})

it('places enough of every decor kind', () => {
  expect(DECOR.bushes.length).toBeGreaterThan(8)
  expect(DECOR.flowers.length).toBeGreaterThan(24)
  expect(DECOR.stones.length).toBeGreaterThan(12)
  expect(DECOR.grass.length).toBeGreaterThan(32)
  for (const kind of KINDS) {
    for (const point of DECOR[kind]) {
      expect(Number.isFinite(point.x) && Number.isFinite(point.z)).toBe(true)
      expect(point.s).toBeGreaterThanOrEqual(0.75)
      expect(point.s).toBeLessThanOrEqual(1.25)
    }
  }
})

it('keeps every decorative point clear of routes, buildings, anchors and bounds', () => {
  for (const kind of KINDS) {
    const clearance = DECOR_CLEARANCE[kind]
    for (const point of DECOR[kind]) {
      const where = `${kind} at ${point.x.toFixed(2)},${point.z.toFixed(2)}`
      expect(Math.hypot(point.x, point.z), `${where} plaza`)
        .toBeGreaterThan(PLAZA_RADIUS + clearance.radius)
      expect(Math.abs(point.x), `${where} x bound`).toBeLessThan(WORLD_HALF)
      expect(Math.abs(point.z), `${where} z bound`).toBeLessThan(WORLD_HALF)

      for (const rect of [
        ...Object.values(HERO_FOOTPRINTS),
        ...GARDEN_FENCE,
        GARDEN_GATE_BAR,
        ...GARDEN_GATE_PILLARS,
      ]) {
        expect(distanceToRect(rect, point.x, point.z), `${where} building clearance`)
          .toBeGreaterThan(clearance.building + clearance.radius)
      }
      for (const anchor of Object.values(ZONE_ANCHORS)) {
        expect(Math.hypot(anchor.x - point.x, anchor.z - point.z), `${where} anchor clearance`)
          .toBeGreaterThan(1.4 + clearance.radius)
      }
      for (const path of VILLAGE_PATHS) {
        expect(
          distanceToSegment(point.x, point.z, 0, 0, path.target.x, path.target.z),
          `${where} path clearance`,
        ).toBeGreaterThan(path.width / 2 + clearance.path + clearance.radius)
      }
      for (const tree of TREE_SPOTS) {
        expect(Math.hypot(tree.x - point.x, tree.z - point.z), `${where} tree clearance`)
          .toBeGreaterThan(0.9 + clearance.radius)
      }
    }
  }
})

it('leaves the garden gate corridor free of decoration', () => {
  for (const kind of KINDS) {
    for (const point of DECOR[kind]) {
      expect(
        distanceToRect(GARDEN_GATE_BAR, point.x, point.z),
        `${kind} must not sit in the gate gap`,
      ).toBeGreaterThan(DECOR_CLEARANCE[kind].building)
    }
  }
})

it('distributes decoration around the village rather than one corner', () => {
  const quadrants = new Set<string>()
  for (const kind of KINDS) {
    for (const point of DECOR[kind]) {
      quadrants.add(`${point.x < 0 ? 'w' : 'e'}${point.z < 0 ? 'n' : 's'}`)
    }
  }
  expect(quadrants).toEqual(new Set(['wn', 'ws', 'en', 'es']))
})
