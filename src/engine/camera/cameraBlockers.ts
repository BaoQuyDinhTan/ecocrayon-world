import type { CameraVolume, SolidVolume } from '../collision/modelTypes'
import { modelForScene } from '../collision/worldModels'
import type { LayoutBox } from '../worldLayout'

function volumeBox(volume: CameraVolume): LayoutBox {
  return {
    position: [volume.position[0], volume.position[1], volume.position[2]],
    size: [volume.size[0], volume.size[1], volume.size[2]],
  }
}

function solidBox(solid: SolidVolume): LayoutBox {
  const height = Math.max(0.02, solid.top - solid.bottom)
  const y = solid.bottom + height / 2
  if (solid.shape.kind === 'box') {
    return {
      position: [solid.shape.x, y, solid.shape.z],
      size: [solid.shape.hw * 2, height, solid.shape.hd * 2],
    }
  }
  return {
    position: [solid.shape.x, y, solid.shape.z],
    size: [solid.shape.r * 2, height, solid.shape.r * 2],
  }
}

/** Camera blockers are the model's blocker volumes plus camera-flagged solids. */
export function sceneCameraBlockerBoxes(
  sceneId: 'village' | 'factory',
  gardenUnlocked: boolean,
): readonly LayoutBox[] {
  const model = modelForScene(sceneId, gardenUnlocked)
  return [
    ...model.cameraVolumes.filter(({ mode }) => mode === 'blocker').map(volumeBox),
    ...model.solids.filter(({ camera }) => camera).map(solidBox),
  ]
}

export function cameraBlockerBoxes(gardenUnlocked: boolean): readonly LayoutBox[] {
  return sceneCameraBlockerBoxes('village', gardenUnlocked)
}

export function sceneCameraKeepInside(sceneId: 'village' | 'factory'): CameraVolume | null {
  const model = modelForScene(sceneId, true)
  return model.cameraVolumes.find(({ mode }) => mode === 'keep-inside') ?? null
}
