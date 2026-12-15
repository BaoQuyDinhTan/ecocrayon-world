import {
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Vec3 = [number, number, number]

interface CanopyPart {
  geometry: BufferGeometry
  position?: Vec3
  rotation?: Vec3
  scale?: Vec3
  tint: number
}

/**
 * Merge canopy lobes into one smooth-shaded vertex-coloured geometry. A baked
 * vertical light gradient (darker underside, brighter crown) plus a slight
 * per-lobe tint gives storybook foliage soft volume under the shared sun,
 * while the instance colour still tints each tree/bush separately.
 */
function mergeCanopy(
  parts: readonly CanopyPart[],
  gradient: (y: number) => number,
): BufferGeometry {
  const prepared: BufferGeometry[] = []
  for (const part of parts) {
    const source = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()
    const matrix = new Matrix4()
    const position = new Vector3(...(part.position ?? [0, 0, 0]))
    const rotation = new Euler(...(part.rotation ?? [0, 0, 0]))
    const quaternion = new Quaternion().setFromEuler(rotation)
    const scale = new Vector3(...(part.scale ?? [1, 1, 1]))
    matrix.compose(position, quaternion, scale)
    source.applyMatrix4(matrix)
    source.deleteAttribute('uv')
    source.deleteAttribute('uv1')
    source.deleteAttribute('color')
    const positionAttr = source.getAttribute('position')
    const colors = new Float32Array(positionAttr.count * 3)
    for (let index = 0; index < positionAttr.count; index += 1) {
      const shade = Math.max(0.68, Math.min(1.04, part.tint * gradient(positionAttr.getY(index))))
      colors[index * 3] = shade
      colors[index * 3 + 1] = shade
      colors[index * 3 + 2] = shade
    }
    source.setAttribute('color', new Float32BufferAttribute(colors, 3))
    prepared.push(source)
  }
  const merged = mergeGeometries(prepared, false)
  if (!merged) throw new Error('Unable to merge canopy geometry')
  merged.computeBoundingBox()
  merged.computeBoundingSphere()
  for (const geometry of prepared) geometry.dispose()
  return merged
}

let broadleafGeometry: BufferGeometry | undefined
let poplarGeometry: BufferGeometry | undefined
let pineGeometry: BufferGeometry | undefined
let bushGeometry: BufferGeometry | undefined

/** Smooth four-lobed broadleaf crown; one instanced draw call for all trees. */
export function getBroadleafCanopyGeometry(): BufferGeometry {
  if (broadleafGeometry) return broadleafGeometry
  const sphere = (width: number, height: number) => new SphereGeometry(1, width, height)
  const parts: CanopyPart[] = [
    { geometry: sphere(10, 6), position: [0, 1.58, 0], scale: [0.96, 0.98, 0.94], tint: 1 },
    { geometry: sphere(8, 4), position: [-0.55, 1.31, 0.16], scale: [0.72, 0.78, 0.7], tint: 0.88 },
    { geometry: sphere(8, 4), position: [0.55, 1.37, -0.12], scale: [0.68, 0.75, 0.66], tint: 0.96 },
    { geometry: sphere(8, 4), position: [-0.05, 1.98, -0.12], scale: [0.56, 0.58, 0.52], tint: 1.04 },
  ]
  broadleafGeometry = mergeCanopy(parts, (y) => 0.78 + 0.22 * Math.max(0, Math.min(1, (y - 0.45) / 2.15)))
  for (const part of parts) part.geometry.dispose()
  return broadleafGeometry
}

/** Soft slender teardrop poplar silhouette, replacing three stacked blobs. */
export function getPoplarCanopyGeometry(): BufferGeometry {
  if (poplarGeometry) return poplarGeometry
  const profile = [
    [0.01, 0.72],
    [0.16, 0.77],
    [0.34, 0.9],
    [0.5, 1.12],
    [0.6, 1.42],
    [0.63, 1.76],
    [0.58, 2.1],
    [0.48, 2.4],
    [0.34, 2.68],
    [0.18, 2.9],
    [0.01, 3.06],
  ] as const
  const lathe = new LatheGeometry(profile.map(([radius, y]) => new Vector2(radius, y)), 8)
  poplarGeometry = mergeCanopy(
    [{ geometry: lathe, tint: 1 }],
    (y) => 0.74 + 0.26 * Math.max(0, Math.min(1, (y - 0.72) / 2.34)),
  )
  lathe.dispose()
  return poplarGeometry
}

/** Soft three-tier fir silhouette with curved skirts instead of hard cones. */
export function getPineCanopyGeometry(): BufferGeometry {
  if (pineGeometry) return pineGeometry
  const tiers = [
    { bottom: 0.68, top: 1.76, radius: 0.88, tint: 0.92 },
    { bottom: 1.26, top: 2.3, radius: 0.72, tint: 0.98 },
    { bottom: 1.86, top: 2.86, radius: 0.56, tint: 1.03 },
  ]
  const parts: CanopyPart[] = []
  const sources: BufferGeometry[] = []
  for (const tier of tiers) {
    const height = tier.top - tier.bottom
    const profile = [
      [0.01, tier.bottom],
      [tier.radius * 0.9, tier.bottom + 0.015],
      [tier.radius, tier.bottom + height * 0.16],
      [tier.radius * 0.74, tier.bottom + height * 0.5],
      [0.01, tier.top],
    ] as const
    const geometry = new LatheGeometry(profile.map(([radius, y]) => new Vector2(radius, y)), 8)
    sources.push(geometry)
    parts.push({ geometry, tint: tier.tint })
  }
  pineGeometry = mergeCanopy(parts, (y) => 0.76 + 0.24 * Math.max(0, Math.min(1, (y - 0.68) / 2.18)))
  for (const geometry of sources) geometry.dispose()
  return pineGeometry
}

/** Two-lobed rounded shrub with baked top-light gradient. */
export function getBushGeometry(): BufferGeometry {
  if (bushGeometry) return bushGeometry
  const parts: CanopyPart[] = [
    { geometry: new SphereGeometry(1, 8, 4), position: [0, 0.36, 0], scale: [0.55, 0.4, 0.55], tint: 1 },
    { geometry: new SphereGeometry(1, 8, 4), position: [0.3, 0.29, 0.12], scale: [0.36, 0.3, 0.36], tint: 0.9 },
  ]
  bushGeometry = mergeCanopy(parts, (y) => 0.76 + 0.24 * Math.max(0, Math.min(1, (y + 0.05) / 0.8)))
  for (const part of parts) part.geometry.dispose()
  return bushGeometry
}
