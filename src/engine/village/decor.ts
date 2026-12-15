import {
  distanceToRect,
  distanceToSegment,
  GARDEN_FENCE,
  GARDEN_GATE_BAR,
  GARDEN_GATE_PILLARS,
  HERO_FOOTPRINTS,
  mulberry32,
  PLAZA_RADIUS,
  TREE_SPOTS,
  VILLAGE_PATHS,
  WORLD_HALF,
  ZONE_ANCHORS,
} from '../worldLayout'
import {
  ROUTE_CLEARANCE,
  VILLAGE_CLEARANCES,
  VILLAGE_ROUTE_PATHS,
} from '../worldRoutes'

export type TreeVariant = 'broadleaf' | 'pine' | 'poplar'

const TREE_VARIANT_ORDER: readonly TreeVariant[] = ['broadleaf', 'pine', 'poplar']

/** Deterministic family assignment for the fixed collider tree spots. */
export function treeVariant(index: number): TreeVariant {
  const normalized = ((Math.trunc(index) * 5 + 2) % TREE_VARIANT_ORDER.length
    + TREE_VARIANT_ORDER.length) % TREE_VARIANT_ORDER.length
  return TREE_VARIANT_ORDER[normalized] ?? 'broadleaf'
}

export interface DecorPoint {
  x: number
  z: number
  s: number
}

export interface DecorSet {
  bushes: DecorPoint[]
  flowers: DecorPoint[]
  stones: DecorPoint[]
  grass: DecorPoint[]
}

type DecorKind = keyof DecorSet

interface Clearance {
  radius: number
  path: number
  plaza: number
  building: number
  spacing: number
}

export const DECOR_CLEARANCE: Record<DecorKind, Clearance> = {
  // Bushes and large stones are solid; their clearance radius is the largest
  // visual footprint so the generator keeps the whole mesh off a route.
  bushes: { radius: 0.7, path: 2.0, plaza: PLAZA_RADIUS + 0.4, building: 1.4, spacing: 1.0 },
  flowers: { radius: 0.18, path: 1.25, plaza: PLAZA_RADIUS + 0.1, building: 0.8, spacing: 0.45 },
  stones: { radius: 0.33, path: 1.35, plaza: PLAZA_RADIUS + 0.1, building: 0.9, spacing: 0.55 },
  grass: { radius: 0.12, path: 0.95, plaza: PLAZA_RADIUS + 0.05, building: 0.7, spacing: 0.32 },
}

/** Solid bush volume: top height scaled by the instance size. */
export const BUSH_SOLID_HEIGHT = 0.72
const BUSH_SOLID_RADIUS_SCALE = 0.55

/** Stones below this solid radius stay decorative rather than becoming bodies. */
export const LARGE_STONE_MIN_RADIUS = 0.2
const STONE_SOLID_RADIUS_SCALE = 0.26

/** Solid stone height, scaled by the instance size. */
export const STONE_SOLID_HEIGHT = 0.25

export function bushSolidRadius(point: DecorPoint): number {
  return BUSH_SOLID_RADIUS_SCALE * point.s
}

export function stoneSolidRadius(point: DecorPoint): number {
  return STONE_SOLID_RADIUS_SCALE * point.s
}

export function isLargeStone(point: DecorPoint): boolean {
  return stoneSolidRadius(point) >= LARGE_STONE_MIN_RADIUS
}

const SOLID_DECOR: ReadonlySet<DecorKind> = new Set(['bushes', 'stones'])

/** True when a solid decor point would narrow a required interaction route. */
function blocksRequiredRoute(x: number, z: number, radius: number): boolean {
  for (const clearance of VILLAGE_CLEARANCES) {
    if (Math.hypot(clearance.x - x, clearance.z - z) < ROUTE_CLEARANCE + radius) return true
  }
  for (const path of VILLAGE_ROUTE_PATHS) {
    for (let index = 0; index < path.points.length - 1; index += 1) {
      const from = path.points[index]
      const to = path.points[index + 1]
      if (!from || !to) continue
      if (distanceToSegment(x, z, from.x, from.z, to.x, to.z) < ROUTE_CLEARANCE + radius) {
        return true
      }
    }
  }
  return false
}

const CLUSTERS: Record<DecorKind, { count: number; min: number; max: number }> = {
  bushes: { count: 14, min: 1, max: 1 },
  flowers: { count: 12, min: 3, max: 5 },
  stones: { count: 14, min: 3, max: 5 },
  grass: { count: 16, min: 3, max: 6 },
}

const SEEDS: Record<DecorKind, number> = {
  bushes: 0x8a11,
  flowers: 0xf10a,
  stones: 0x51a7,
  grass: 0x33c2,
}

function insideCircle(x: number, z: number, radius: number): boolean {
  return Math.hypot(x, z) < radius
}

function nearFixedBlocker(
  x: number,
  z: number,
  kind: DecorKind,
  clearance: Clearance,
  placed: DecorSet,
): boolean {
  if (insideCircle(x, z, clearance.plaza + clearance.radius)
    || Math.abs(x) > WORLD_HALF - clearance.radius - 1) {
    return true
  }
  if (Math.abs(z) > WORLD_HALF - clearance.radius - 1) return true
  if (SOLID_DECOR.has(kind) && blocksRequiredRoute(x, z, clearance.radius)) return true

  for (const rect of [
    ...Object.values(HERO_FOOTPRINTS),
    ...GARDEN_FENCE,
    GARDEN_GATE_BAR,
    ...GARDEN_GATE_PILLARS,
  ]) {
    if (distanceToRect(rect, x, z) < clearance.building + clearance.radius) return true
  }
  for (const anchor of Object.values(ZONE_ANCHORS)) {
    if (Math.hypot(anchor.x - x, anchor.z - z) < 1.4 + clearance.radius) return true
  }
  for (const path of VILLAGE_PATHS) {
    if (distanceToSegment(x, z, 0, 0, path.target.x, path.target.z)
      < path.width / 2 + clearance.path + clearance.radius) return true
  }
  for (const tree of TREE_SPOTS) {
    if (Math.hypot(tree.x - x, tree.z - z) < 0.9 + clearance.radius) return true
  }
  // Solid bushes and stones must not overlap each other or merge into an
  // unreadable blob; flowers and grass may nestle beside either.
  for (const other of placed.bushes) {
    const spacing = kind === 'bushes' ? 1.2 : SOLID_DECOR.has(kind) ? 1.1 : clearance.spacing
    if (Math.hypot(other.x - x, other.z - z) < spacing) return true
  }
  for (const other of placed.stones) {
    const spacing = kind === 'bushes' ? 1.1 : SOLID_DECOR.has(kind) ? 0.7 : clearance.spacing
    if (Math.hypot(other.x - x, other.z - z) < spacing) return true
  }
  return false
}

/**
 * Deterministic set dressing. Every point clears the plaza, hero footprints,
 * garden fence/gate, zone anchors, required interaction routes, walkways,
 * boundary and fixed tree colliders. Bushes and large stones are solid and are
 * published by `worldModels`; flowers and grass stay decorative.
 */
export function generateDecor(): DecorSet {
  const result: DecorSet = { bushes: [], flowers: [], stones: [], grass: [] }

  for (const kind of Object.keys(CLUSTERS) as DecorKind[]) {
    const clearance = DECOR_CLEARANCE[kind]
    const cluster = CLUSTERS[kind]
    const rand = mulberry32(SEEDS[kind])

    for (let index = 0; index < cluster.count; index += 1) {
      let centreX = 0
      let centreZ = 0
      let foundCentre = false
      for (let attempt = 0; attempt < 500 && !foundCentre; attempt += 1) {
        centreX = (rand() * 2 - 1) * (WORLD_HALF - 2)
        centreZ = (rand() * 2 - 1) * (WORLD_HALF - 2)
        if (!nearFixedBlocker(centreX, centreZ, kind, clearance, result)) foundCentre = true
      }
      if (!foundCentre) continue

      const size = cluster.min + Math.floor(rand() * (cluster.max - cluster.min + 1))
      for (let member = 0; member < size; member += 1) {
        const angle = rand() * Math.PI * 2
        const distance = member === 0 ? 0 : 0.18 + rand() * 0.5
        const x = centreX + Math.cos(angle) * distance
        const z = centreZ + Math.sin(angle) * distance
        if (nearFixedBlocker(x, z, kind, clearance, result)) continue
        if (result[kind].some((point) => Math.hypot(point.x - x, point.z - z) < clearance.spacing * 0.7)) {
          continue
        }
        result[kind].push({ x, z, s: 0.75 + rand() * 0.5 })
      }
    }
  }

  return result
}

/** Built once; consumers may read but never mutate this shared placement. */
export const DECOR: DecorSet = generateDecor()
