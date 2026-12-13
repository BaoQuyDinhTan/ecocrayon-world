import { FACTORY_CAMERA_BLOCKERS } from '../factory/roomColliders'
import {
  boxFromFootprint,
  GARDEN_ARCH_BOX,
  GARDEN_GATE_BOX,
  GARDEN_GATE_SIGN_BOX,
  GARDEN_GATE_SIGN_DOT,
  GARDEN_GATE_SIGN_STEM,
  GARDEN_GATE_TRIM_BOXES,
  GARDEN_POST_BOXES,
  GARDEN_POST_CAP_BOXES,
  GARDEN_RAIL_BOXES,
  HERO_FOOTPRINTS,
  type LayoutBox,
  type Rectangle,
} from '../worldLayout'

function groundBox(rect: Rectangle, height: number): LayoutBox {
  return boxFromFootprint(rect, height / 2, height)
}

// Only solid geometry the arm may not pass through. Foliage, the player, the
// ground and the soft world fence are deliberately absent.
const OPEN_GARDEN_BLOCKERS = [
  groundBox(HERO_FOOTPRINTS.school, 6.9),
  groundBox(HERO_FOOTPRINTS.factory, 6.9),
  groundBox(HERO_FOOTPRINTS.studio, 5.2),
  groundBox(HERO_FOOTPRINTS.gallery, 3.4),
  ...GARDEN_RAIL_BOXES,
  ...GARDEN_POST_BOXES,
  ...GARDEN_POST_CAP_BOXES,
  GARDEN_ARCH_BOX,
]

const LOCKED_GARDEN_BLOCKERS = [
  ...OPEN_GARDEN_BLOCKERS,
  GARDEN_GATE_BOX,
  ...GARDEN_GATE_TRIM_BOXES,
  GARDEN_GATE_SIGN_BOX,
  GARDEN_GATE_SIGN_STEM,
  GARDEN_GATE_SIGN_DOT,
]

export function cameraBlockerBoxes(gardenUnlocked: boolean): readonly LayoutBox[] {
  return gardenUnlocked ? OPEN_GARDEN_BLOCKERS : LOCKED_GARDEN_BLOCKERS
}

/** Blocker set for the active scene; the factory never includes the floor. */
export function sceneCameraBlockerBoxes(
  sceneId: 'village' | 'factory',
  gardenUnlocked: boolean,
): readonly LayoutBox[] {
  return sceneId === 'factory' ? FACTORY_CAMERA_BLOCKERS : cameraBlockerBoxes(gardenUnlocked)
}
