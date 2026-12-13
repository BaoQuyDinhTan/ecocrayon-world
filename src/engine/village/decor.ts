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
  bushes: { radius: 0.46, path: 2.0, plaza: PLAZA_RADIUS + 0.4, building: 1.4, spacing: 1.0 },
  flowers: { radius: 0.18, path: 1.25, plaza: PLAZA_RADIUS + 0.1, building: 0.8, spacing: 0.45 },
  stones: { radius: 0.24, path: 1.35, plaza: PLAZA_RADIUS + 0.1, building: 0.9, spacing: 0.55 },
  grass: { radius: 0.12, path: 0.95, plaza: PLAZA_RADIUS + 0.05, building: 0.7, spacing: 0.32 },
}

const CLUSTERS: Record<DecorKind, { count: number; min: number; max: number }> = {
  bushes: { count: 14, min: 1, max: 1 },
  flowers: { count: 12, min: 3, max: 5 },
  stones: { count: 10, min: 3, max: 5 },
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
  // Keep kinds legible from each other: a flower may sit beside a stone, but
  // bushes and other same-kind clusters must not merge into an unreadable blob.
  for (const other of [...placed.bushes, ...placed.stones]) {
    if (Math.hypot(other.x - x, other.z - z) < (kind === 'bushes' ? 1.2 : clearance.spacing)) {
      return true
    }
  }
  return false
}

/**
 * Deterministic non-solid set dressing. Every point clears the plaza, hero
 * footprints, garden fence/gate, zone anchors, walkways, boundary and the fixed
 * tree colliders, so decoration never hides a route or pretends to be solid.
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
