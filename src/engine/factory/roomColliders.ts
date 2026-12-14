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
 * Camera-blocker projections of `FACTORY_MODEL` until 11B.1 derives the camera
 * rig directly from the model. `FACTORY_MODEL.solids` is the movement authority;
 * the legacy station-only `FACTORY_COLLIDERS` list is gone.
 */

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
