import type { Collider } from '../../game/types'
import type { LayoutBox } from '../worldLayout'
import {
  FACTORY_MODEL,
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_STATION_HALF_WIDTH,
  FACTORY_WALL_BLOCKERS,
  FACTORY_WALL_HEIGHT,
} from '../collision/worldModels'

export {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_SPAWN,
  FACTORY_STATIONS,
} from '../../game/factory'

export {
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_STATION_HALF_WIDTH,
  FACTORY_WALL_BLOCKERS,
  FACTORY_WALL_HEIGHT,
} from '../collision/worldModels'

/**
 * Compatibility projections of `FACTORY_MODEL` while downstream tasks migrate
 * to the world model directly. The factory model is the single authority for
 * station and wall classification; these exports keep the current player,
 * camera and renderer contracts stable.
 */

/** Station stand footprints, in the approved station order. */
export const FACTORY_COLLIDERS: Collider[] = FACTORY_MODEL.solids
  .filter(({ category }) => category === 'station')
  .map(({ shape }) => shape)

/** Camera obstruction for the station stands, matching their render boxes. */
export const FACTORY_STATION_BLOCKERS: LayoutBox[] = FACTORY_MODEL.solids
  .filter(({ category, shape }) => category === 'station' && shape.kind === 'box')
  .map(({ bottom, top, shape }) => {
    if (shape.kind !== 'box') throw new Error('station solid must be a box')
    return {
      position: [shape.x, (bottom + top) / 2, shape.z],
      size: [shape.hw * 2, top - bottom, shape.hd * 2],
    }
  })

export const FACTORY_CAMERA_BLOCKERS: readonly LayoutBox[] = [
  ...FACTORY_WALL_BLOCKERS,
  ...FACTORY_STATION_BLOCKERS,
]
