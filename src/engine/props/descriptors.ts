import { artPalette } from '../../theme'
import { FACTORY_BOUNDS } from '../../game/factory'
import type { Footprint, SolidCategory } from '../collision/modelTypes'
import {
  GARDEN_BEDS,
  GARDEN_BED_HALF_DEPTH,
  GARDEN_BED_HALF_WIDTH,
  GARDEN_CAN,
  GARDEN_CAN_RADIUS,
  GARDEN_CAN_TOP,
  GARDEN_TRELLIS_POSTS,
} from '../village/gardenPoints'
import {
  boxFromFootprint,
  HERO_FOOTPRINTS,
  type LayoutBox,
} from '../worldLayout'

/**
 * Descriptor source for exterior and interior props (Stage 11 spec §2.3–2.4).
 * `worldModels` derives the solid entries from these records and the renderer
 * draws the same footprints, so a prop cannot look solid without colliding.
 */

export type PropVisual =
  | 'crate'
  | 'barrel'
  | 'bench'
  | 'paintbench'
  | 'planter'
  | 'pottedplant'
  | 'column'
  | 'seedbench'
  | 'gardensign'
  | 'trellispost'

export interface WorldPropDescriptor {
  id: string
  scene: 'village' | 'factory'
  shape: Footprint
  bottom: number
  top: number
  camera: boolean
  category: SolidCategory
  visual: PropVisual
  /** False when the authored building component keeps the detailed model. */
  render: boolean
  color?: string
  accent?: string
}

function box(x: number, z: number, hw: number, hd: number): Footprint {
  return { kind: 'box', x, z, hw, hd }
}

function circle(x: number, z: number, r: number): Footprint {
  return { kind: 'circle', x, z, r }
}

const garden = HERO_FOOTPRINTS.garden
const studio = HERO_FOOTPRINTS.studio
const gallery = HERO_FOOTPRINTS.gallery
const factory = HERO_FOOTPRINTS.factory

const GALLERY_BENCH = { x: gallery.x + gallery.hw + 1.3, z: gallery.z - 2.45 }
const GALLERY_PLANTER = { x: gallery.x + gallery.hw + 0.9, z: gallery.z - 0.3 }
const GALLERY_COLUMNS = [
  { x: gallery.x + gallery.hw + 0.35, z: gallery.z + 0.95 },
  { x: gallery.x + gallery.hw + 0.35, z: gallery.z + 2.85 },
] as const

const STUDIO_BENCH = { x: studio.x + 1.9, z: studio.z - 3.45 }
const STUDIO_PLANT = { x: studio.x + 2.95, z: studio.z - 3.2 }

const FACTORY_CRATES = [
  { x: factory.x - 2.7, z: factory.z - 3.55 },
  { x: factory.x - 1.85, z: factory.z - 3.5 },
] as const
const FACTORY_BARREL = { x: factory.x + 3, z: factory.z - 3.45 }

const GARDEN_SEEDBENCH = { x: garden.x - 2.4, z: garden.z + 1.9 }
const GARDEN_SIGNPOST = { x: garden.x - 4.05, z: garden.z - 3 }

export const VILLAGE_PROPS: readonly WorldPropDescriptor[] = [
  ...GARDEN_BEDS.map((bed, index): WorldPropDescriptor => ({
    id: `village.garden.bed.${index}`,
    scene: 'village',
    shape: box(bed.x, bed.z, GARDEN_BED_HALF_WIDTH, GARDEN_BED_HALF_DEPTH),
    bottom: 0,
    top: 0.58,
    camera: false,
    category: 'prop',
    visual: 'seedbench',
    render: false,
    color: artPalette.soil,
  })),
  {
    id: 'village.garden.can',
    scene: 'village',
    shape: circle(GARDEN_CAN.x, GARDEN_CAN.z, GARDEN_CAN_RADIUS),
    bottom: 0,
    top: GARDEN_CAN_TOP,
    camera: true,
    category: 'prop',
    visual: 'planter',
    render: false,
    color: artPalette.water,
  },
  {
    id: 'village.garden.seedbench',
    scene: 'village',
    shape: box(GARDEN_SEEDBENCH.x, GARDEN_SEEDBENCH.z, 0.75, 0.3),
    bottom: 0,
    top: 0.78,
    camera: false,
    category: 'prop',
    visual: 'seedbench',
    render: true,
    color: artPalette.timber,
    accent: artPalette.timberLight,
  },
  {
    id: 'village.garden.signpost',
    scene: 'village',
    shape: box(GARDEN_SIGNPOST.x, GARDEN_SIGNPOST.z, 0.12, 0.5),
    bottom: 0,
    top: 1.92,
    camera: false,
    category: 'prop',
    visual: 'gardensign',
    render: true,
    color: artPalette.timberDark,
    accent: artPalette.cream,
  },
  ...GARDEN_TRELLIS_POSTS.map((post, index): WorldPropDescriptor => ({
    id: `village.garden.trellis.${index}`,
    scene: 'village',
    shape: box(post.x, post.z, 0.06, 0.06),
    bottom: 0,
    top: 2.36,
    camera: false,
    category: 'prop',
    visual: 'trellispost',
    render: true,
    color: artPalette.timber,
  })),
  {
    id: 'village.studio.bench',
    scene: 'village',
    shape: box(STUDIO_BENCH.x, STUDIO_BENCH.z, 0.66, 0.38),
    bottom: 0,
    top: 1.25,
    camera: true,
    category: 'prop',
    visual: 'paintbench',
    render: true,
    color: artPalette.timberLight,
    accent: artPalette.timberDark,
  },
  {
    id: 'village.studio.plant',
    scene: 'village',
    shape: circle(STUDIO_PLANT.x, STUDIO_PLANT.z, 0.32),
    bottom: 0,
    top: 1.3,
    camera: true,
    category: 'prop',
    visual: 'pottedplant',
    render: true,
    color: artPalette.leaf,
    accent: artPalette.timber,
  },
  {
    id: 'village.gallery.bench',
    scene: 'village',
    shape: box(GALLERY_BENCH.x, GALLERY_BENCH.z, 0.28, 0.78),
    bottom: 0,
    top: 0.48,
    camera: true,
    category: 'prop',
    visual: 'bench',
    render: true,
    color: artPalette.timberLight,
    accent: artPalette.timberDark,
  },
  {
    id: 'village.gallery.planter',
    scene: 'village',
    shape: circle(GALLERY_PLANTER.x, GALLERY_PLANTER.z, 0.4),
    bottom: 0,
    top: 1.3,
    camera: true,
    category: 'prop',
    visual: 'planter',
    render: true,
    color: artPalette.timber,
    accent: artPalette.flowerPink,
  },
  ...GALLERY_COLUMNS.map((column, index): WorldPropDescriptor => ({
    id: `village.gallery.column.${index}`,
    scene: 'village',
    shape: circle(column.x, column.z, 0.24),
    bottom: 0,
    top: 3.0,
    camera: true,
    category: 'prop',
    visual: 'column',
    render: true,
    color: artPalette.plaster,
    accent: artPalette.stone,
  })),
  {
    id: 'village.factory.crate.0',
    scene: 'village',
    shape: box(FACTORY_CRATES[0].x, FACTORY_CRATES[0].z, 0.45, 0.45),
    bottom: 0,
    top: 1.12,
    camera: true,
    category: 'prop',
    visual: 'crate',
    render: true,
    color: artPalette.timber,
    accent: artPalette.timberDark,
  },
  {
    id: 'village.factory.crate.1',
    scene: 'village',
    shape: box(FACTORY_CRATES[1].x, FACTORY_CRATES[1].z, 0.36, 0.36),
    bottom: 0,
    top: 0.82,
    camera: true,
    category: 'prop',
    visual: 'crate',
    render: true,
    color: artPalette.timberLight,
    accent: artPalette.timberDark,
  },
  {
    id: 'village.factory.barrel',
    scene: 'village',
    shape: circle(FACTORY_BARREL.x, FACTORY_BARREL.z, 0.4),
    bottom: 0,
    top: 1.2,
    camera: true,
    category: 'prop',
    visual: 'barrel',
    render: true,
    color: artPalette.waxBlue,
    accent: artPalette.ink,
  },
]

export const FACTORY_PROPS: readonly WorldPropDescriptor[] = [
  ...[[-5.9, 3.4], [-5.1, 3.9], [5.7, 3.6]].map(([x, z], index): WorldPropDescriptor => ({
    id: `factory.crate.${index}`,
    scene: 'factory',
    shape: box(x ?? 0, z ?? 0, 0.43, 0.43),
    bottom: 0,
    top: 0.94,
    camera: true,
    category: 'prop',
    visual: 'crate',
    render: true,
    color: index === 2 ? artPalette.timberLight : artPalette.timber,
    accent: artPalette.timberDark,
  })),
  ...[[-6.25, 3.6], [6.25, 3.6]].map(([x, z], index): WorldPropDescriptor => ({
    id: `factory.barrel.${index}`,
    scene: 'factory',
    shape: circle(x ?? 0, z ?? 0, 0.4),
    bottom: 0,
    top: 1.2,
    camera: true,
    category: 'prop',
    visual: 'barrel',
    render: true,
    color: artPalette.waxBlue,
    accent: artPalette.ink,
  })),
  {
    id: 'factory.door.stop',
    scene: 'factory',
    shape: box(0, FACTORY_BOUNDS.maxZ - 0.1, 1.2, 0.05),
    bottom: 0,
    top: 3,
    camera: false,
    category: 'prop',
    visual: 'crate',
    render: false,
  },
]

export const WORLD_PROPS: readonly WorldPropDescriptor[] = [...VILLAGE_PROPS, ...FACTORY_PROPS]

// --- Door step stacks ------------------------------------------------------

export interface DoorStepStackDescriptor {
  id: string
  /** Centre of the wall/gate face the stack leads up to. */
  face: { x: number; z: number }
  /** Unit horizontal direction from the face toward the approach. */
  normal: { x: number; z: number }
  /** Extent across the door, perpendicular to the normal. */
  width: number
  /** Total outward depth of the lower riser. */
  depth: number
  /** Rise per step; two risers reach 0.32 m total. */
  riserHeight: number
}

export interface DoorStepRiser {
  id: string
  shape: Extract<Footprint, { kind: 'box' }>
  bottom: number
  top: number
}

export const DOOR_STEP_STACKS = {
  school: {
    id: 'village.step.school',
    face: { x: HERO_FOOTPRINTS.school.x, z: HERO_FOOTPRINTS.school.z + HERO_FOOTPRINTS.school.hd },
    normal: { x: 0, z: 1 },
    width: 1.8,
    depth: 1,
    riserHeight: 0.16,
  },
  garden: {
    id: 'village.step.garden',
    face: { x: 11.85, z: -3 },
    normal: { x: -1, z: 0 },
    width: 1.7,
    depth: 0.9,
    riserHeight: 0.16,
  },
  factory: {
    id: 'village.step.factory',
    face: { x: HERO_FOOTPRINTS.factory.x, z: HERO_FOOTPRINTS.factory.z - HERO_FOOTPRINTS.factory.hd },
    normal: { x: 0, z: -1 },
    width: 2.05,
    depth: 1,
    riserHeight: 0.16,
  },
  studio: {
    id: 'village.step.studio',
    face: { x: HERO_FOOTPRINTS.studio.x, z: HERO_FOOTPRINTS.studio.z - HERO_FOOTPRINTS.studio.hd },
    normal: { x: 0, z: -1 },
    width: 1.9,
    depth: 1,
    riserHeight: 0.16,
  },
  gallery: {
    id: 'village.step.gallery',
    face: { x: HERO_FOOTPRINTS.gallery.x + HERO_FOOTPRINTS.gallery.hw, z: -1.1 },
    normal: { x: 1, z: 0 },
    width: 1.95,
    depth: 1,
    riserHeight: 0.16,
  },
} as const satisfies Record<'school' | 'garden' | 'factory' | 'studio' | 'gallery', DoorStepStackDescriptor>

export type DoorStepZone = keyof typeof DOOR_STEP_STACKS

export const DOOR_STEP_STACK_LIST: readonly DoorStepStackDescriptor[] = [
  DOOR_STEP_STACKS.school,
  DOOR_STEP_STACKS.garden,
  DOOR_STEP_STACKS.factory,
  DOOR_STEP_STACKS.studio,
  DOOR_STEP_STACKS.gallery,
]

function riserRectangle(
  stack: DoorStepStackDescriptor,
  outwardDepth: number,
  acrossWidth: number,
): Extract<Footprint, { kind: 'box' }> {
  const centreX = stack.face.x + stack.normal.x * outwardDepth / 2
  const centreZ = stack.face.z + stack.normal.z * outwardDepth / 2
  if (stack.normal.x !== 0) {
    return { kind: 'box', x: centreX, z: centreZ, hw: outwardDepth / 2, hd: acrossWidth / 2 }
  }
  return { kind: 'box', x: centreX, z: centreZ, hw: acrossWidth / 2, hd: outwardDepth / 2 }
}

/** Two nested risers: a full lower tread and a shorter upper landing. */
export function doorStepRisers(stack: DoorStepStackDescriptor): readonly [DoorStepRiser, DoorStepRiser] {
  const upperDepth = stack.depth * 0.55
  const lowerTop = stack.riserHeight
  const upperTop = stack.riserHeight * 2
  return [
    {
      id: `${stack.id}.lower`,
      shape: riserRectangle(stack, stack.depth, stack.width),
      bottom: 0,
      top: lowerTop,
    },
    {
      id: `${stack.id}.upper`,
      shape: riserRectangle(stack, upperDepth, stack.width - 0.1),
      bottom: lowerTop,
      top: upperTop,
    },
  ]
}

/** Visible boxes for a stack, derived from the same risers the player walks. */
export function doorStepRenderBoxes(stack: DoorStepStackDescriptor): readonly LayoutBox[] {
  return doorStepRisers(stack).map((riser) => (
    boxFromFootprint(riser.shape, (riser.bottom + riser.top) / 2, riser.top - riser.bottom)
  ))
}

export const DOOR_STEP_RISERS: readonly DoorStepRiser[] = DOOR_STEP_STACK_LIST.flatMap(
  (stack) => doorStepRisers(stack),
)
