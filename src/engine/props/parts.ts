/** Shared render-part vocabulary for descriptor props and authored groups. */

export type PropPartGeometry = 'box' | 'cylinder' | 'cone' | 'sphere'

export interface PropPart {
  geometry: PropPartGeometry
  position: [number, number, number]
  /** Boxes use full extents; cylinders/cones radius x/z + height y; spheres radii. */
  scale: [number, number, number]
  color: string
  rotation?: [number, number, number]
}

export interface PartBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export function partExtents(part: PropPart): { hw: number; hh: number; hd: number } {
  const [sx, sy, sz] = part.scale
  if (part.geometry === 'box') return { hw: sx / 2, hh: sy / 2, hd: sz / 2 }
  if (part.geometry === 'sphere') return { hw: sx, hh: sy, hd: sz }
  const [rx, , rz] = part.rotation ?? [0, 0, 0]
  const quarterTurnX = Math.abs(Math.abs(rx) - Math.PI / 2) < 1e-6
  const quarterTurnZ = Math.abs(Math.abs(rz) - Math.PI / 2) < 1e-6
  if (quarterTurnX) return { hw: sx, hh: sx, hd: sy / 2 }
  if (quarterTurnZ) return { hw: sy / 2, hh: sx, hd: sx }
  return { hw: sx, hh: sy / 2, hd: sz }
}

/** Axis-aligned world bounds of a part list (rotation is not used by the data). */
export function partsBounds(parts: readonly PropPart[]): PartBounds {
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  let minZ = Number.POSITIVE_INFINITY
  let maxZ = Number.NEGATIVE_INFINITY
  for (const part of parts) {
    const { hw, hh, hd } = partExtents(part)
    minX = Math.min(minX, part.position[0] - hw)
    maxX = Math.max(maxX, part.position[0] + hw)
    minY = Math.min(minY, part.position[1] - hh)
    maxY = Math.max(maxY, part.position[1] + hh)
    minZ = Math.min(minZ, part.position[2] - hd)
    maxZ = Math.max(maxZ, part.position[2] + hd)
  }
  return { minX, maxX, minY, maxY, minZ, maxZ }
}

export function boxPart(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  color: string,
  rotation?: [number, number, number],
): PropPart {
  return { geometry: 'box', position: [x, y, z], scale: [sx, sy, sz], color, rotation }
}

export function cylinderPart(
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  color: string,
  rotation?: [number, number, number],
): PropPart {
  return {
    geometry: 'cylinder',
    position: [x, y, z],
    scale: [radius, height, radius],
    color,
    rotation,
  }
}

export function conePart(
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  color: string,
): PropPart {
  return { geometry: 'cone', position: [x, y, z], scale: [radius, height, radius], color }
}

export function spherePart(
  x: number,
  y: number,
  z: number,
  radiusX: number,
  radiusY: number,
  radiusZ: number,
  color: string,
): PropPart {
  return { geometry: 'sphere', position: [x, y, z], scale: [radiusX, radiusY, radiusZ], color }
}
