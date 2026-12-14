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
  VILLAGE_DOORS,
  VILLAGE_DOOR_LIST,
  type VillageDoorDescriptor,
  type VillageDoorZone,
} from '../village/doors'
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
  | 'door'

/**
 * A solid rendered by its owning building/zone component (authored render), as
 * opposed to the shared descriptor renderer.
 */
export type AuthoredRenderConsumer =
  | 'village.garden'
  | 'village.school'
  | 'village.factory'
  | 'village.studio'
  | 'village.gallery'

export type PropRender =
  | { kind: 'descriptor'; visual: PropVisual }
  | { kind: 'authored'; authoredBy: AuthoredRenderConsumer }

export interface WorldPropDescriptor {
  id: string
  scene: 'village' | 'factory'
  shape: Footprint
  bottom: number
  top: number
  camera: boolean
  category: SolidCategory
  render: PropRender
  color?: string
  accent?: string
}

/** A visible attachment authored in a building component, with its solid. */
export interface AuthoredAttachment {
  id: string
  shape: Footprint
  bottom: number
  top: number
  camera: boolean
  category: SolidCategory
  renderConsumer: AuthoredRenderConsumer
}

/** A visible authored group that is above the player capsule (no solid). */
export interface AuthoredOverhead {
  id: string
  bottom: number
  top: number
  renderConsumer: AuthoredRenderConsumer
}

export const AUTHORED_RENDER_CONSUMERS: readonly AuthoredRenderConsumer[] = [
  'village.garden',
  'village.school',
  'village.factory',
  'village.studio',
  'village.gallery',
]

function box(x: number, z: number, hw: number, hd: number): Footprint {
  return { kind: 'box', x, z, hw, hd }
}

function circle(x: number, z: number, r: number): Footprint {
  return { kind: 'circle', x, z, r }
}

const school = HERO_FOOTPRINTS.school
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
const STUDIO_PLANT = { x: studio.x + 2.95, z: studio.z - 3.8 }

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
    render: { kind: 'authored', authoredBy: 'village.garden' },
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
    render: { kind: 'authored', authoredBy: 'village.garden' },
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
    render: { kind: 'descriptor', visual: 'seedbench' },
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
    render: { kind: 'descriptor', visual: 'gardensign' },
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
    render: { kind: 'descriptor', visual: 'trellispost' },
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
    render: { kind: 'descriptor', visual: 'paintbench' },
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
    render: { kind: 'descriptor', visual: 'pottedplant' },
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
    render: { kind: 'descriptor', visual: 'bench' },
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
    render: { kind: 'descriptor', visual: 'planter' },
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
    render: { kind: 'descriptor', visual: 'column' },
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
    render: { kind: 'descriptor', visual: 'crate' },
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
    render: { kind: 'descriptor', visual: 'crate' },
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
    render: { kind: 'descriptor', visual: 'barrel' },
    color: artPalette.waxBlue,
    accent: artPalette.ink,
  },
]

export const FACTORY_PROPS: readonly WorldPropDescriptor[] = [
  ...[[-5.9, 3.4], [-4.9, 3.9], [5.7, 3.6]].map(([x, z], index): WorldPropDescriptor => ({
    id: `factory.crate.${index}`,
    scene: 'factory',
    shape: box(x ?? 0, z ?? 0, 0.43, 0.43),
    bottom: 0,
    top: 0.94,
    camera: true,
    category: 'prop',
    render: { kind: 'descriptor', visual: 'crate' },
    color: index === 2 ? artPalette.timberLight : artPalette.timber,
    accent: artPalette.timberDark,
  })),
  ...[[-6.3, 2.5], [6.3, 2.5]].map(([x, z], index): WorldPropDescriptor => ({
    id: `factory.barrel.${index}`,
    scene: 'factory',
    shape: circle(x ?? 0, z ?? 0, 0.4),
    bottom: 0,
    top: 1.2,
    camera: true,
    category: 'prop',
    render: { kind: 'descriptor', visual: 'barrel' },
    color: artPalette.waxBlue,
    accent: artPalette.ink,
  })),
  {
    id: 'factory.door',
    scene: 'factory',
    shape: box(0, FACTORY_BOUNDS.maxZ - 0.1, 1.2, 0.05),
    bottom: 0,
    top: 2.45,
    camera: false,
    category: 'prop',
    render: { kind: 'descriptor', visual: 'door' },
    color: artPalette.timberLight,
    accent: artPalette.sun,
  },
]

export const WORLD_PROPS: readonly WorldPropDescriptor[] = [...VILLAGE_PROPS, ...FACTORY_PROPS]

// --- Authored attachments --------------------------------------------------
// Door/window trim and flower boxes stay authored inside the building
// components. Their manifests give every protruding group a solid entry so a
// visible attachment can never be walked through.

const WINDOW_SOLID_BOTTOM = 0.8
const WINDOW_SOLID_TOP = 2.4
const DOOR_SOLID_PROTRUSION = 0.04

function renderConsumerFor(zone: Exclude<VillageDoorZone, 'garden'>): AuthoredRenderConsumer {
  return `village.${zone}` as AuthoredRenderConsumer
}

function doorAttachment(
  zone: Exclude<VillageDoorZone, 'garden'>,
  width: number,
  height: number,
): AuthoredAttachment {
  const door = VILLAGE_DOORS[zone]
  return {
    id: `village.${zone}.door`,
    shape: box(
      door.face.x + door.normal.x * DOOR_SOLID_PROTRUSION,
      door.face.z + door.normal.z * DOOR_SOLID_PROTRUSION,
      door.normal.x !== 0 ? DOOR_SOLID_PROTRUSION : width / 2 + 0.14,
      door.normal.x !== 0 ? width / 2 + 0.14 : DOOR_SOLID_PROTRUSION,
    ),
    bottom: 0,
    top: height + 0.16,
    camera: true,
    category: 'prop',
    renderConsumer: renderConsumerFor(zone),
  }
}

function windowAttachment(
  zone: Exclude<VillageDoorZone, 'garden'>,
  id: string,
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
  width: number,
): AuthoredAttachment {
  return {
    id,
    shape: normal.x !== 0
      ? box(face.x + normal.x * DOOR_SOLID_PROTRUSION, along, DOOR_SOLID_PROTRUSION, width / 2 + 0.12)
      : box(along, face.z + normal.z * DOOR_SOLID_PROTRUSION, width / 2 + 0.12, DOOR_SOLID_PROTRUSION),
    bottom: WINDOW_SOLID_BOTTOM,
    top: WINDOW_SOLID_TOP,
    camera: true,
    category: 'prop',
    renderConsumer: renderConsumerFor(zone),
  }
}

function flowerBoxAttachment(
  zone: Exclude<VillageDoorZone, 'garden'>,
  id: string,
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
): AuthoredAttachment {
  return {
    id,
    shape: normal.x !== 0
      ? box(face.x + normal.x * 0.115, along, 0.115, 0.46)
      : box(along, face.z + normal.z * 0.115, 0.46, 0.115),
    bottom: 1,
    top: 1.42,
    camera: false,
    category: 'prop',
    renderConsumer: renderConsumerFor(zone),
  }
}

const SCHOOL_FACE = { x: school.x, z: school.z + school.hd }
const SCHOOL_NORMAL = { x: 0, z: 1 }
const FACTORY_FACE = { x: factory.x, z: factory.z - factory.hd }
const FACTORY_NORMAL = { x: 0, z: -1 }
const STUDIO_FACE = { x: studio.x, z: studio.z - studio.hd }
const STUDIO_NORMAL = { x: 0, z: -1 }
const GALLERY_SOUTH_FACE = { x: gallery.x, z: gallery.z - gallery.hd }
const GALLERY_NORMAL = { x: 0, z: -1 }

export const AUTHORED_ATTACHMENTS: readonly AuthoredAttachment[] = [
  doorAttachment('school', VILLAGE_DOORS.school.width, VILLAGE_DOORS.school.height),
  windowAttachment('school', 'village.school.window.0', SCHOOL_FACE, SCHOOL_NORMAL, school.x - 2.2, 0.95),
  windowAttachment('school', 'village.school.window.1', SCHOOL_FACE, SCHOOL_NORMAL, school.x + 2.2, 0.95),
  flowerBoxAttachment('school', 'village.school.flowerbox.0', SCHOOL_FACE, SCHOOL_NORMAL, school.x - 2.2),
  flowerBoxAttachment('school', 'village.school.flowerbox.1', SCHOOL_FACE, SCHOOL_NORMAL, school.x + 2.2),

  doorAttachment('factory', VILLAGE_DOORS.factory.width, VILLAGE_DOORS.factory.height),
  windowAttachment('factory', 'village.factory.window.0', FACTORY_FACE, FACTORY_NORMAL, factory.x - 2.6, 1.05),
  windowAttachment('factory', 'village.factory.window.1', FACTORY_FACE, FACTORY_NORMAL, factory.x + 2.6, 1.05),
  windowAttachment(
    'factory',
    'village.factory.window.2',
    { x: factory.x - factory.hw, z: factory.z },
    { x: -1, z: 0 },
    factory.z + 0.8,
    1,
  ),

  doorAttachment('studio', VILLAGE_DOORS.studio.width, VILLAGE_DOORS.studio.height),
  windowAttachment('studio', 'village.studio.window.0', STUDIO_FACE, STUDIO_NORMAL, studio.x - 1.85, 1.15),
  windowAttachment(
    'studio',
    'village.studio.window.1',
    { x: studio.x - studio.hw, z: studio.z },
    { x: -1, z: 0 },
    studio.z + 0.4,
    1.2,
  ),
  flowerBoxAttachment('studio', 'village.studio.flowerbox.0', STUDIO_FACE, STUDIO_NORMAL, studio.x - 1.85),

  doorAttachment('gallery', VILLAGE_DOORS.gallery.width, VILLAGE_DOORS.gallery.height),
  windowAttachment(
    'gallery',
    'village.gallery.window.0',
    GALLERY_SOUTH_FACE,
    GALLERY_NORMAL,
    gallery.x - 1.8,
    1.1,
  ),
  windowAttachment(
    'gallery',
    'village.gallery.window.1',
    GALLERY_SOUTH_FACE,
    GALLERY_NORMAL,
    gallery.x + 1.8,
    1.1,
  ),
  flowerBoxAttachment('gallery', 'village.gallery.flowerbox.0', GALLERY_SOUTH_FACE, GALLERY_NORMAL, gallery.x - 1.8),
]

/** Overhead signs/awnings: visible authored groups above the player capsule. */
export const AUTHORED_OVERHEAD: readonly AuthoredOverhead[] = [
  { id: 'village.school.sign', bottom: 2.29, top: 2.81, renderConsumer: 'village.school' },
  { id: 'village.school.awning', bottom: 2.04, top: 2.36, renderConsumer: 'village.school' },
  { id: 'village.factory.sign', bottom: 2.49, top: 3.01, renderConsumer: 'village.factory' },
  { id: 'village.factory.awning', bottom: 2.26, top: 2.58, renderConsumer: 'village.factory' },
  { id: 'village.studio.sign', bottom: 1.94, top: 2.46, renderConsumer: 'village.studio' },
  { id: 'village.studio.awning', bottom: 2.38, top: 2.72, renderConsumer: 'village.studio' },
  { id: 'village.gallery.plaque', bottom: 2.27, top: 2.89, renderConsumer: 'village.gallery' },
]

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

function stepStackFor(door: VillageDoorDescriptor): DoorStepStackDescriptor {
  return {
    id: door.step.id,
    face: door.face,
    normal: door.normal,
    width: door.step.width,
    depth: door.step.depth,
    riserHeight: door.step.riserHeight,
  }
}

export const DOOR_STEP_STACKS: Record<VillageDoorDescriptor['zone'], DoorStepStackDescriptor> = {
  school: stepStackFor(VILLAGE_DOORS.school),
  garden: stepStackFor(VILLAGE_DOORS.garden),
  factory: stepStackFor(VILLAGE_DOORS.factory),
  studio: stepStackFor(VILLAGE_DOORS.studio),
  gallery: stepStackFor(VILLAGE_DOORS.gallery),
}

export type DoorStepZone = keyof typeof DOOR_STEP_STACKS

export const DOOR_STEP_STACK_LIST: readonly DoorStepStackDescriptor[] =
  VILLAGE_DOOR_LIST.map(stepStackFor)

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
