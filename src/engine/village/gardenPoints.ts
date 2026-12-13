import { HERO_FOOTPRINTS } from '../worldLayout'

/**
 * Offsets from the garden footprint centre to its gameplay points. The hero
 * building places the decorative bed and can from these local values; the
 * trigger and the growth plot use the derived world positions.
 */
export const GARDEN_BED_LOCAL = { x: 1.8, z: -1.8 }
export const GARDEN_CAN_LOCAL = { x: -2.9, z: -1.2 }

const garden = HERO_FOOTPRINTS.garden

/** World-space soil bed: the interact point and the growth plot origin. */
export const GARDEN_BED = {
  x: garden.x + GARDEN_BED_LOCAL.x,
  z: garden.z + GARDEN_BED_LOCAL.z,
}

/** World-space watering can beside the gate path. */
export const GARDEN_CAN = {
  x: garden.x + GARDEN_CAN_LOCAL.x,
  z: garden.z + GARDEN_CAN_LOCAL.z,
}

/** Garden actions use the zone trigger's reach and facing cone above 0.6 m. */
export const GARDEN_INTERACT_RANGE = 2.2
export const GARDEN_INTERACT_HALF_ANGLE = Math.PI / 4
/** Point-blank radius where facing is ignored (the avatar can stand on the point). */
export const GARDEN_POINT_BLANK_RANGE = 0.6
