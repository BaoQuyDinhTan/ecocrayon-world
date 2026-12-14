import type { CameraVolume } from '../collision/modelTypes'

export const CAMERA_RADIUS = 0.20
export const CAMERA_CLEARANCE = 0.10
export const AVATAR_HIDE_DISTANCE = 1.8

export interface CameraVolumeBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export function volumeBounds(volume: CameraVolume): CameraVolumeBounds {
  const [x, y, z] = volume.position
  const [sx, sy, sz] = volume.size
  return {
    minX: x - sx / 2,
    maxX: x + sx / 2,
    minY: y - sy / 2,
    maxY: y + sy / 2,
    minZ: z - sz / 2,
    maxZ: z + sz / 2,
  }
}

export interface Point3 {
  x: number
  y: number
  z: number
}

/** Clamp a camera point inside the keep-inside volume with a finite skin. */
export function clampPointToVolume(point: Point3, volume: CameraVolume, radius: number): Point3 {
  const b = volumeBounds(volume)
  const r = Number.isFinite(radius) ? Math.max(0, radius) : 0
  const loX = b.minX + r
  const hiX = b.maxX - r
  const loY = b.minY + r
  const hiY = b.maxY - r
  const loZ = b.minZ + r
  const hiZ = b.maxZ - r
  const midX = (b.minX + b.maxX) / 2
  const midY = (b.minY + b.maxY) / 2
  const midZ = (b.minZ + b.maxZ) / 2
  return {
    x: Number.isFinite(point.x) && loX <= hiX ? Math.min(hiX, Math.max(loX, point.x)) : midX,
    y: Number.isFinite(point.y) && loY <= hiY ? Math.min(hiY, Math.max(loY, point.y)) : midY,
    z: Number.isFinite(point.z) && loZ <= hiZ ? Math.min(hiZ, Math.max(loZ, point.z)) : midZ,
  }
}

export function pointInVolume(point: Point3, volume: CameraVolume, radius = 0): boolean {
  const b = volumeBounds(volume)
  const r = Math.max(0, radius)
  return point.x >= b.minX + r && point.x <= b.maxX - r
    && point.y >= b.minY + r && point.y <= b.maxY - r
    && point.z >= b.minZ + r && point.z <= b.maxZ - r
}
