import { HERO_FOOTPRINTS } from '../worldLayout'

/**
 * Offsets from the garden footprint centre to its gameplay points. The hero
 * building places the decorative bed and can from these local values; the
 * trigger and the growth plot use the derived world positions.
 */
export const GARDEN_BED_LOCAL = { x: 1.8, z: -1.8 }
export const GARDEN_CAN_LOCAL = { x: -2.9, z: -1.2 }

/** Authored bed parts; the solid includes the outermost trim/corner post. */
export const GARDEN_BED_SOIL_HALF_WIDTH = 0.975
export const GARDEN_BED_SOIL_HALF_DEPTH = 0.525
export const GARDEN_BED_TRIM_HALF_WIDTH = 1.06
export const GARDEN_BED_TRIM_HALF_DEPTH = 0.59
export const GARDEN_BED_POST_OFFSET_X = 1.02
export const GARDEN_BED_POST_OFFSET_Z = 0.57
export const GARDEN_BED_POST_HALF = 0.09
export const GARDEN_BED_HALF_WIDTH = GARDEN_BED_POST_OFFSET_X + GARDEN_BED_POST_HALF
export const GARDEN_BED_HALF_DEPTH = GARDEN_BED_POST_OFFSET_Z + GARDEN_BED_POST_HALF
export const GARDEN_BED_TOP = 0.64

/** Authored watering-can parts; the solid covers the tilted spout reach. */
export const GARDEN_CAN_BODY_RADIUS = 0.3
export const GARDEN_CAN_SPOUT_CENTER_X = -0.36
export const GARDEN_CAN_SPOUT_CENTER_Y = 0.48
export const GARDEN_CAN_SPOUT_LENGTH = 0.55
export const GARDEN_CAN_SPOUT_TILT = 0.8
export const GARDEN_CAN_SPOUT_RADIUS = 0.05
export const GARDEN_CAN_HANDLE_Z = 0.3
export const GARDEN_CAN_HANDLE_DEPTH = 0.06
export const GARDEN_CAN_RADIUS = Math.max(
  GARDEN_CAN_BODY_RADIUS,
  Math.abs(GARDEN_CAN_SPOUT_CENTER_X)
    + Math.sin(GARDEN_CAN_SPOUT_TILT) * GARDEN_CAN_SPOUT_LENGTH / 2
    + GARDEN_CAN_SPOUT_RADIUS,
  GARDEN_CAN_HANDLE_Z + GARDEN_CAN_HANDLE_DEPTH / 2,
)
export const GARDEN_CAN_TOP = 0.73

/** Approved gap between an interaction anchor and its solid prop. */
export const GARDEN_APPROACH_MARGIN = 0.8
export const GARDEN_CAN_APPROACH_MARGIN = 0.72

const garden = HERO_FOOTPRINTS.garden

/** World-space soil bed: the growth/visual origin at the bed centre. */
export const GARDEN_BED = {
  x: garden.x + GARDEN_BED_LOCAL.x,
  z: garden.z + GARDEN_BED_LOCAL.z,
}

/**
 * Free standing spot at the bed's open west edge. The bed itself is solid, so
 * the trigger and route graph use this approach point; growth stays on
 * `GARDEN_BED`.
 */
export const GARDEN_BED_APPROACH = {
  x: GARDEN_BED.x - (GARDEN_BED_HALF_WIDTH + GARDEN_APPROACH_MARGIN),
  z: GARDEN_BED.z,
}

/** World-space watering can beside the gate path. */
export const GARDEN_CAN = {
  x: garden.x + GARDEN_CAN_LOCAL.x,
  z: garden.z + GARDEN_CAN_LOCAL.z,
}

/** Free standing spot in front of the solid watering can. */
export const GARDEN_CAN_APPROACH = {
  x: GARDEN_CAN.x,
  z: GARDEN_CAN.z + GARDEN_CAN_RADIUS + GARDEN_CAN_APPROACH_MARGIN,
}

/** The three beds: the working bed plus two decorative beds. */
export const GARDEN_BED_LOCALS = [
  GARDEN_BED_LOCAL,
  { x: 1.8, z: 1.8 },
  { x: 3, z: 0 },
] as const

export const GARDEN_BEDS = GARDEN_BED_LOCALS.map((local) => ({
  x: garden.x + local.x,
  z: garden.z + local.z,
}))

/** Trellis posts behind the eastern bed, shared by render and collision. */
export const GARDEN_TRELLIS_LOCAL_X = 4.2
export const GARDEN_TRELLIS_LOCAL_Z = [-1.5, 0, 1.5] as const
export const GARDEN_TRELLIS_POSTS = GARDEN_TRELLIS_LOCAL_Z.map((z) => ({
  x: garden.x + GARDEN_TRELLIS_LOCAL_X,
  z: garden.z + z,
}))

/** Garden actions use the zone trigger's reach and facing cone above 0.6 m. */
export const GARDEN_INTERACT_RANGE = 2.2
export const GARDEN_INTERACT_HALF_ANGLE = Math.PI / 4
/** Point-blank radius where facing is ignored (the avatar can stand on the point). */
export const GARDEN_POINT_BLANK_RANGE = 0.6
