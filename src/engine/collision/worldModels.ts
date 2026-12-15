import {
  FACTORY_BOUNDS,
  FACTORY_STATIONS,
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_STATION_HALF_WIDTH,
  FACTORY_WALL_THICKNESS,
} from '../../game/factory'
import {
  AUTHORED_ATTACHMENTS,
  FACTORY_PROPS,
  VILLAGE_PROPS,
  DOOR_STEP_RISERS,
  type AuthoredAttachment,
  type WorldPropDescriptor,
} from '../props/descriptors'
import { partsBounds } from '../props/parts'
import {
  BUSH_SOLID_HEIGHT,
  DECOR,
  STONE_SOLID_HEIGHT,
  bushSolidRadius,
  isLargeStone,
  stoneSolidRadius,
} from '../village/decor'
import {
  GARDEN_ARCH_BOX,
  GARDEN_FENCE,
  GARDEN_GATE_BAR,
  GARDEN_GATE_BOX,
  GARDEN_GATE_SIGN_BOX,
  GARDEN_GATE_SIGN_DOT,
  GARDEN_GATE_SIGN_STEM,
  GARDEN_GATE_TRIM_BOXES,
  GARDEN_POST_BOXES,
  GARDEN_POST_CAP_BOXES,
  GARDEN_RAIL_BOXES,
  HERO_FOOTPRINTS,
  TREE_SPOTS,
  WORLD_BOUNDS,
  boxFromFootprint,
  type HeroZoneId,
  type LayoutBox,
  type Rectangle,
} from '../worldLayout'
import {
  FACTORY_CLEARANCES,
  VILLAGE_CLEARANCES,
} from '../worldRoutes'
import { PLAYER_RADIUS } from './colliders'
import type {
  CameraVolume,
  Footprint,
  SolidVolume,
  WalkableSurface,
  WorldModel,
  WorldScene,
} from './modelTypes'

/**
 * Single derived description of the village and factory physical world
 * (Stage 11 spec §2.2–2.4). Village/factory props, door steps and structural
 * shells derive from shared layout and descriptor data; player movement, the
 * factory renderer and the debug view read this model. Camera volumes remain on
 * the `sceneCameraBlockerBoxes` projection until 11B.1.
 */

const ROOF_TOP: Record<Exclude<HeroZoneId, 'garden'>, number> = {
  school: 6.9,
  factory: 6.9,
  studio: 5.2,
  gallery: 3.4,
}

const VILLAGE_BUILDING_ZONES = ['school', 'factory', 'studio', 'gallery'] as const

function boxShape({ x, z, hw, hd }: Rectangle): Extract<Footprint, { kind: 'box' }> {
  return { kind: 'box', x, z, hw, hd }
}

function cameraVolume(id: string, box: LayoutBox, mode: CameraVolume['mode'] = 'blocker'): CameraVolume {
  return {
    id,
    position: [box.position[0], box.position[1], box.position[2]],
    size: [box.size[0], box.size[1], box.size[2]],
    mode,
  }
}

function groundCameraVolume(id: string, rect: Rectangle, height: number): CameraVolume {
  return cameraVolume(id, boxFromFootprint(rect, height / 2, height))
}

function solidFromProp(prop: WorldPropDescriptor): SolidVolume {
  return {
    id: prop.id,
    shape: prop.shape,
    bottom: prop.bottom,
    top: prop.top,
    camera: prop.camera,
    category: prop.category,
  }
}

function solidFromAttachment(attachment: AuthoredAttachment): SolidVolume {
  const bounds = partsBounds(attachment.parts)
  return {
    id: attachment.id,
    shape: {
      kind: 'box',
      x: (bounds.minX + bounds.maxX) / 2,
      z: (bounds.minZ + bounds.maxZ) / 2,
      hw: (bounds.maxX - bounds.minX) / 2,
      hd: (bounds.maxZ - bounds.minZ) / 2,
    },
    bottom: bounds.minY,
    top: bounds.maxY,
    camera: attachment.camera,
    category: attachment.category,
  }
}

const PROP_SOLIDS: readonly SolidVolume[] = VILLAGE_PROPS.map(solidFromProp)
const ATTACHMENT_SOLIDS: readonly SolidVolume[] = AUTHORED_ATTACHMENTS.map(solidFromAttachment)

const BUSH_SOLIDS: readonly SolidVolume[] = DECOR.bushes.map((bush, index) => ({
  id: `village.bush.${index}`,
  shape: { kind: 'circle', x: bush.x, z: bush.z, r: bushSolidRadius(bush) },
  bottom: 0,
  top: BUSH_SOLID_HEIGHT * bush.s,
  camera: false,
  category: 'vegetation',
}))

const STONE_SOLIDS: readonly SolidVolume[] = DECOR.stones.flatMap((stone, index) => (
  isLargeStone(stone)
    ? [{
        id: `village.stone.${index}`,
        shape: { kind: 'circle' as const, x: stone.x, z: stone.z, r: stoneSolidRadius(stone) },
        bottom: 0,
        top: STONE_SOLID_HEIGHT * stone.s,
        camera: false,
        category: 'prop' as const,
      }]
    : []
))

const BUILDING_SOLIDS: readonly SolidVolume[] = VILLAGE_BUILDING_ZONES.map((zone) => ({
  id: `village.building.${zone}`,
  shape: boxShape(HERO_FOOTPRINTS[zone]),
  bottom: 0,
  top: ROOF_TOP[zone],
  camera: true,
  category: 'building',
}))

const FENCE_SOLIDS: readonly SolidVolume[] = GARDEN_FENCE.map((rect, index) => ({
  id: `village.garden.fence.${index}`,
  shape: boxShape(rect),
  bottom: 0,
  top: 0.9,
  camera: true,
  category: 'fence',
}))

const PILLAR_SOLIDS: readonly SolidVolume[] = GARDEN_POST_BOXES.map((box, index) => ({
  id: `village.garden.pillar.${index}`,
  shape: boxShape({
    x: box.position[0],
    z: box.position[2],
    hw: box.size[0] / 2,
    hd: box.size[2] / 2,
  }),
  bottom: 0,
  top: box.position[1] + box.size[1] / 2,
  camera: true,
  category: 'fence',
}))

const TREE_SOLIDS: readonly SolidVolume[] = TREE_SPOTS.map(({ x, z, s }, index) => ({
  id: `village.tree.${index}`,
  shape: { kind: 'circle', x, z, r: 0.5 * s },
  bottom: 0,
  top: 1.2,
  camera: false,
  category: 'vegetation',
}))

const GATE_BAR_SOLID: SolidVolume = {
  id: 'village.gate.bar',
  shape: boxShape(GARDEN_GATE_BAR),
  bottom: 0,
  top: 1.55,
  camera: true,
  category: 'fence',
}

const GATE_SIGN_SOLID: SolidVolume = {
  id: 'village.gate.sign',
  shape: {
    kind: 'box',
    x: GARDEN_GATE_SIGN_BOX.position[0],
    z: GARDEN_GATE_SIGN_BOX.position[2],
    hw: GARDEN_GATE_SIGN_BOX.size[0] / 2,
    hd: GARDEN_GATE_SIGN_BOX.size[2] / 2,
  },
  bottom: GARDEN_GATE_SIGN_BOX.position[1] - GARDEN_GATE_SIGN_BOX.size[1] / 2,
  top: GARDEN_GATE_SIGN_BOX.position[1] + GARDEN_GATE_SIGN_BOX.size[1] / 2,
  camera: true,
  category: 'prop',
}

const VILLAGE_SOLIDS: readonly SolidVolume[] = [
  ...BUILDING_SOLIDS,
  ...FENCE_SOLIDS,
  ...PILLAR_SOLIDS,
  ...TREE_SOLIDS,
  ...PROP_SOLIDS,
  ...ATTACHMENT_SOLIDS,
  ...BUSH_SOLIDS,
  ...STONE_SOLIDS,
]

// Door-step surfaces and their visible boxes come from the same riser records;
// the growth bed stays on GARDEN_BED while its trigger uses the free approach.
const VILLAGE_SURFACES: readonly WalkableSurface[] = DOOR_STEP_RISERS.map((riser) => ({
  id: riser.id,
  shape: riser.shape,
  top: riser.top,
  category: 'step',
}))

const OPEN_VILLAGE_CAMERA_VOLUMES: readonly CameraVolume[] = [
  ...VILLAGE_BUILDING_ZONES.map((zone) =>
    groundCameraVolume(`village.camera.building.${zone}`, HERO_FOOTPRINTS[zone], ROOF_TOP[zone]),
  ),
  ...GARDEN_RAIL_BOXES.map((box, index) => cameraVolume(`village.camera.fence.rail.${index}`, box)),
  ...GARDEN_POST_BOXES.map((box, index) => cameraVolume(`village.camera.fence.post.${index}`, box)),
  ...GARDEN_POST_CAP_BOXES.map((box, index) => cameraVolume(`village.camera.fence.cap.${index}`, box)),
  cameraVolume('village.camera.garden.arch', GARDEN_ARCH_BOX),
]

const LOCKED_GATE_CAMERA_VOLUMES: readonly CameraVolume[] = [
  cameraVolume('village.camera.gate.bar', GARDEN_GATE_BOX),
  ...GARDEN_GATE_TRIM_BOXES.map((box, index) => cameraVolume(`village.camera.gate.trim.${index}`, box)),
  cameraVolume('village.camera.gate.sign', GARDEN_GATE_SIGN_BOX),
  cameraVolume('village.camera.gate.sign.stem', GARDEN_GATE_SIGN_STEM),
  cameraVolume('village.camera.gate.sign.dot', GARDEN_GATE_SIGN_DOT),
]

export const VILLAGE_MODEL: WorldModel = {
  scene: 'village',
  solids: VILLAGE_SOLIDS,
  surfaces: VILLAGE_SURFACES,
  cameraVolumes: OPEN_VILLAGE_CAMERA_VOLUMES,
  interactionClearances: VILLAGE_CLEARANCES,
  bounds: WORLD_BOUNDS,
}

const LOCKED_VILLAGE_MODEL: WorldModel = {
  ...VILLAGE_MODEL,
  solids: [...VILLAGE_SOLIDS, GATE_BAR_SOLID, GATE_SIGN_SOLID],
  cameraVolumes: [...OPEN_VILLAGE_CAMERA_VOLUMES, ...LOCKED_GATE_CAMERA_VOLUMES],
}

// --- Factory -------------------------------------------------------------

export {
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_STATION_HALF_WIDTH,
} from '../../game/factory'
export const FACTORY_WALL_HEIGHT = 4

const WALL_THICKNESS = FACTORY_WALL_THICKNESS
const WALL_OVERLAP = 0.4
const DOOR_OPENING_HALF = 1.2
export const FACTORY_DOOR_TOP = 2.45
const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ

const WALL_CENTER = FACTORY_WALL_HEIGHT / 2

/**
 * Player-centre safety clamp inside the wall faces. The closed factory door
 * sits on the same interior face, so the threshold remains reachable without
 * allowing the body through the doorway void even if the clamp is widened.
 */
export const FACTORY_INTERIOR_BOUNDS = {
  minX: FACTORY_BOUNDS.minX + WALL_THICKNESS / 2 + PLAYER_RADIUS,
  maxX: FACTORY_BOUNDS.maxX - WALL_THICKNESS / 2 - PLAYER_RADIUS,
  minZ: FACTORY_BOUNDS.minZ + WALL_THICKNESS / 2 + PLAYER_RADIUS,
  maxZ: FACTORY_BOUNDS.maxZ - WALL_THICKNESS / 2 - PLAYER_RADIUS,
} as const

/** Full wall slabs used by the camera ray; the door gap is camera-opaque. */
export const FACTORY_WALL_BLOCKERS: readonly LayoutBox[] = [
  { position: [0, WALL_CENTER, FACTORY_BOUNDS.minZ], size: [ROOM_WIDTH + WALL_OVERLAP, FACTORY_WALL_HEIGHT, WALL_THICKNESS] },
  { position: [0, WALL_CENTER, FACTORY_BOUNDS.maxZ], size: [ROOM_WIDTH + WALL_OVERLAP, FACTORY_WALL_HEIGHT, WALL_THICKNESS] },
  { position: [FACTORY_BOUNDS.minX, WALL_CENTER, 0], size: [WALL_THICKNESS, FACTORY_WALL_HEIGHT, ROOM_DEPTH] },
  { position: [FACTORY_BOUNDS.maxX, WALL_CENTER, 0], size: [WALL_THICKNESS, FACTORY_WALL_HEIGHT, ROOM_DEPTH] },
]

export const FACTORY_STATION_BLOCKERS: readonly LayoutBox[] = FACTORY_STATIONS.map(({ x, z }) => ({
  position: [x, 0.8, z],
  size: [FACTORY_STATION_HALF_WIDTH * 2, 1.6, FACTORY_STATION_HALF_DEPTH * 2],
}))

const wallSolid = (
  id: string,
  x: number,
  z: number,
  hw: number,
  hd: number,
): SolidVolume => ({
  id,
  shape: { kind: 'box', x, z, hw, hd },
  bottom: 0,
  top: FACTORY_WALL_HEIGHT,
  camera: true,
  category: 'wall',
})

const FACTORY_WALL_SOLIDS: readonly SolidVolume[] = [
  wallSolid('factory.wall.north', 0, FACTORY_BOUNDS.minZ, (ROOM_WIDTH + WALL_OVERLAP) / 2, WALL_THICKNESS / 2),
  // The south wall leaves a real doorway gap so the exit trigger stays
  // reachable; the camera blocker above remains visually opaque.
  wallSolid(
    'factory.wall.south.west',
    (FACTORY_BOUNDS.minX - DOOR_OPENING_HALF) / 2,
    FACTORY_BOUNDS.maxZ,
    (-DOOR_OPENING_HALF - FACTORY_BOUNDS.minX) / 2,
    WALL_THICKNESS / 2,
  ),
  wallSolid(
    'factory.wall.south.east',
    (FACTORY_BOUNDS.maxX + DOOR_OPENING_HALF) / 2,
    FACTORY_BOUNDS.maxZ,
    (FACTORY_BOUNDS.maxX - DOOR_OPENING_HALF) / 2,
    WALL_THICKNESS / 2,
  ),
  wallSolid('factory.wall.east', FACTORY_BOUNDS.maxX, 0, WALL_THICKNESS / 2, ROOM_DEPTH / 2),
  wallSolid('factory.wall.west', FACTORY_BOUNDS.minX, 0, WALL_THICKNESS / 2, ROOM_DEPTH / 2),
]

/** Visual wall slabs, derived from the same solids the player collides with. */
export const FACTORY_WALL_RENDER_BOXES: readonly LayoutBox[] = FACTORY_WALL_SOLIDS.map(
  ({ bottom, top, shape }) => {
    if (shape.kind !== 'box') throw new Error('factory wall solid must be a box')
    return {
      position: [shape.x, (bottom + top) / 2, shape.z],
      size: [shape.hw * 2, top - bottom, shape.hd * 2],
    }
  },
)

/**
 * Opaque wall head above the closed exit door. The south wall solids keep the
 * full-height doorway gap so the exit trigger stays reachable, while the
 * visible infill closes the interior from the door top (2.45 m) to the ceiling
 * so no sky is visible from any interior camera angle.
 */
export const FACTORY_DOOR_HEAD_RENDER_BOX: LayoutBox = {
  position: [0, (FACTORY_DOOR_TOP + FACTORY_WALL_HEIGHT + 0.02) / 2, FACTORY_BOUNDS.maxZ],
  size: [DOOR_OPENING_HALF * 2, FACTORY_WALL_HEIGHT + 0.02 - FACTORY_DOOR_TOP, WALL_THICKNESS],
}

const FACTORY_STATION_SOLIDS: readonly SolidVolume[] = FACTORY_STATIONS.map(({ id, x, z }) => ({
  id: `factory.station.${id}`,
  shape: { kind: 'box', x, z, hw: FACTORY_STATION_HALF_WIDTH, hd: FACTORY_STATION_HALF_DEPTH },
  bottom: 0,
  top: 1.6,
  camera: true,
  category: 'station',
}))

const FACTORY_PROP_SOLIDS: readonly SolidVolume[] = FACTORY_PROPS.map(solidFromProp)

const FACTORY_SOLIDS: readonly SolidVolume[] = [
  ...FACTORY_WALL_SOLIDS,
  ...FACTORY_STATION_SOLIDS,
  ...FACTORY_PROP_SOLIDS,
]

export const FACTORY_THRESHOLD: WalkableSurface = {
  id: 'factory.threshold',
  // Centred inside the door frame; the visible slab stays on the floor.
  shape: { kind: 'box', x: 0, z: 4.75, hw: 1.35, hd: 0.25 },
  top: 0.08,
  category: 'threshold',
}

export const FACTORY_THRESHOLD_RENDER_BOX: LayoutBox = boxFromFootprint(
  FACTORY_THRESHOLD.shape,
  FACTORY_THRESHOLD.top / 2,
  FACTORY_THRESHOLD.top,
)

const FACTORY_SURFACES: readonly WalkableSurface[] = [FACTORY_THRESHOLD]

const FACTORY_CAMERA_VOLUMES: readonly CameraVolume[] = [
  ...FACTORY_WALL_BLOCKERS.map((box, index) => cameraVolume(`factory.camera.wall.${index}`, box)),
  ...FACTORY_STATION_BLOCKERS.map((box, index) => cameraVolume(`factory.camera.station.${index}`, box)),
  {
    id: 'factory.camera.ceiling',
    position: [0, 4.1, 0],
    size: [ROOM_WIDTH + 0.6, 0.2, ROOM_DEPTH + 0.6],
    mode: 'blocker',
  },
  {
    id: 'factory.camera.room',
    // x ∈ [−6.75, 6.75], y ∈ [0.4, 3.65], z ∈ [−4.75, 4.75].
    position: [0, 2.025, 0],
    size: [13.5, 3.25, 9.5],
    mode: 'keep-inside',
  },
]

export const FACTORY_MODEL: WorldModel = {
  scene: 'factory',
  solids: FACTORY_SOLIDS,
  surfaces: FACTORY_SURFACES,
  cameraVolumes: FACTORY_CAMERA_VOLUMES,
  interactionClearances: FACTORY_CLEARANCES,
  // The safety clamp keeps the body centre inside the wall faces even before a
  // solid is hit; wall/door solids remain the visible and camera authority.
  bounds: FACTORY_INTERIOR_BOUNDS,
}

/** The model for the active save scene; the locked gate bar is additive. */
export function modelForScene(sceneId: WorldScene, gardenUnlocked: boolean): WorldModel {
  if (sceneId === 'factory') return FACTORY_MODEL
  return gardenUnlocked ? VILLAGE_MODEL : LOCKED_VILLAGE_MODEL
}
