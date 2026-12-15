import { expect, it } from 'vitest'
import { clampPointToVolume, pointInVolume, volumeBounds } from '../../../src/engine/camera/cameraVolume'
import { FACTORY_MODEL } from '../../../src/engine/collision/worldModels'

const room = FACTORY_MODEL.cameraVolumes.find(({ mode }) => mode === 'keep-inside')!
const bounds = volumeBounds(room)

it('clamps a point inside the keep-inside room with a finite radius', () => {
  const clamped = clampPointToVolume({ x: 50, y: -4, z: -50 }, room, 0.2)
  expect(pointInVolume(clamped, room, 0.2)).toBe(true)
  expect(clamped.x).toBeCloseTo(bounds.maxX - 0.2)
  expect(clamped.y).toBeGreaterThanOrEqual(bounds.minY + 0.2)
  expect(clamped.z).toBeCloseTo(bounds.minZ + 0.2)
})

it('keeps an interior point unchanged and handles non-finite radius safely', () => {
  const point = { x: 0, y: 2, z: 0 }
  expect(clampPointToVolume(point, room, 0.2)).toEqual(point)
  expect(Number.isFinite(clampPointToVolume({ x: NaN, y: Infinity, z: -Infinity }, room, 0.2).x)).toBe(true)
})
