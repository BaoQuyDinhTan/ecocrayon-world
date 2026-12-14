import type { TriggerPoint } from '../../game/world'
import type { ZoneId } from '../../game/types'
import type { Point2 } from '../collision/colliders'
import {
  GARDEN_GATE_BAR,
  HERO_FOOTPRINTS,
} from '../worldLayout'

/**
 * Single authored source for the five village doors/gate: render face, outward
 * normal, trigger point, free approach, door size and step-stack dimensions.
 * `ZoneTrigger`, `worldRoutes`, the prop descriptors, the building components
 * and their tests all derive from this record.
 */

export type VillageDoorZone = Exclude<ZoneId, 'plaza'>

export interface VillageDoorStep {
  id: string
  width: number
  depth: number
  riserHeight: number
}

export interface VillageDoorDescriptor {
  zone: VillageDoorZone
  /** Centre of the wall/gate face the step leads to. */
  face: Point2
  /** Unit outward normal from the face toward the plaza/approach. */
  normal: Point2
  /** Point the zone trigger measures from (door centre/gate centre). */
  trigger: Point2
  /** Free standing spot just outside the step stack. */
  approach: Point2
  width: number
  height: number
  step: VillageDoorStep
}

const DOOR_STEP_DEPTH = 1
const GARDEN_STEP_DEPTH = 0.9
const DOOR_STEP_EXTRA_WIDTH = 0.7
const DOOR_RISER_HEIGHT = 0.16
const APPROACH_EXTRA = 0.1
/** Gallery's door is offset along the east face from the footprint centre. */
const GALLERY_DOOR_OFFSET_Z = 1.9

function approachFrom(face: Point2, normal: Point2, depth: number): Point2 {
  const distance = depth + APPROACH_EXTRA
  return {
    x: face.x + normal.x * distance,
    z: face.z + normal.z * distance,
  }
}

function buildingDoor(
  zone: Exclude<VillageDoorZone, 'garden'>,
  face: Point2,
  normal: Point2,
  width: number,
  height: number,
): VillageDoorDescriptor {
  return {
    zone,
    face,
    normal,
    trigger: { ...face },
    approach: approachFrom(face, normal, DOOR_STEP_DEPTH),
    width,
    height,
    step: {
      id: `village.step.${zone}`,
      width: width + DOOR_STEP_EXTRA_WIDTH,
      depth: DOOR_STEP_DEPTH,
      riserHeight: DOOR_RISER_HEIGHT,
    },
  }
}

const school = HERO_FOOTPRINTS.school
const factory = HERO_FOOTPRINTS.factory
const studio = HERO_FOOTPRINTS.studio
const gallery = HERO_FOOTPRINTS.gallery

const gardenFace = {
  x: GARDEN_GATE_BAR.x - GARDEN_GATE_BAR.hw,
  z: GARDEN_GATE_BAR.z,
}
const gardenNormal = { x: -1, z: 0 }

export const VILLAGE_DOORS: Record<VillageDoorZone, VillageDoorDescriptor> = {
  school: buildingDoor(
    'school',
    { x: school.x, z: school.z + school.hd },
    { x: 0, z: 1 },
    1.1,
    1.95,
  ),
  garden: {
    zone: 'garden',
    face: gardenFace,
    normal: gardenNormal,
    trigger: { x: GARDEN_GATE_BAR.x, z: GARDEN_GATE_BAR.z },
    approach: approachFrom(gardenFace, gardenNormal, GARDEN_STEP_DEPTH),
    width: GARDEN_GATE_BAR.hd * 2,
    height: 2.4,
    step: {
      id: 'village.step.garden',
      width: GARDEN_GATE_BAR.hd * 2 - 0.18,
      depth: GARDEN_STEP_DEPTH,
      riserHeight: DOOR_RISER_HEIGHT,
    },
  },
  factory: buildingDoor(
    'factory',
    { x: factory.x, z: factory.z - factory.hd },
    { x: 0, z: -1 },
    1.35,
    2.1,
  ),
  studio: buildingDoor(
    'studio',
    { x: studio.x, z: studio.z - studio.hd },
    { x: 0, z: -1 },
    1.2,
    1.95,
  ),
  gallery: buildingDoor(
    'gallery',
    { x: gallery.x + gallery.hw, z: gallery.z + GALLERY_DOOR_OFFSET_Z },
    { x: 1, z: 0 },
    1.25,
    2,
  ),
}

export const VILLAGE_DOOR_LIST: readonly VillageDoorDescriptor[] = [
  VILLAGE_DOORS.school,
  VILLAGE_DOORS.garden,
  VILLAGE_DOORS.factory,
  VILLAGE_DOORS.studio,
  VILLAGE_DOORS.gallery,
]

/** The ordered proximity triggers `ZoneTrigger` consumes. */
export const VILLAGE_ZONE_TRIGGERS: readonly TriggerPoint[] = VILLAGE_DOOR_LIST.map(
  ({ zone, trigger }) => ({ zone, x: trigger.x, z: trigger.z }),
)
