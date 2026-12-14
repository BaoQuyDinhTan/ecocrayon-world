import { PLAYER_RADIUS, type Point2 } from './collision/colliders'
import type { InteractionClearance } from './collision/modelTypes'
import {
  FACTORY_DOOR,
  FACTORY_SPAWN,
  FACTORY_STATIONS,
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_WALL_THICKNESS,
} from '../game/factory'
import {
  VILLAGE_DOORS,
  VILLAGE_DOOR_LIST,
  type VillageDoorZone,
} from './village/doors'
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
export const CLEARANCE_RADIUS = PLAYER_RADIUS + 0.25

/** Corridor half-width kept free of solid decoration around each route. */
export const ROUTE_CLEARANCE = CLEARANCE_RADIUS

/** Free standing spot in front of each door/gate, from the door manifest. */
export const VILLAGE_DOOR_APPROACHES: Record<VillageDoorZone, Point2> = Object.fromEntries(
  VILLAGE_DOOR_LIST.map(({ zone, approach }) => [zone, approach]),
) as Record<VillageDoorZone, Point2>

/** Centre of the garden gate gap; the locked bar is a separate additive solid. */
export const GARDEN_GATE: Point2 = VILLAGE_DOORS.garden.trigger

/** Factory door approach on the walkable threshold, clear of the inner face. */
export const FACTORY_DOOR_APPROACH: Point2 = {
  x: FACTORY_DOOR.x,
  z: FACTORY_DOOR.z - FACTORY_WALL_THICKNESS / 2 - CLEARANCE_RADIUS,
}

/** Station stand front edge plus one clearance radius. */
const STATION_CLEARANCE_OFFSET = FACTORY_STATION_HALF_DEPTH + CLEARANCE_RADIUS

function clearance(id: string, point: Point2): InteractionClearance {
  return { id, x: point.x, z: point.z, radius: CLEARANCE_RADIUS }
}

export const VILLAGE_CLEARANCES: readonly InteractionClearance[] = [
  ...Object.entries(ZONE_ANCHORS).map(([zone, point]) => (
    clearance(`village.clearance.${zone}`, point)
  )),
  ...VILLAGE_DOOR_LIST.map(({ zone, approach }) => (
    clearance(`village.clearance.door.${zone}`, approach)
  )),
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
const FACTORY_SPAWN_POINT: Point2 = { x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z }

export const FACTORY_ROUTE_PATHS: readonly RoutePath[] = [
  {
    id: 'factory.door',
    points: [FACTORY_SPAWN_POINT, FACTORY_DOOR_APPROACH],
  },
  ...FACTORY_CLEARANCES.filter(({ id }) => id.startsWith('factory.clearance.station.'))
    .map((station) => ({
      id: `factory.station.${station.id}`,
      points: [FACTORY_SPAWN_POINT, { x: station.x, z: station.z }],
    })),
]
