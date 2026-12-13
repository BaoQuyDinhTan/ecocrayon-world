import type { Collider, ZoneId } from '../game/types'
import type { Bounds, Point2 } from './collision/colliders'

/**
 * Single source of truth for the village's physical layout (spec §6): a flat
 * 60 × 60 world with the plaza at the centre and five hero buildings ringing
 * it. `Village`/`HeroBuilding` render from these values, so the visuals can
 * never drift away from the colliders the player collides against.
 */

/** Half extent of the square playfield; x/z ∈ [−30, 30]. */
export const WORLD_HALF = 30

/** Visual plaza radius shared by the renderer and decor clearance. */
export const PLAZA_RADIUS = 6

export const WORLD_BOUNDS: Bounds = {
  minX: -WORLD_HALF,
  maxX: WORLD_HALF,
  minZ: -WORLD_HALF,
  maxZ: WORLD_HALF,
}

/** Axis-aligned footprint: centre + half extents. */
export interface Rectangle {
  x: number
  z: number
  hw: number
  hd: number
}

/** World-space box dimensions shared by meshes and camera obstruction. */
export interface LayoutBox {
  position: [number, number, number]
  size: [number, number, number]
}

export function boxFromFootprint({ x, z, hw, hd }: Rectangle, y: number, height: number): LayoutBox {
  return { position: [x, y, z], size: [hw * 2, height, hd * 2] }
}

export type HeroZoneId = Exclude<ZoneId, 'plaza'>

/**
 * Where each zone's interact point sits (Task 10 reads these). Every anchor is
 * a standing spot in front of the zone's door or gate, ≥ 0.4 from any wall.
 */
export const ZONE_ANCHORS: Record<ZoneId, Point2> = {
  plaza: { x: 0, z: 0 },
  school: { x: 0, z: -12 },
  garden: { x: 9.8, z: -3 },
  factory: { x: 14, z: 9.5 },
  studio: { x: -14, z: 9.5 },
  gallery: { x: -10, z: -3 },
}

/**
 * Base footprints of the five hero structures. The garden entry is the fenced
 * plot (its perimeter is the collider, not a solid block); the other four are
 * solid buildings whose door faces the plaza across a cardinal side.
 */
export const HERO_FOOTPRINTS: Record<HeroZoneId, Rectangle> = {
  school: { x: 0, z: -17, hw: 3.5, hd: 2.5 },
  garden: { x: 16.5, z: -3, hw: 4.5, hd: 4 },
  factory: { x: 14, z: 15, hw: 4, hd: 3 },
  studio: { x: -14, z: 15, hw: 3, hd: 3 },
  gallery: { x: -16.5, z: -3, hw: 3.5, hd: 3 },
}

/** Visual walkway targets from the plaza rim; no collision or path rules. */
export const VILLAGE_PATHS = (['school', 'garden', 'factory', 'studio', 'gallery'] as const).map(
  (zone) => ({ zone, target: ZONE_ANCHORS[zone], width: 1.6 }),
)

/** Garden fence segments; the west side is split around the 2-unit gate gap. */
export const GARDEN_FENCE: Rectangle[] = [
  { x: 16.5, z: -7, hw: 4.15, hd: 0.15 }, // north rail, inset past the corners
  { x: 21, z: -3, hw: 0.15, hd: 3.85 }, // east rail
  { x: 16.5, z: 1, hw: 4.15, hd: 0.15 }, // south rail
  { x: 12, z: -5.9, hw: 0.15, hd: 1.1 }, // west rail up to the gate
  { x: 12, z: -0.1, hw: 0.15, hd: 1.1 }, // west rail past the gate
]

/** Gate posts flanking the walkable gap at z ∈ (−4.0, −2.0). */
export const GARDEN_GATE_PILLARS: Rectangle[] = [
  { x: 12, z: -4.35, hw: 0.35, hd: 0.35 },
  { x: 12, z: -1.65, hw: 0.35, hd: 0.35 },
]

/**
 * Closed bar across the garden gate while the garden is locked. It is not part
 * of `VILLAGE_COLLIDERS`: `Player` appends it only while the garden is locked,
 * so unlocking the garden opens the gate without a layout change. The bar sits
 * 0.06 inside the gate posts, leaving no gap a 0.4-radius player can pass.
 */
export const GARDEN_GATE_BAR: Extract<Collider, { kind: 'box' }> = {
  kind: 'box',
  x: 12,
  z: -3,
  hw: 0.15,
  hd: 0.94,
}

// Use the rendered vertical spans for the camera. Player collision stays in XZ
// and only uses the fence, post and gate-bar footprints above.
export const GARDEN_RAIL_BOXES = GARDEN_FENCE.map((rail) => boxFromFootprint(rail, 0.62, 0.55))
export const GARDEN_POST_BOXES = GARDEN_GATE_PILLARS.map((post) => boxFromFootprint(post, 1.2, 2.4))
export const GARDEN_POST_CAP_BOXES = GARDEN_GATE_PILLARS.map(
  ({ x, z }) => boxFromFootprint({ x, z, hw: 0.41, hd: 0.41 }, 2.48, 0.16),
)

const { x: gateX, z: gateZ, hw: gateHW, hd: gateHD } = GARDEN_GATE_BAR
export const GARDEN_ARCH_BOX: LayoutBox = { position: [gateX, 2.72, gateZ], size: [0.5, 0.4, 3.2] }
export const GARDEN_GATE_BOX = boxFromFootprint(GARDEN_GATE_BAR, 0.8, 1.5)
export const GARDEN_GATE_TRIM_BOXES = [0.45, 1.1].map((y) => boxFromFootprint(
  { x: gateX, z: gateZ, hw: gateHW + 0.02, hd: gateHD + 0.02 }, y, 0.12,
))

const signX = gateX - 0.18
const signY = 1.95
const markX = signX - 0.08
export const GARDEN_GATE_SIGN_BOX: LayoutBox = { position: [signX, signY, gateZ], size: [0.12, 0.8, 1.3] }
export const GARDEN_GATE_SIGN_STEM: LayoutBox = { position: [markX, signY + 0.12, gateZ], size: [0.04, 0.32, 0.1] }
export const GARDEN_GATE_SIGN_DOT: LayoutBox = { position: [markX, signY - 0.16, gateZ], size: [0.1, 0.1, 0.1] }

export interface TreeSpot {
  x: number
  z: number
  /** Uniform visual/collider scale in [0.85, 1.25]. */
  s: number
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function distanceToRect(rect: Rectangle, x: number, z: number): number {
  const dx = Math.max(Math.abs(x - rect.x) - rect.hw, 0)
  const dz = Math.max(Math.abs(z - rect.z) - rect.hd, 0)
  return Math.hypot(dx, dz)
}

export function distanceToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const abx = bx - ax
  const abz = bz - az
  const lengthSq = abx * abx + abz * abz
  const t = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * abx + (pz - az) * abz) / lengthSq))
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t))
}

/**
 * Deterministically scatter trees on open grass: clear of the plaza, every
 * building and fence, the walking paths from the plaza to each anchor, the
 * anchors themselves, the world fence, and each other. Seeded so the village
 * (and its colliders) are identical on every load.
 */
function generateTreeSpots(target: number): TreeSpot[] {
  const rand = mulberry32(0xec0c0c)
  const blocked = [
    ...Object.values(HERO_FOOTPRINTS),
    ...GARDEN_FENCE,
    ...GARDEN_GATE_PILLARS,
  ]
  const anchors = Object.values(ZONE_ANCHORS)
  const paths = anchors.map((a) => ({ ax: 0, az: 0, bx: a.x, bz: a.z }))
  const spots: TreeSpot[] = []

  for (let attempt = 0; attempt < 800 && spots.length < target; attempt += 1) {
    const x = (rand() * 2 - 1) * 27.5
    const z = (rand() * 2 - 1) * 27.5
    const s = 0.85 + rand() * 0.4
    const r = 0.5 * s

    const fromPlaza = Math.hypot(x, z)
    if (fromPlaza < 5.5 + r || fromPlaza > 26.5 - r) continue
    if (blocked.some((rect) => distanceToRect(rect, x, z) < 1.8 + r)) continue
    if (anchors.some((a) => Math.hypot(x - a.x, z - a.z) < 1.6 + r)) continue
    if (paths.some((p) => distanceToSegment(x, z, p.ax, p.az, p.bx, p.bz) < 2 + r)) continue
    if (spots.some((t) => Math.hypot(x - t.x, z - t.z) < 2.4)) continue

    spots.push({ x, z, s })
  }
  return spots
}

export const TREE_SPOTS: TreeSpot[] = generateTreeSpots(14)

const toBox = ({ x, z, hw, hd }: Rectangle): Collider => ({ kind: 'box', x, z, hw, hd })

/**
 * Every solid thing in the village: four hero buildings, the garden fence and
 * gate posts, and tree trunks. Footprints are pairwise disjoint (layout test),
 * which is what makes the sequential push-out in `resolveMove` sound.
 */
export const VILLAGE_COLLIDERS: Collider[] = [
  toBox(HERO_FOOTPRINTS.school),
  toBox(HERO_FOOTPRINTS.factory),
  toBox(HERO_FOOTPRINTS.studio),
  toBox(HERO_FOOTPRINTS.gallery),
  ...GARDEN_FENCE.map(toBox),
  ...GARDEN_GATE_PILLARS.map(toBox),
  ...TREE_SPOTS.map<Collider>(({ x, z, s }) => ({ kind: 'circle', x, z, r: 0.5 * s })),
]
