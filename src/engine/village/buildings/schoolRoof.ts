/**
 * Coherent schoolhouse roof geometry: ridge along Z (front-to-back), gable
 * ends facing +Z/-Z. The roof underside follows the gable triangle edges and
 * overhangs the side walls and gable faces, closing every view without holes.
 */
export const SCHOOL_ROOF = {
  halfWidth: 3.5,
  halfDepth: 2.5,
  wallTop: 3.05,
  ridgeY: 4.51,
  thickness: 0.16,
  eaveOverhang: 0.55,
  gableOverhang: 0.35,
  ridgeOverlap: 0.18,
} as const

export const SCHOOL_ROOF_SLOPE = (SCHOOL_ROOF.ridgeY - SCHOOL_ROOF.wallTop) / SCHOOL_ROOF.halfWidth
export const SCHOOL_ROOF_ANGLE = Math.atan(SCHOOL_ROOF_SLOPE)

const COS = Math.cos(SCHOOL_ROOF_ANGLE)
const SIN = Math.sin(SCHOOL_ROOF_ANGLE)

export interface SchoolRoofSlab {
  side: -1 | 1
  position: [number, number, number]
  rotationZ: number
  size: [number, number, number]
}

/** Underside height of the roof plane at horizontal distance x from the ridge. */
export function schoolRoofUndersideY(x: number): number {
  return SCHOOL_ROOF.ridgeY - SCHOOL_ROOF_SLOPE * Math.abs(x)
}

/** Top surface height at horizontal distance x from the ridge. */
export function schoolRoofTopY(x: number): number {
  return schoolRoofUndersideY(x) + SCHOOL_ROOF.thickness / COS
}

export function schoolRoofSlabs(): readonly [SchoolRoofSlab, SchoolRoofSlab] {
  const eaveX = SCHOOL_ROOF.halfWidth + SCHOOL_ROOF.eaveOverhang
  const eaveY = schoolRoofUndersideY(eaveX)
  const run = eaveX
  const drop = SCHOOL_ROOF.ridgeY - eaveY
  const span = Math.hypot(run, drop)
  const length = span + SCHOOL_ROOF.ridgeOverlap
  const depth = SCHOOL_ROOF.halfDepth * 2 + SCHOOL_ROOF.gableOverhang * 2
  // Ridge centre line is half a slab thickness above the underside apex.
  const ridgeCenterX = (SCHOOL_ROOF.thickness / 2) * SIN
  const ridgeCenterY = SCHOOL_ROOF.ridgeY + (SCHOOL_ROOF.thickness / 2) * COS
  const travel = length / 2 - SCHOOL_ROOF.ridgeOverlap
  const centerX = ridgeCenterX + COS * travel
  const centerY = ridgeCenterY - SIN * travel
  return [
    {
      side: -1,
      position: [-centerX, centerY, 0],
      rotationZ: SCHOOL_ROOF_ANGLE,
      size: [length, SCHOOL_ROOF.thickness, depth],
    },
    {
      side: 1,
      position: [centerX, centerY, 0],
      rotationZ: -SCHOOL_ROOF_ANGLE,
      size: [length, SCHOOL_ROOF.thickness, depth],
    },
  ]
}


/** Layered front-gable oculus: each layer overlaps the one behind it while
 * every outer face stays separated by at least 1 cm. */
export const SCHOOL_OCULUS = {
  frame: { z: 2.54, depth: 0.1 },
  glass: { z: 2.59, depth: 0.03 },
  horizontalBar: { z: 2.607, depth: 0.024 },
  verticalBar: { z: 2.616, depth: 0.024 },
} as const
