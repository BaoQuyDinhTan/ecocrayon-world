import { artPalette } from '../../theme'
import {
  boxPart,
  cylinderPart,
  spherePart,
  type PropPart,
} from './parts'
import { FACTORY_BOUNDS } from '../../game/factory'
import type { Footprint, SolidCategory } from '../collision/modelTypes'
import {
  GARDEN_BEDS,
  GARDEN_BED_HALF_DEPTH,
  GARDEN_BED_HALF_WIDTH,
  GARDEN_BED_TOP,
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
  scene: 'village' | 'factory'
  parts: readonly PropPart[]
  camera: boolean
  category: SolidCategory
  renderConsumer: AuthoredRenderConsumer
}

/** A visible authored group that is above the player capsule (no solid). */
export interface AuthoredOverhead {
  id: string
  scene: 'village' | 'factory'
  parts: readonly PropPart[]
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
    top: GARDEN_BED_TOP,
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
// Door/window/flower-box visuals and their solids are generated from the same
// world-space part lists. The authored renderer consumes these entries.

const DOOR_SOLID_PROTRUSION = 0.04

function renderConsumerFor(zone: Exclude<VillageDoorZone, 'garden'>): AuthoredRenderConsumer {
  return `village.${zone}` as AuthoredRenderConsumer
}

/** One box on a wall face; `along` is the face-tangent coordinate. */
function faceBoxPart(
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
  y: number,
  normalOffset: number,
  depth: number,
  across: number,
  height: number,
  color: string,
): PropPart {
  if (normal.x !== 0) {
    return boxPart(
      face.x + normal.x * normalOffset,
      y,
      along,
      depth,
      height,
      across,
      color,
    )
  }
  return boxPart(
    along,
    y,
    face.z + normal.z * normalOffset,
    across,
    height,
    depth,
    color,
  )
}

function doorParts(door: VillageDoorDescriptor): readonly PropPart[] {
  const along = door.normal.x !== 0 ? door.face.z : door.face.x
  const width = door.width
  const height = door.height
  const jamb = 0.14
  const frameDepth = 0.18
  const frameOffset = -0.01
  return [
    // Border frame (two jambs, lintel and sill) at the original outer depth.
    faceBoxPart(door.face, door.normal, along - width / 2 - jamb / 2, height / 2, frameOffset, frameDepth, jamb, height + 0.16, artPalette.timberDark),
    faceBoxPart(door.face, door.normal, along + width / 2 + jamb / 2, height / 2, frameOffset, frameDepth, jamb, height + 0.16, artPalette.timberDark),
    faceBoxPart(door.face, door.normal, along, height + 0.04, frameOffset, frameDepth, width, 0.08, artPalette.timberDark),
    faceBoxPart(door.face, door.normal, along, -0.04, frameOffset, frameDepth, width, 0.08, artPalette.timberDark),
    // Leaf is recessed 3 cm behind the frame border.
    faceBoxPart(door.face, door.normal, along, height / 2, -0.02, 0.14, width, height, artPalette.timber),
    // Raised lower wood panel and upper glazed panel, 2 cm proud of the leaf.
    faceBoxPart(door.face, door.normal, along, height * 0.26, 0.055, 0.03, width * 0.64, height * 0.24, artPalette.timberLight),
    faceBoxPart(door.face, door.normal, along, height * 0.72, 0.055, 0.03, width * 0.5, height * 0.2, artPalette.glassDark),
    faceBoxPart(door.face, door.normal, along, height * 0.72, 0.068, 0.024, width * 0.04, height * 0.16, artPalette.cream),
    // Handle sits proud on the leaf and shares the frame's outer depth only
    // where it does not overlap any frame strip.
    faceBoxPart(door.face, door.normal, along + width * 0.3, height * 0.48, 0.065, 0.03, 0.08, 0.08, artPalette.sun),
  ]
}

function windowParts(
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
  y: number,
  height: number,
  width: number,
): readonly PropPart[] {
  return [
    // Recessed frame, glass then two staggered mullions: every visible layer
    // is separated in depth so panes and crossbars never z-fight.
    faceBoxPart(face, normal, along, y, -0.04, 0.11, width + 0.16, height + 0.16, artPalette.timberDark),
    faceBoxPart(face, normal, along, y, 0.02, 0.06, width, height, artPalette.glass),
    faceBoxPart(face, normal, along, y, 0.051, 0.02, 0.07, height - 0.04, artPalette.cream),
    faceBoxPart(face, normal, along, y, 0.063, 0.018, width - 0.04, 0.065, artPalette.cream),
    faceBoxPart(face, normal, along, y + height / 2 + 0.02, -0.03, 0.2, width + 0.24, 0.1, artPalette.timberDark),
    faceBoxPart(face, normal, along, y - height / 2 - 0.08, -0.03, 0.22, width + 0.24, 0.1, artPalette.timber),
  ]
}

function flowerBoxParts(
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
): readonly PropPart[] {
  const parts: PropPart[] = [
    faceBoxPart(face, normal, along, 1.12, 0.08, 0.3, 0.92, 0.24, artPalette.timber),
  ]
  const petals = [artPalette.flowerPink, artPalette.flowerYellow, artPalette.flowerWhite]
  ;[-0.28, 0, 0.28].forEach((offset, index) => {
    parts.push(spherePart(
      normal.x !== 0 ? face.x + normal.x * 0.08 : along + offset,
      1.3 + (index % 2) * 0.05,
      normal.x !== 0 ? along + offset : face.z + normal.z * 0.08,
      0.11,
      0.1,
      0.11,
      petals[index] ?? artPalette.flowerYellow,
    ))
  })
  parts.push(spherePart(
    normal.x !== 0 ? face.x + normal.x * 0.08 : along,
    1.19,
    normal.x !== 0 ? along : face.z + normal.z * 0.08,
    0.38,
    0.12,
    0.14,
    artPalette.leaf,
  ))
  return parts
}

function attachment(
  id: string,
  zone: Exclude<VillageDoorZone, 'garden'>,
  parts: readonly PropPart[],
  camera: boolean,
): AuthoredAttachment {
  return {
    id,
    scene: 'village',
    parts,
    camera,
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
  attachment('village.school.door', 'school', doorParts(VILLAGE_DOORS.school), true),
  attachment('village.school.window.0', 'school', windowParts(SCHOOL_FACE, SCHOOL_NORMAL, school.x - 2.2, 1.9, 0.95, 0.95), true),
  attachment('village.school.window.1', 'school', windowParts(SCHOOL_FACE, SCHOOL_NORMAL, school.x + 2.2, 1.9, 0.95, 0.95), true),
  attachment('village.school.flowerbox.0', 'school', flowerBoxParts(SCHOOL_FACE, SCHOOL_NORMAL, school.x - 2.2), false),
  attachment('village.school.flowerbox.1', 'school', flowerBoxParts(SCHOOL_FACE, SCHOOL_NORMAL, school.x + 2.2), false),

  attachment('village.factory.door', 'factory', doorParts(VILLAGE_DOORS.factory), true),
  attachment('village.factory.window.0', 'factory', windowParts(FACTORY_FACE, FACTORY_NORMAL, factory.x - 2.6, 2.05, 0.85, 1.05), true),
  attachment('village.factory.window.1', 'factory', windowParts(FACTORY_FACE, FACTORY_NORMAL, factory.x + 2.6, 2.05, 0.85, 1.05), true),
  attachment('village.factory.window.2', 'factory', windowParts({ x: factory.x - factory.hw, z: factory.z }, { x: -1, z: 0 }, factory.z + 0.8, 2, 0.8, 1), true),

  attachment('village.studio.door', 'studio', doorParts(VILLAGE_DOORS.studio), true),
  attachment('village.studio.window.0', 'studio', windowParts(STUDIO_FACE, STUDIO_NORMAL, studio.x - 1.85, 1.85, 1.1, 1.15), true),
  attachment('village.studio.window.1', 'studio', windowParts({ x: studio.x - studio.hw, z: studio.z }, { x: -1, z: 0 }, studio.z + 0.4, 1.85, 1, 1.2), true),
  attachment('village.studio.flowerbox.0', 'studio', flowerBoxParts(STUDIO_FACE, STUDIO_NORMAL, studio.x - 1.85), false),

  attachment('village.gallery.door', 'gallery', doorParts(VILLAGE_DOORS.gallery), true),
  attachment('village.gallery.window.0', 'gallery', windowParts(GALLERY_SOUTH_FACE, GALLERY_NORMAL, gallery.x - 1.8, 1.9, 1, 1.1), true),
  attachment('village.gallery.window.1', 'gallery', windowParts(GALLERY_SOUTH_FACE, GALLERY_NORMAL, gallery.x + 1.8, 1.9, 1, 1.1), true),
  attachment('village.gallery.flowerbox.0', 'gallery', flowerBoxParts(GALLERY_SOUTH_FACE, GALLERY_NORMAL, gallery.x - 1.8), false),
  attachment(
    'village.gallery.frame',
    'gallery',
    [
      // Horizontal bars are inset 1 cm in X from the full-height corner posts
      // so the overlapping corner volumes have no coplanar outer faces.
      boxPart(-12.92, 3.05, -4.25, 0.12, 0.42, 2.95, artPalette.timberDark),
      boxPart(-12.92, 0.55, -4.25, 0.12, 0.42, 2.95, artPalette.timberDark),
      boxPart(-12.92, 1.8, -5.7, 0.14, 2.95, 0.42, artPalette.timberDark),
      boxPart(-12.92, 1.8, -2.8, 0.14, 2.95, 0.42, artPalette.timberDark),
      boxPart(-12.98, 1.8, -4.25, 0.1, 2.55, 2.55, artPalette.cream),
      spherePart(-12.88, 2.3, -4.85, 0.06, 0.28, 0.28, artPalette.sun),
      boxPart(-12.88, 1.45, -3.7, 0.06, 0.38, 0.2, artPalette.leaf, [0.5, 0, 0]),
      boxPart(-12.88, 1.18, -4.1, 0.06, 0.3, 0.16, artPalette.leafLight, [-0.4, 0, 0]),
    ],
    true,
  ),
]

function signParts(
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
  y: number,
  width: number,
  accent: string,
): readonly PropPart[] {
  return [
    faceBoxPart(face, normal, along, y, 0, 0.12, width, 0.52, artPalette.plasterCool),
    faceBoxPart(face, normal, along, y, 0.07, 0.06, width - 0.16, 0.4, artPalette.cream),
    faceBoxPart(face, normal, along - width * 0.28, y, 0.11, 0.04, 0.24, 0.24, accent),
    faceBoxPart(face, normal, along + width * 0.28, y, 0.11, 0.04, 0.24, 0.24, artPalette.carrot),
  ]
}

function awningParts(
  face: { x: number; z: number },
  normal: { x: number; z: number },
  along: number,
  y: number,
  width: number,
  depth: number,
  pitch: number,
  color: string,
  posts: readonly { along: number; y: number; height: number; color: string }[] = [],
): readonly PropPart[] {
  const offset = depth / 2 + 0.05
  const parts: PropPart[] = [
    boxPart(
      along,
      y,
      face.z + normal.z * offset,
      width,
      0.12,
      depth,
      color,
      [pitch, 0, 0],
    ),
  ]
  for (const post of posts) {
    parts.push(faceBoxPart(
      face,
      normal,
      along + post.along,
      post.y,
      offset,
      0.08,
      0.08,
      post.height,
      post.color,
    ))
  }
  return parts
}

/** Overhead signs/awnings: visible authored groups above the player capsule. */
export const AUTHORED_OVERHEAD: readonly AuthoredOverhead[] = [
  {
    id: 'village.school.sign',
    scene: 'village',
    parts: signParts(SCHOOL_FACE, SCHOOL_NORMAL, school.x, 2.55, 1.45, artPalette.leaf),
    renderConsumer: 'village.school',
  },
  {
    id: 'village.school.awning',
    scene: 'village',
    parts: awningParts(
      SCHOOL_FACE,
      SCHOOL_NORMAL,
      school.x,
      2.2,
      2.15,
      0.95,
      -0.2,
      artPalette.roofWarm,
      [
        { along: -0.85, y: 2.13, height: 0.18, color: artPalette.timberDark },
        { along: 0.85, y: 2.13, height: 0.18, color: artPalette.timberDark },
      ],
    ),
    renderConsumer: 'village.school',
  },
  {
    id: 'village.factory.sign',
    scene: 'village',
    parts: [
      ...signParts(FACTORY_FACE, FACTORY_NORMAL, factory.x, 2.75, 2, artPalette.carrot),
      ...[-0.62, 0, 0.62].map((offset, index) => faceBoxPart(
        FACTORY_FACE,
        FACTORY_NORMAL,
        factory.x + offset,
        2.74,
        0.11,
        0.06,
        0.16,
        0.55,
        [artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index] ?? artPalette.waxBlue,
      )),
    ],
    renderConsumer: 'village.factory',
  },
  {
    id: 'village.factory.awning',
    scene: 'village',
    parts: awningParts(
      FACTORY_FACE,
      FACTORY_NORMAL,
      factory.x,
      2.42,
      2.4,
      1.1,
      0.18,
      artPalette.roofWarm,
      [
        { along: -1.1, y: 2.25, height: 0.4, color: artPalette.ink },
        { along: 1.1, y: 2.25, height: 0.4, color: artPalette.ink },
      ],
    ),
    renderConsumer: 'village.factory',
  },
  {
    id: 'village.factory.west.pipes',
    scene: 'village',
    parts: [
      cylinderPart(
        factory.x - factory.hw - 0.16,
        2.45,
        factory.z + 1.2,
        0.12,
        3.8,
        artPalette.metal,
        [Math.PI / 2, 0, 0],
      ),
      cylinderPart(
        factory.x - factory.hw - 0.16,
        2.15,
        factory.z + 1.2,
        0.09,
        3.8,
        artPalette.metalLight,
        [Math.PI / 2, 0, 0],
      ),
    ],
    renderConsumer: 'village.factory',
  },
  {
    id: 'village.factory.door.sun',
    scene: 'village',
    parts: [
      spherePart(factory.x + 0.74, 2.3, factory.z - factory.hd - 0.2, 0.09, 0.09, 0.09, artPalette.sun),
    ],
    renderConsumer: 'village.factory',
  },
  {
    id: 'village.studio.sign',
    scene: 'village',
    parts: signParts(STUDIO_FACE, STUDIO_NORMAL, studio.x + 1.55, 2.2, 1, artPalette.sky),
    renderConsumer: 'village.studio',
  },
  {
    id: 'village.studio.awning',
    scene: 'village',
    parts: [-2.5, -1.9, -1.3, -0.7, -0.1, 0.5].map((offset, index) => boxPart(
      studio.x + offset,
      2.55,
      studio.z - studio.hd - 0.45,
      0.6,
      0.1,
      1.05,
      index % 2 === 0 ? artPalette.cream : artPalette.sun,
      [0.22, 0, 0],
    )),
    renderConsumer: 'village.studio',
  },
  {
    id: 'village.gallery.plaque',
    scene: 'village',
    parts: [
      ...signParts(
        { x: gallery.x + gallery.hw, z: gallery.z },
        { x: 1, z: 0 },
        gallery.z + 1.9,
        2.58,
        1.6,
        artPalette.leaf,
      ),
    ],
    renderConsumer: 'village.gallery',
  },
  {
    id: 'factory.interior.pipes',
    scene: 'factory',
    parts: [-4.5, 4.5].flatMap((x) => [
      cylinderPart(x, 2.55, 0.6, 0.1, 8.4, artPalette.metal, [Math.PI / 2, 0, 0]),
      cylinderPart(x, 2.3, 4.3, 0.1, 1.9, artPalette.metalLight, [0, 0, Math.PI / 2]),
    ]),
    renderConsumer: 'village.factory',
  },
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
