import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  Path,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Vec3 = [number, number, number]
export type ColorInput = string | Color

export interface LoftRing {
  y: number
  rx: number
  rz: number
  cx?: number
  cz?: number
  /** Superellipse exponent: 2 is an ellipse, higher is squarer. */
  n?: number
}

export interface GeometryPart {
  geometry: BufferGeometry
  color: ColorInput
  position?: Vec3
  rotation?: Vec3
  scale?: Vec3 | number
}

function superellipse(angle: number, rx: number, rz: number, n: number): [number, number] {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const exponent = 2 / n
  return [
    Math.sign(cos) * Math.abs(cos) ** exponent * rx,
    Math.sign(sin) * Math.abs(sin) ** exponent * rz,
  ]
}

/**
 * Closed sculpted volume built from horizontal superellipse rings. Smooth
 * normals make it a continuous form rather than a stack of primitives.
 */
export function loftGeometry(rings: readonly LoftRing[], radial = 20): BufferGeometry {
  // Cap tessellation here: the silhouettes are smooth-shaded, so extra rings
  // beyond this budget add triangles without visible gameplay benefit.
  const segments = Math.min(16, Math.max(8, radial))
  const positions: number[] = []
  const indices: number[] = []
  const ringCount = rings.length
  if (ringCount < 2) throw new Error('loftGeometry needs at least two rings')
  for (const ring of rings) {
    const n = ring.n ?? 2
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2
      const [x, z] = superellipse(angle, ring.rx, ring.rz, n)
      positions.push((ring.cx ?? 0) + x, ring.y, (ring.cz ?? 0) + z)
    }
  }
  for (let ring = 0; ring < ringCount - 1; ring += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments
      const a = ring * segments + segment
      const b = ring * segments + next
      const c = (ring + 1) * segments + next
      const d = (ring + 1) * segments + segment
      indices.push(a, d, c, a, c, b)
    }
  }
  const bottom = rings[0]!
  const top = rings[ringCount - 1]!
  const bottomCenter = positions.length / 3
  positions.push(bottom.cx ?? 0, bottom.y, bottom.cz ?? 0)
  const topCenter = positions.length / 3
  positions.push(top.cx ?? 0, top.y, top.cz ?? 0)
  for (let segment = 0; segment < segments; segment += 1) {
    const next = (segment + 1) % segments
    indices.push(bottomCenter, segment, next)
    const topBase = (ringCount - 1) * segments
    indices.push(topCenter, topBase + next, topBase + segment)
  }
  // Ring lists may run top-to-bottom (limbs) or bottom-to-top (torsos).
  // Use the signed volume to guarantee outward-facing winding either way;
  // inverted lofts were the root cause of hollow, see-through limbs.
  let signedVolume = 0
  for (let index = 0; index < indices.length; index += 3) {
    const a = indices[index]! * 3
    const b = indices[index + 1]! * 3
    const c = indices[index + 2]! * 3
    const ax = positions[a]!, ay = positions[a + 1]!, az = positions[a + 2]!
    const bx = positions[b]!, by = positions[b + 1]!, bz = positions[b + 2]!
    const cx = positions[c]!, cy = positions[c + 1]!, cz = positions[c + 2]!
    signedVolume += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)
  }
  if (signedVolume < 0) {
    for (let index = 0; index < indices.length; index += 3) {
      const second = indices[index + 1]!
      indices[index + 1] = indices[index + 2]!
      indices[index + 2] = second
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function ellipsoidGeometry(
  radius: [number, number, number],
  widthSegments = 14,
  heightSegments = 10,
): BufferGeometry {
  const geometry = new SphereGeometry(1, Math.min(8, Math.max(6, widthSegments)), Math.min(6, Math.max(4, heightSegments)))
  geometry.scale(radius[0], radius[1], radius[2])
  return geometry
}

/**
 * Tapered tube swept along a Catmull-Rom path. `width` lies along the side
 * axis (perpendicular to `up`), `depth` along the remaining normal. Useful
 * for sculpted hair locks, brows, smiles, straps and leaf stems.
 */
export function sweepGeometry(
  points: readonly Vec3[],
  radius: number | ((t: number) => number),
  options: {
    width?: number
    depth?: number
    steps?: number
    radial?: number
    up?: Vec3
    n?: number
    endTaper?: number
  } = {},
): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
  const steps = Math.min(8, Math.max(5, options.steps ?? 16))
  const radial = Math.min(6, Math.max(5, options.radial ?? 9))
  const width = options.width ?? 1
  const depth = options.depth ?? 1
  const n = options.n ?? 2
  const up = new Vector3(...(options.up ?? [0, 0, 1])).normalize()
  const taper = options.endTaper ?? 0.35
  const positions: number[] = []
  const indices: number[] = []
  const side = new Vector3()
  const normal = new Vector3()
  const tangent = new Vector3()
  const center = new Vector3()

  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps
    curve.getPointAt(t, center)
    curve.getTangentAt(t, tangent).normalize()
    if (Math.abs(tangent.dot(up)) > 0.94) up.set(1, 0, 0)
    side.crossVectors(tangent, up).normalize()
    normal.crossVectors(side, tangent).normalize()
    const base = typeof radius === 'function' ? radius(t) : radius
    const endFactor = Math.min(1, taper + Math.sin(Math.PI * Math.min(1, t)) * (1 - taper))
    const w = base * width * endFactor
    const d = base * depth * endFactor
    for (let segment = 0; segment < radial; segment += 1) {
      const angle = (segment / radial) * Math.PI * 2
      const [x, z] = superellipse(angle, w, d, n)
      positions.push(
        center.x + side.x * x + normal.x * z,
        center.y + side.y * x + normal.y * z,
        center.z + side.z * x + normal.z * z,
      )
    }
  }
  for (let step = 0; step < steps; step += 1) {
    for (let segment = 0; segment < radial; segment += 1) {
      const next = (segment + 1) % radial
      const a = step * radial + segment
      const b = step * radial + next
      const c = (step + 1) * radial + next
      const d = (step + 1) * radial + segment
      indices.push(a, d, c, a, c, b)
    }
  }
  const startCenter = positions.length / 3
  curve.getPointAt(0, center)
  positions.push(center.x, center.y, center.z)
  const endCenter = positions.length / 3
  curve.getPointAt(1, center)
  positions.push(center.x, center.y, center.z)
  const lastBase = steps * radial
  for (let segment = 0; segment < radial; segment += 1) {
    const next = (segment + 1) % radial
    indices.push(startCenter, segment, next)
    indices.push(endCenter, lastBase + next, lastBase + segment)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/** Rounded rectangle shape helper for extruded panels, badges and brims. */
export function roundedRectShape(width: number, height: number, radius: number): Shape {
  const shape = new Shape()
  const w = width / 2
  const h = height / 2
  const r = Math.min(radius, w, h)
  shape.moveTo(-w + r, -h)
  shape.lineTo(w - r, -h)
  shape.quadraticCurveTo(w, -h, w, -h + r)
  shape.lineTo(w, h - r)
  shape.quadraticCurveTo(w, h, w - r, h)
  shape.lineTo(-w + r, h)
  shape.quadraticCurveTo(-w, h, -w, h - r)
  shape.lineTo(-w, -h + r)
  shape.quadraticCurveTo(-w, -h, -w + r, -h)
  return shape
}

/** Extrude a 2D shape in XY with a rounded bevel, centred on Z. */
export function extrudeShape(
  shape: Shape,
  depth: number,
  bevel = 0.012,
  curveSegments = 8,
): BufferGeometry {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: Math.min(4, curveSegments),
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

export function roundedPanelGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
  bevel = 0.012,
): BufferGeometry {
  return extrudeShape(roundedRectShape(width, height, radius), depth, bevel)
}

/** A horizontal extruded disc/ring, optionally only a front arc (hat brims). */
export function brimGeometry(options: {
  innerRx: number
  innerRz: number
  outerRx: number
  outerRz: number
  thickness: number
  arc?: number
  bevel?: number
}): BufferGeometry {
  const { innerRx, innerRz, outerRx, outerRz, thickness, bevel = 0.012 } = options
  const arc = options.arc ?? Math.PI * 2
  const full = arc >= Math.PI * 2 - 1e-6
  const shape = new Shape()
  const steps = 32
  if (full) {
    // Sample the ellipse explicitly. Shape.absellipse hands Three a single
    // curve that ExtrudeGeometry samples with its low curveSegments default,
    // which turned the round sun-hat brim into an octagon.
    for (let index = 0; index < steps; index += 1) {
      const angle = (index / steps) * Math.PI * 2
      const x = Math.cos(angle) * outerRx
      const y = Math.sin(angle) * outerRz
      if (index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()
    const hole = new Path()
    for (let index = steps - 1; index >= 0; index -= 1) {
      const angle = (index / steps) * Math.PI * 2
      const x = Math.cos(angle) * innerRx
      const y = Math.sin(angle) * innerRz
      if (index === steps - 1) hole.moveTo(x, y)
      else hole.lineTo(x, y)
    }
    hole.closePath()
    shape.holes.push(hole)
  } else {
    const half = arc / 2
    // Shape Y maps to world +Z after laying flat, so 0 is the front (+Z).
    for (let index = 0; index <= steps; index += 1) {
      const angle = -half + (index / steps) * arc
      const x = Math.sin(angle) * outerRx
      const y = Math.cos(angle) * outerRz
      if (index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    for (let index = steps; index >= 0; index -= 1) {
      const angle = -half + (index / steps) * arc
      const x = Math.sin(angle) * innerRx
      const y = Math.cos(angle) * innerRz
      shape.lineTo(x, y)
    }
    shape.closePath()
  }
  const geometry = extrudeShape(shape, thickness, bevel, 4)
  // Lay the XY shape flat: shape +Y becomes world +Z, extrusion becomes Y.
  geometry.rotateX(Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}

/** Layered leaf silhouette with a pointed tip and soft central volume. */
export function leafGeometry(length: number, width: number, curl = 0): BufferGeometry {
  const rings: LoftRing[] = []
  const steps = 8
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps
    const taper = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.75
    rings.push({
      y: t * length,
      rx: Math.max(0.004, width * taper),
      rz: Math.max(0.003, width * 0.28 * taper + 0.004),
      cx: curl * t * t,
      n: 2,
    })
  }
  return loftGeometry(rings, 8)
}

function matrixFor(part: GeometryPart): Matrix4 {
  const matrix = new Matrix4()
  const position = new Vector3(...(part.position ?? [0, 0, 0]))
  const rotation = new Euler(...(part.rotation ?? [0, 0, 0]))
  const quaternion = new Quaternion().setFromEuler(rotation)
  const scaleValue = part.scale ?? 1
  const scale = typeof scaleValue === 'number'
    ? new Vector3(scaleValue, scaleValue, scaleValue)
    : new Vector3(...scaleValue)
  matrix.compose(position, quaternion, scale)
  return matrix
}

/**
 * Bake a list of coloured parts into one vertex-coloured BufferGeometry.
 * Every rigid joint group then costs a single draw call while keeping its
 * deliberate colour blocking.
 */
export function bakeColoredGeometry(parts: readonly GeometryPart[]): BufferGeometry {
  const prepared: BufferGeometry[] = []
  let totalVertices = 0
  for (const part of parts) {
    const source = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()
    source.applyMatrix4(matrixFor(part))
    source.deleteAttribute('uv')
    source.deleteAttribute('uv1')
    source.deleteAttribute('color')
    if (!source.getAttribute('normal')) source.computeVertexNormals()
    const count = source.getAttribute('position').count
    totalVertices += count
    const color = part.color instanceof Color ? part.color : new Color(part.color)
    const colors = new Float32Array(count * 3)
    for (let vertex = 0; vertex < count; vertex += 1) {
      // Slight deterministic facet variation keeps matte volumes from reading flat.
      const shade = 0.97 + 0.03 * Math.sin(vertex * 1.73 + (part.position?.[1] ?? 0) * 7)
      colors[vertex * 3] = color.r * shade
      colors[vertex * 3 + 1] = color.g * shade
      colors[vertex * 3 + 2] = color.b * shade
    }
    source.setAttribute('color', new Float32BufferAttribute(colors, 3))
    prepared.push(source)
  }
  const merged = mergeGeometries(prepared, false)
  if (!merged) throw new Error('Unable to merge character geometry')
  merged.computeBoundingBox()
  merged.computeBoundingSphere()
  // Free the per-part copies; merged owns its buffers.
  for (const geometry of prepared) geometry.dispose()
  void totalVertices
  return merged
}
