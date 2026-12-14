import type { Point2 } from './collision/colliders'
import type { InteractionClearance } from './collision/modelTypes'
import {
  FACTORY_DOOR,
  FACTORY_STATIONS,
} from '../game/factory'
import {
  GARDEN_BED_APPROACH,
  GARDEN_CAN_APPROACH,
} from './village/gardenPoints'
import { ZONE_ANCHORS } from './worldLayout'

/**
 * Interaction anchors and required walking routes (Stage 11 spec §2.6). The
 * runtime never navigates these paths; `worldModels` publishes the clearance
 * entries, the decor generator keeps solids out of the corridors, and the unit
 * audit proves a player-radius path exists from the plaza/to the door.
 */

/** Player radius plus margin; every interaction anchor needs this free circle. */
export const CLEARANCE_RADIUS = 0.65

/** Corridor half-width kept free of solid decoration around each route. */
export const ROUTE_CLEARANCE = 0.65

/** Free standing spot in front of each door/gate, clear of its solid face. */
export const VILLAGE_DOOR_APPROACHES: Record<
  'school' | 'garden' | 'factory' | 'studio' | 'gallery',
  Point2
> = {
  school: { x: ZONE_ANCHORS.school.x, z: -13.4 },
  garden: { x: 10.9, z: -3 },
  factory: { x: ZONE_ANCHORS.factory.x, z: 10.9 },
  studio: { x: ZONE_ANCHORS.studio.x, z: 10.9 },
  gallery: { x: -11.9, z: -1.1 },
}

/** Centre of the garden gate gap; the locked bar is a separate additive solid. */
export const GARDEN_GATE: Point2 = { x: 12, z: -3 }

/** Factory door approach on the walkable threshold, clear of the door stop. */
export const FACTORY_DOOR_APPROACH: Point2 = { x: FACTORY_DOOR.x, z: 4.2 }

/** Station stand front edge plus one clearance radius. */
const STATION_CLEARANCE_OFFSET = 1.15

function clearance(id: string, point: Point2): InteractionClearance {
  return { id, x: point.x, z: point.z, radius: CLEARANCE_RADIUS }
}

export const VILLAGE_CLEARANCES: readonly InteractionClearance[] = [
  clearance('village.clearance.plaza', ZONE_ANCHORS.plaza),
  clearance('village.clearance.school', ZONE_ANCHORS.school),
  clearance('village.clearance.garden', ZONE_ANCHORS.garden),
  clearance('village.clearance.factory', ZONE_ANCHORS.factory),
  clearance('village.clearance.studio', ZONE_ANCHORS.studio),
  clearance('village.clearance.gallery', ZONE_ANCHORS.gallery),
  clearance('village.clearance.door.school', VILLAGE_DOOR_APPROACHES.school),
  clearance('village.clearance.door.garden', VILLAGE_DOOR_APPROACHES.garden),
  clearance('village.clearance.door.factory', VILLAGE_DOOR_APPROACHES.factory),
  clearance('village.clearance.door.studio', VILLAGE_DOOR_APPROACHES.studio),
  clearance('village.clearance.door.gallery', VILLAGE_DOOR_APPROACHES.gallery),
  clearance('village.clearance.garden.bed', GARDEN_BED_APPROACH),
  clearance('village.clearance.garden.can', GARDEN_CAN_APPROACH),
]

export const FACTORY_CLEARANCES: readonly InteractionClearance[] = [
  clearance('factory.clearance.door', FACTORY_DOOR_APPROACH),
  ...FACTORY_STATIONS.map(({ id, x, z }) => (
    clearance(`factory.clearance.station.${id}`, { x, z: z + STATION_CLEARANCE_OFFSET })
  )),
]

export interface RoutePath {
  id: string
  points: readonly Point2[]
}

/** Plaza to every door, garden bed and can; decor also clears these corridors. */
export const VILLAGE_ROUTE_PATHS: readonly RoutePath[] = [
  {
    id: 'plaza.school',
    points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.school, VILLAGE_DOOR_APPROACHES.school],
  },
  {
    id: 'plaza.garden',
    points: [
      ZONE_ANCHORS.plaza,
      ZONE_ANCHORS.garden,
      VILLAGE_DOOR_APPROACHES.garden,
      GARDEN_GATE,
      GARDEN_BED_APPROACH,
    ],
  },
  {
    id: 'garden.can',
    points: [GARDEN_GATE, GARDEN_CAN_APPROACH],
  },
  {
    id: 'plaza.factory',
    points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.factory, VILLAGE_DOOR_APPROACHES.factory],
  },
  {
    id: 'plaza.studio',
    points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.studio, VILLAGE_DOOR_APPROACHES.studio],
  },
  {
    id: 'plaza.gallery',
    points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.gallery, VILLAGE_DOOR_APPROACHES.gallery],
  },
]

/** Spawn to the door and every station inside the factory. */
export const FACTORY_ROUTE_PATHS: readonly RoutePath[] = [
  {
    id: 'factory.door',
    points: [{ x: 0, z: 4.4 }, FACTORY_DOOR_APPROACH],
  },
  ...FACTORY_CLEARANCES.filter(({ id }) => id.startsWith('factory.clearance.station.'))
    .map((station) => ({
      id: `factory.station.${station.id}`,
      points: [{ x: 0, z: 4.4 }, { x: station.x, z: station.z }],
    })),
]
