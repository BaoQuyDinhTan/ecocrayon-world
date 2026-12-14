import { FACTORY_BOUNDS, FACTORY_STATIONS } from '../../game/factory'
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
  ZONE_ANCHORS,
  boxFromFootprint,
  type HeroZoneId,
  type LayoutBox,
  type Rectangle,
} from '../worldLayout'
import { GARDEN_BED, GARDEN_CAN } from '../village/gardenPoints'
import type {
  CameraVolume,
  Footprint,
  InteractionClearance,
  SolidVolume,
  WalkableSurface,
  WorldModel,
  WorldScene,
} from './modelTypes'

/**
 * Single derived description of the village and factory physical world
 * (Stage 11 spec §2.2–2.4). Player movement, factory wall rendering and the
 * debug view read it; village props/camera blockers keep compatibility
 * projections until 11A.4/11B.1 migrate their callers.
 */

const CLEARANCE_RADIUS = 0.65
const DOOR_STEP_HEIGHT = 0.16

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

function doorStep(
  id: string,
  x: number,
  z: number,
  hw: number,
  hd: number,
): WalkableSurface {
  return {
    id,
    shape: { kind: 'box', x, z, hw, hd },
    top: DOOR_STEP_HEIGHT,
    category: 'step',
  }
}

function clearance(id: string, x: number, z: number): InteractionClearance {
  return { id, x, z, radius: CLEARANCE_RADIUS }
}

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

const VILLAGE_SOLIDS: readonly SolidVolume[] = [
  ...BUILDING_SOLIDS,
  ...FENCE_SOLIDS,
  ...PILLAR_SOLIDS,
  ...TREE_SOLIDS,
]

const VILLAGE_SURFACES: readonly WalkableSurface[] = (() => {
  const school = HERO_FOOTPRINTS.school
  const factory = HERO_FOOTPRINTS.factory
  const studio = HERO_FOOTPRINTS.studio
  const gallery = HERO_FOOTPRINTS.gallery
  return [
    // DoorZ/DoorX render one 0.16 m slab in front of each door; the surface is
    // the same descriptor until 11A.4 replaces it with a riser stack.
    doorStep('village.step.school', school.x, school.z + school.hd + 0.08 + 0.55, 0.9, 0.45),
    doorStep('village.step.factory', factory.x, factory.z - factory.hd - 0.08 - 0.55, 1.025, 0.45),
    doorStep('village.step.studio', studio.x, studio.z - studio.hd - 0.08 - 0.55, 0.95, 0.45),
    doorStep('village.step.gallery', gallery.x + gallery.hw + 0.08 + 0.55, gallery.z + 1.9, 0.45, 0.975),
  ]
})()

const VILLAGE_CLEARANCES: readonly InteractionClearance[] = [
  ...Object.entries(ZONE_ANCHORS).map(([zone, point]) => clearance(`village.clearance.${zone}`, point.x, point.z)),
  clearance('village.clearance.garden.bed', GARDEN_BED.x, GARDEN_BED.z),
  clearance('village.clearance.garden.can', GARDEN_CAN.x, GARDEN_CAN.z),
]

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
  solids: [...VILLAGE_SOLIDS, GATE_BAR_SOLID],
  cameraVolumes: [...OPEN_VILLAGE_CAMERA_VOLUMES, ...LOCKED_GATE_CAMERA_VOLUMES],
}

// --- Factory -------------------------------------------------------------

export const FACTORY_STATION_HALF_WIDTH = 0.65
export const FACTORY_STATION_HALF_DEPTH = 0.5
export const FACTORY_WALL_HEIGHT = 4

const WALL_THICKNESS = 0.3
const WALL_OVERLAP = 0.4
const DOOR_OPENING_HALF = 1.2
const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ

const WALL_CENTER = FACTORY_WALL_HEIGHT / 2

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

const FACTORY_STATION_SOLIDS: readonly SolidVolume[] = FACTORY_STATIONS.map(({ id, x, z }) => ({
  id: `factory.station.${id}`,
  shape: { kind: 'box', x, z, hw: FACTORY_STATION_HALF_WIDTH, hd: FACTORY_STATION_HALF_DEPTH },
  bottom: 0,
  top: 1.6,
  camera: true,
  category: 'station',
}))

const FACTORY_SOLIDS: readonly SolidVolume[] = [
  ...FACTORY_WALL_SOLIDS,
  ...FACTORY_STATION_SOLIDS,
]

const FACTORY_SURFACES: readonly WalkableSurface[] = [{
  id: 'factory.threshold',
  // The visible threshold slab is centred at z = 4.9, next to the door frame.
  shape: { kind: 'box', x: 0, z: 4.9, hw: 1.35, hd: 0.35 },
  top: 0.08,
  category: 'threshold',
}]

const FACTORY_CLEARANCES: readonly InteractionClearance[] = [
  clearance('factory.clearance.door', 0, FACTORY_BOUNDS.maxZ),
  ...FACTORY_STATIONS.map(({ id, x, z }) =>
    clearance(`factory.clearance.station.${id}`, x, z + FACTORY_STATION_HALF_DEPTH + CLEARANCE_RADIUS),
  ),
]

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
  bounds: FACTORY_BOUNDS,
}

/** The model for the active save scene; the locked gate bar is additive. */
export function modelForScene(sceneId: WorldScene, gardenUnlocked: boolean): WorldModel {
  if (sceneId === 'factory') return FACTORY_MODEL
  return gardenUnlocked ? VILLAGE_MODEL : LOCKED_VILLAGE_MODEL
}
