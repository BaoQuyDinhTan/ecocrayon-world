import { BufferGeometry, Float32BufferAttribute, Shape } from 'three'
import { PLAYER_RIG as RIG } from '../rig'
import {
  bakeColoredGeometry,
  brimGeometry,
  ellipsoidGeometry,
  extrudeShape,
  leafGeometry,
  loftGeometry,
  roundedPanelGeometry,
  sweepGeometry,
  type GeometryPart,
  type Vec3,
} from './geometry'

export type AvatarPreset = 0 | 1 | 2

export interface AvatarGeometrySet {
  head: BufferGeometry
  torso: BufferGeometry
  armLeft: BufferGeometry
  armRight: BufferGeometry
  elbowLeft: BufferGeometry
  elbowRight: BufferGeometry
  legLeft: BufferGeometry
  legRight: BufferGeometry
  kneeLeft: BufferGeometry
  kneeRight: BufferGeometry
}

interface Palette {
  skin: string
  skinShade: string
  blush: string
  freckle?: string
  hair: string
  hairShade: string
  hairLight: string
  brow: string
  eye: string
  eyeShine: string
  mouth: string
  shirt: string
  shirtShade: string
  shirtLight: string
  trim: string
  trimShade: string
  shorts: string
  shortsShade: string
  sock: string
  boot: string
  bootShade: string
  bootLight: string
  sole: string
  hat: string
  hatDark: string
  hatLight: string
  accent: string
  accentDark: string
  cream: string
  pocket: string
}

const CLOUD: Palette = {
  skin: '#B97B53',
  skinShade: '#9E6241',
  blush: '#D98C73',
  hair: '#352722',
  hairShade: '#251A16',
  hairLight: '#493930',
  brow: '#231611',
  eye: '#222827',
  eyeShine: '#FFFDF5',
  mouth: '#59302A',
  shirt: '#55B7E8',
  shirtShade: '#3189B8',
  shirtLight: '#8BD5F3',
  trim: '#FFF5E2',
  trimShade: '#E6D2AC',
  shorts: '#EAD5AA',
  shortsShade: '#D2BA8C',
  sock: '#FFF5DF',
  boot: '#2F5C78',
  bootShade: '#234559',
  bootLight: '#4E7F9C',
  sole: '#1C3343',
  hat: '#52B4E7',
  hatDark: '#2E84B5',
  hatLight: '#8AD6F4',
  accent: '#FFD15C',
  accentDark: '#F29B3D',
  cream: '#FFF8E8',
  pocket: '#EBD7AF',
}

const SUN: Palette = {
  skin: '#F2C89D',
  skinShade: '#DBA87D',
  blush: '#ED9B8B',
  freckle: '#C6805F',
  hair: '#964B2B',
  hairShade: '#78381F',
  hairLight: '#B6633B',
  brow: '#63301C',
  eye: '#2D3328',
  eyeShine: '#FFFDF5',
  mouth: '#70362C',
  shirt: '#FFC93C',
  shirtShade: '#E6A72B',
  shirtLight: '#FFE079',
  trim: '#F58A38',
  trimShade: '#D76A28',
  shorts: '#F2E0B8',
  shortsShade: '#D9C59A',
  sock: '#FFF4DC',
  boot: '#B65D37',
  bootShade: '#8A4226',
  bootLight: '#D98355',
  sole: '#64311E',
  hat: '#FFCF4A',
  hatDark: '#E1A826',
  hatLight: '#FFE58A',
  accent: '#E97748',
  accentDark: '#C3522D',
  cream: '#FFF5DF',
  pocket: '#F4DBA7',
}

const LEAF: Palette = {
  skin: '#F2BE92',
  skinShade: '#E1A273',
  blush: '#EE9A88',
  hair: '#6A4229',
  hairShade: '#55311D',
  hairLight: '#855636',
  brow: '#3B2012',
  eye: '#273329',
  eyeShine: '#FFFDF5',
  mouth: '#6B352C',
  shirt: '#55B158',
  shirtShade: '#3F8E4A',
  shirtLight: '#7BCE72',
  trim: '#FFF1D4',
  trimShade: '#E5CFA8',
  shorts: '#36523D',
  shortsShade: '#294030',
  sock: '#FFF4DD',
  boot: '#A66D45',
  bootShade: '#7E4D30',
  bootLight: '#C48B5E',
  sole: '#5E3B29',
  hat: '#56B05A',
  hatDark: '#358542',
  hatLight: '#84D174',
  accent: '#F58220',
  accentDark: '#D45E2A',
  cream: '#FFF5DF',
  pocket: '#F0D9B0',
}

/** Tapered soft lock lying along the scalp; roots sit inside the hair cap. */
function hairLock(
  points: readonly Vec3[],
  radius: number,
  depth = 0.62,
  color: string = LEAF.hair,
  width = 1.05,
  endTaper = 0.42,
): GeometryPart {
  return {
    geometry: sweepGeometry(points, radius, {
      steps: 18,
      radial: 10,
      up: [0, 0, 1],
      width,
      depth,
      endTaper,
    }),
    color,
  }
}

function brow(side: -1 | 1, color: string, lift = 0): GeometryPart {
  return {
    geometry: sweepGeometry(
      [
        [side * 0.111, 0.062 + lift, 0.181],
        [side * 0.083, 0.076 + lift, 0.197],
        [side * 0.052, 0.068 + lift, 0.2],
      ],
      0.009,
      { steps: 10, radial: 8, up: [0, 0, 1], width: 1.25, depth: 0.62, endTaper: 0.45 },
    ),
    color,
  }
}

function faceParts(p: Palette, freckles = false): GeometryPart[] {
  const parts: GeometryPart[] = []
  // Smooth jaw/cheek/crown loft: one continuous face volume.
  parts.push({
    geometry: loftGeometry([
      { y: -0.212, rx: 0.055, rz: 0.05, cz: 0.012 },
      { y: -0.188, rx: 0.105, rz: 0.094, cz: 0.018, n: 2.15 },
      { y: -0.14, rx: 0.158, rz: 0.14, cz: 0.012, n: 2.2 },
      { y: -0.075, rx: 0.2, rz: 0.177, cz: 0.006, n: 2.2 },
      { y: 0.0, rx: 0.219, rz: 0.197, cz: 0, n: 2.15 },
      { y: 0.075, rx: 0.224, rz: 0.2, cz: -0.004, n: 2.1 },
      { y: 0.14, rx: 0.205, rz: 0.186, cz: -0.008, n: 2.1 },
      { y: 0.195, rx: 0.152, rz: 0.14, cz: -0.012, n: 2.05 },
      { y: 0.228, rx: 0.075, rz: 0.07, cz: -0.015 },
      { y: 0.238, rx: 0.018, rz: 0.018, cz: -0.015 },
    ], 28),
    color: p.skin,
  })
  // Ears, tucked slightly behind the cheeks and smaller so hair can frame them.
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: ellipsoidGeometry([0.033, 0.048, 0.026], 12, 8),
      color: p.skin,
      position: [side * 0.213, -0.018, -0.004],
      rotation: [0, 0, side * 0.14],
    })
    parts.push({
      geometry: ellipsoidGeometry([0.016, 0.026, 0.01], 10, 7),
      color: p.skinShade,
      position: [side * 0.226, -0.015, 0.012],
      rotation: [0, side * 0.25, side * 0.14],
    })
  }
  // Eyes: soft glossy ovals set into the face, with a single clear highlight.
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: ellipsoidGeometry([0.031, 0.04, 0.017], 14, 10),
      color: p.eye,
      position: [side * 0.081, 0.012, 0.184],
      rotation: [0, side * 0.16, 0],
    })
    parts.push({
      geometry: ellipsoidGeometry([0.0095, 0.0115, 0.006], 6, 4),
      color: p.eyeShine,
      position: [side * 0.081 - 0.008, 0.026, 0.199],
    })
  }
  parts.push(brow(-1, p.brow), brow(1, p.brow))
  // Button nose and soft flush cheeks hugging the curved face.
  parts.push({
    geometry: ellipsoidGeometry([0.026, 0.023, 0.026], 12, 8),
    color: p.skinShade,
    position: [0, -0.022, 0.198],
  })
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: ellipsoidGeometry([0.044, 0.026, 0.011], 14, 8),
      color: p.blush,
      position: [side * 0.126, -0.062, 0.16],
      rotation: [0, side * 0.58, 0],
    })
    if (freckles && p.freckle) {
      for (const [dx, dy] of [[0.0, 0.016], [-0.018, 0.002], [0.018, 0.001], [0.004, -0.011]] as const) {
        parts.push({
          geometry: ellipsoidGeometry([0.005, 0.005, 0.004], 6, 4),
          color: p.freckle,
          position: [side * 0.124 + dx, -0.043 + dy, 0.171],
          rotation: [0, side * 0.58, 0],
        })
      }
    }
  }
  // Friendly curved smile.
  parts.push({
    geometry: sweepGeometry(
      [
        [-0.044, -0.083, 0.191],
        [-0.023, -0.1, 0.201],
        [0, -0.105, 0.204],
        [0.023, -0.1, 0.201],
        [0.044, -0.083, 0.191],
      ],
      0.0072,
      { steps: 14, radial: 8, up: [0, 0, 1], width: 1.05, depth: 0.9, endTaper: 0.55 },
    ),
    color: p.mouth,
  })
  return parts
}

/** Hair cap: one continuous hairline-conforming shell from crown to nape. */
function hairCapGeometry(
  edgeDegrees: readonly [number, number][],
  center: Vec3,
  radii: Vec3,
  radial = 44,
  rings = 10,
  edgeVolume = 0.97,
): BufferGeometry {
  const edgeAt = (azimuth: number): number => {
    const degrees = Math.abs((azimuth * 180) / Math.PI)
    const normalized = degrees > 180 ? 360 - degrees : degrees
    for (let index = 0; index < edgeDegrees.length - 1; index += 1) {
      const [a0, e0] = edgeDegrees[index]!
      const [a1, e1] = edgeDegrees[index + 1]!
      if (normalized >= a0 && normalized <= a1) {
        const t = (normalized - a0) / (a1 - a0)
        const smooth = t * t * (3 - 2 * t)
        return ((e0 + (e1 - e0) * smooth) * Math.PI) / 180
      }
    }
    return (edgeDegrees[edgeDegrees.length - 1]![1] * Math.PI) / 180
  }
  const radialCount = Math.min(24, radial)
  const ringCount = Math.min(8, rings)
  const positions: number[] = []
  const indices: number[] = []
  positions.push(center[0], center[1] + radii[1] * 1.025, center[2])
  for (let ring = 1; ring <= ringCount; ring += 1) {
    const r = ring / ringCount
    for (let segment = 0; segment < radialCount; segment += 1) {
      const azimuth = (segment / radialCount) * Math.PI * 2
      const phi = edgeAt(azimuth) * r
      const volume = 1.045 - (1.045 - edgeVolume) * Math.max(0, (r - 0.55) / 0.45) ** 2
      positions.push(
        center[0] + radii[0] * volume * Math.sin(phi) * Math.sin(azimuth),
        center[1] + radii[1] * volume * Math.cos(phi),
        center[2] + radii[2] * volume * Math.sin(phi) * Math.cos(azimuth),
      )
    }
  }
  // Turn the open hairline edge inward into a soft rolled rim that tucks
  // inside the face/head volume. This closes the visible gap that made the
  // side profile look like a thin helmet shell floating over the skin.
  const lipRing = ringCount + 1
  const lipVolume = 0.86
  for (let segment = 0; segment < radialCount; segment += 1) {
    const azimuth = (segment / radialCount) * Math.PI * 2
    const phi = edgeAt(azimuth)
    positions.push(
      center[0] + radii[0] * lipVolume * Math.sin(phi) * Math.sin(azimuth),
      center[1] + radii[1] * lipVolume * Math.cos(phi),
      center[2] + radii[2] * lipVolume * Math.sin(phi) * Math.cos(azimuth),
    )
  }
  for (let segment = 0; segment < radialCount; segment += 1) {
    const next = (segment + 1) % radialCount
    indices.push(0, 1 + segment, 1 + next)
  }
  for (let ring = 1; ring < lipRing; ring += 1) {
    for (let segment = 0; segment < radialCount; segment += 1) {
      const next = (segment + 1) % radialCount
      const a = 1 + (ring - 1) * radialCount + segment
      const b = 1 + (ring - 1) * radialCount + next
      const c = 1 + ring * radialCount + next
      const d = 1 + ring * radialCount + segment
      indices.push(a, d, c, a, c, b)
    }
  }
  return geometryFromArrays(positions, indices)
}

function geometryFromArrays(positions: number[], indices: number[]): BufferGeometry {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function leafHairParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: hairCapGeometry(
      [[0, 44], [28, 50], [55, 62], [82, 86], [105, 104], [135, 118], [160, 125], [180, 128]],
      [0, 0.032, -0.012],
      [0.25, 0.24, 0.237],
    ),
    color: LEAF.hair,
  })
  // Soft side-swept fringe: broad overlapping locks rooted inside the cap,
  // flowing from the left part across the forehead to the right temple.
  parts.push(hairLock(
    [[-0.175, 0.18, 0.06], [-0.115, 0.166, 0.15], [-0.035, 0.148, 0.195], [0.055, 0.132, 0.205], [0.13, 0.115, 0.188], [0.19, 0.095, 0.135]],
    0.05,
    0.5,
    LEAF.hair,
    1.22,
    0.46,
  ))
  parts.push(hairLock(
    [[-0.2, 0.145, 0.035], [-0.155, 0.135, 0.125], [-0.082, 0.117, 0.182], [-0.004, 0.104, 0.2]],
    0.038,
    0.54,
    LEAF.hairShade,
    1.15,
    0.48,
  ))
  parts.push(hairLock(
    [[0.015, 0.185, 0.1], [0.085, 0.165, 0.162], [0.155, 0.139, 0.17], [0.208, 0.11, 0.122]],
    0.041,
    0.56,
    LEAF.hair,
    1.12,
    0.48,
  ))
  for (const side of [-1, 1] as const) {
    // Short temple sweep rooted inside the cap; ends above the ear so it
    // frames the face instead of hanging like a detached sideburn.
    parts.push(hairLock(
      [[side * 0.185, 0.13, 0.035], [side * 0.222, 0.075, 0.065], [side * 0.234, 0.015, 0.07], [side * 0.228, -0.03, 0.058]],
      0.033,
      0.62,
      LEAF.hair,
      1.14,
      0.54,
    ))
    // Short layered nape tufts, heavily overlapped with the back cap.
    parts.push(hairLock(
      [[side * 0.055, 0.0, -0.185], [side * 0.078, -0.06, -0.205], [side * 0.07, -0.11, -0.195], [side * 0.052, -0.15, -0.17]],
      0.045,
      0.58,
      LEAF.hairShade,
      1.15,
      0.48,
    ))
  }
  return parts
}

function leafHatParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  // Soft field-cap crown.
  parts.push({
    geometry: loftGeometry([
      { y: 0.19, rx: 0.238, rz: 0.224, cz: -0.015, n: 2.15 },
      { y: 0.225, rx: 0.262, rz: 0.245, cz: -0.02, n: 2.1 },
      { y: 0.278, rx: 0.251, rz: 0.236, cz: -0.026, n: 2.1 },
      { y: 0.32, rx: 0.19, rz: 0.183, cz: -0.03, n: 2.05 },
      { y: 0.345, rx: 0.086, rz: 0.086, cz: -0.032 },
      { y: 0.353, rx: 0.024, rz: 0.024, cz: -0.032 },
    ], 28),
    color: LEAF.hat,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.196, rx: 0.244, rz: 0.23, cz: -0.015, n: 2.15 },
      { y: 0.245, rx: 0.264, rz: 0.247, cz: -0.021, n: 2.1 },
    ], 28),
    color: LEAF.hatDark,
  })
  parts.push({
    geometry: brimGeometry({
      innerRx: 0.185,
      innerRz: 0.18,
      outerRx: 0.282,
      outerRz: 0.325,
      thickness: 0.022,
      arc: Math.PI * 1.06,
      bevel: 0.01,
    }),
    color: LEAF.hatDark,
    position: [0, 0.203, 0.012],
    rotation: [-0.055, 0, 0],
  })
  // Two original curved sprout leaves with tapered stems.
  parts.push({
    geometry: sweepGeometry([[0, 0.34, -0.028], [-0.008, 0.362, -0.022], [-0.01, 0.384, -0.018]], 0.012, {
      steps: 8, radial: 8, endTaper: 0.8, depth: 1, width: 1,
    }),
    color: LEAF.hatDark,
  })
  parts.push({
    geometry: leafGeometry(0.158, 0.07, 0.028),
    color: LEAF.hatLight,
    position: [0.002, 0.362, -0.02],
    rotation: [0.18, 0.25, -0.62],
  })
  parts.push({
    geometry: leafGeometry(0.118, 0.055, -0.018),
    color: '#64BE5C',
    position: [-0.016, 0.354, -0.016],
    rotation: [-0.12, -0.3, 0.78],
  })
  // Small leaf seam and tip stem.
  parts.push({
    geometry: sweepGeometry([[0.04, 0.425, -0.005], [0.067, 0.452, 0.004], [0.083, 0.47, 0.008]], 0.006, {
      steps: 6, radial: 6, endTaper: 0.25, depth: 0.8, width: 1,
    }),
    color: LEAF.hatDark,
  })
  return parts
}

function cloudHairParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: hairCapGeometry(
      [[0, 46], [25, 54], [55, 72], [85, 100], [110, 116], [140, 126], [165, 132], [180, 133]],
      [0, 0.03, -0.015],
      [0.255, 0.246, 0.242],
    ),
    color: CLOUD.hair,
  })
  // Sculpted short curls: fewer, larger lobes embedded deeply into the cap
  // and each other so the silhouette reads as one curly crop, not a ring of
  // separate beads around the face.
  const curls: Array<[Vec3, Vec3, string]> = [
    // Three fuller forehead curls under the beret, asymmetric and overlapping.
    [[-0.13, 0.158, 0.115], [0.075, 0.055, 0.062], CLOUD.hair],
    [[-0.02, 0.172, 0.155], [0.082, 0.058, 0.06], CLOUD.hair],
    [[0.09, 0.166, 0.14], [0.075, 0.056, 0.058], CLOUD.hair],
    // Larger side curls wrapping the temples and ears.
    [[-0.212, 0.085, 0.055], [0.066, 0.062, 0.06], CLOUD.hair],
    [[0.212, 0.085, 0.055], [0.066, 0.062, 0.06], CLOUD.hair],
    [[-0.248, -0.005, 0.02], [0.069, 0.066, 0.062], CLOUD.hair],
    [[0.248, -0.005, 0.02], [0.069, 0.066, 0.062], CLOUD.hair],
    [[-0.228, -0.092, -0.005], [0.066, 0.06, 0.058], CLOUD.hair],
    [[0.228, -0.092, -0.005], [0.066, 0.06, 0.058], CLOUD.hair],
    // Broad nape curls fused into the cap's lower edge.
    [[-0.145, -0.1, -0.12], [0.075, 0.06, 0.06], CLOUD.hair],
    [[0.145, -0.1, -0.12], [0.075, 0.06, 0.06], CLOUD.hair],
    [[0, -0.13, -0.175], [0.085, 0.058, 0.06], CLOUD.hairShade],
  ]
  for (const [position, radii, color] of curls) {
    parts.push({ geometry: ellipsoidGeometry(radii, 8, 6), color, position })
  }
  return parts
}

function cloudHatParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  // Slouchy cloud-beret crown, lifted clear of the brows.
  parts.push({
    geometry: loftGeometry([
      { y: 0.19, rx: 0.242, rz: 0.228, cz: -0.015, n: 2.1 },
      { y: 0.232, rx: 0.275, rz: 0.255, cx: -0.008, cz: -0.02, n: 2.05 },
      { y: 0.286, rx: 0.276, rz: 0.255, cx: 0.012, cz: -0.03, n: 2.05 },
      { y: 0.328, rx: 0.212, rz: 0.2, cx: 0.036, cz: -0.032, n: 2.05 },
      { y: 0.352, rx: 0.108, rz: 0.102, cx: 0.046, cz: -0.03 },
      { y: 0.36, rx: 0.03, rz: 0.03, cx: 0.046, cz: -0.03 },
    ], 28),
    color: CLOUD.hat,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.194, rx: 0.246, rz: 0.232, cz: -0.015, n: 2.1 },
      { y: 0.244, rx: 0.272, rz: 0.252, cx: -0.006, cz: -0.02, n: 2.05 },
    ], 28),
    color: CLOUD.hatDark,
  })
  parts.push({
    geometry: brimGeometry({
      innerRx: 0.186,
      innerRz: 0.18,
      outerRx: 0.284,
      outerRz: 0.325,
      thickness: 0.022,
      arc: Math.PI * 0.95,
      bevel: 0.01,
    }),
    color: CLOUD.hatDark,
    position: [0, 0.205, 0.012],
    rotation: [-0.055, 0, 0],
  })
  // Beret stalk.
  parts.push({
    geometry: ellipsoidGeometry([0.028, 0.022, 0.028], 10, 7),
    color: CLOUD.hatDark,
    position: [0.046, 0.366, -0.03],
  })
  // Puffy cream cloud badge appliquéd on the lower beret crown: flat fused
  // lobes that hug the curved front instead of separate eggs perched on top.
  const cloudLobes: Array<[Vec3, Vec3, string]> = [
    [[0.012, 0.268, 0.23], [0.082, 0.03, 0.014], '#CDE8F5'],
    [[-0.048, 0.28, 0.232], [0.05, 0.034, 0.016], CLOUD.cream],
    [[0.006, 0.29, 0.234], [0.056, 0.039, 0.017], CLOUD.cream],
    [[0.06, 0.279, 0.231], [0.046, 0.032, 0.015], CLOUD.cream],
    [[0.012, 0.264, 0.234], [0.073, 0.022, 0.015], CLOUD.cream],
  ]
  for (const [position, radii, color] of cloudLobes) {
    parts.push({ geometry: ellipsoidGeometry(radii, 12, 7), color, position })
  }
  return parts
}

function sunHairParts(): GeometryPart[] {
  // Full chin-length bob: one continuous bonnet shell wrapping sides and
  // back to a softly tucked jaw line, with only the side-swept fringe added.
  const parts: GeometryPart[] = [{
    geometry: hairCapGeometry(
      [[0, 42], [25, 52], [50, 78], [70, 110], [90, 134], [110, 142], [140, 146], [180, 147]],
      [0, 0.02, -0.012],
      [0.265, 0.265, 0.262],
      44,
      10,
      1.01,
    ),
    color: SUN.hair,
  }]
  // Soft side-swept fringe from a right-side part.
  parts.push(hairLock(
    [[0.175, 0.17, 0.05], [0.105, 0.155, 0.15], [0.015, 0.137, 0.196], [-0.08, 0.123, 0.2], [-0.155, 0.105, 0.158]],
    0.05,
    0.52,
    SUN.hair,
    1.22,
    0.48,
  ))
  parts.push(hairLock(
    [[0.18, 0.135, 0.045], [0.148, 0.112, 0.125], [0.085, 0.099, 0.18], [0.01, 0.09, 0.203], [-0.045, 0.086, 0.196]],
    0.035,
    0.54,
    SUN.hairShade,
    1.12,
    0.46,
  ))
  parts.push(hairLock(
    [[-0.155, 0.155, 0.06], [-0.182, 0.115, 0.125], [-0.176, 0.075, 0.158], [-0.145, 0.05, 0.16]],
    0.032,
    0.56,
    SUN.hair,
    1.08,
    0.48,
  ))
  // Short temple strands soften the transition from fringe into the bob.
  for (const side of [-1, 1] as const) {
    parts.push(hairLock(
      [[side * 0.185, 0.125, 0.03], [side * 0.228, 0.062, 0.062], [side * 0.241, -0.005, 0.06], [side * 0.231, -0.06, 0.045]],
      0.034,
      0.6,
      SUN.hair,
      1.12,
      0.55,
    ))
  }
  return parts
}

function sunHatParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: brimGeometry({
      innerRx: 0.19,
      innerRz: 0.185,
      outerRx: 0.365,
      outerRz: 0.34,
      thickness: 0.03,
      bevel: 0.014,
    }),
    color: SUN.hat,
    position: [0, 0.205, 0.0],
    rotation: [-0.03, 0, 0],
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.195, rx: 0.236, rz: 0.224, cz: -0.012, n: 2.1 },
      { y: 0.24, rx: 0.232, rz: 0.22, cz: -0.016, n: 2.1 },
      { y: 0.29, rx: 0.202, rz: 0.19, cz: -0.02, n: 2.05 },
      { y: 0.326, rx: 0.132, rz: 0.126, cz: -0.022, n: 2.05 },
      { y: 0.348, rx: 0.05, rz: 0.05, cz: -0.022 },
      { y: 0.354, rx: 0.016, rz: 0.016, cz: -0.022 },
    ], 28),
    color: SUN.hatLight,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.2, rx: 0.243, rz: 0.231, cz: -0.012, n: 2.1 },
      { y: 0.255, rx: 0.239, rz: 0.227, cz: -0.016, n: 2.1 },
    ], 28),
    color: SUN.accent,
  })
  // Round sun charm pinned to the band.
  parts.push({
    geometry: ellipsoidGeometry([0.04, 0.04, 0.016], 14, 9),
    color: SUN.cream,
    position: [0, 0.228, 0.225],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.022, 0.022, 0.01], 12, 8),
    color: SUN.hat,
    position: [0, 0.228, 0.238],
  })
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2
    parts.push({
      geometry: ellipsoidGeometry([0.008, 0.018, 0.006], 8, 5),
      color: SUN.accentDark,
      position: [Math.sin(angle) * 0.035, 0.228 + Math.cos(angle) * 0.035, 0.236],
      rotation: [0, 0, -angle],
    })
  }
  return parts
}

function headGeometry(preset: AvatarPreset): BufferGeometry {
  if (preset === 1) return bakeColoredGeometry([...faceParts(CLOUD), ...cloudHairParts(), ...cloudHatParts()])
  if (preset === 2) return bakeColoredGeometry([...faceParts(SUN, true), ...sunHairParts(), ...sunHatParts()])
  return bakeColoredGeometry([...faceParts(LEAF), ...leafHairParts(), ...leafHatParts()])
}

function legParts(side: -1 | 1, p: Palette = LEAF): { hip: BufferGeometry; knee: BufferGeometry } {
  void side
  const hipParts: GeometryPart[] = [
    {
      // Shorts leg volume: rounded, slightly loose, with a turned-in hem so
      // the opening hugs the leg instead of exposing a hollow end-cap ring.
      geometry: loftGeometry([
        { y: 0.075, rx: 0.08, rz: 0.086, n: 2.08 },
        { y: 0.0, rx: 0.094, rz: 0.1, n: 2.06 },
        { y: -0.1, rx: 0.098, rz: 0.102, n: 2.05 },
        { y: -0.185, rx: 0.092, rz: 0.095, n: 2.03 },
      ], 16),
      color: p.shorts,
    },
    {
      // Soft rolled cuff; the final ring curls inward around the thigh.
      geometry: loftGeometry([
        { y: -0.162, rx: 0.095, rz: 0.098, n: 2.04 },
        { y: -0.184, rx: 0.102, rz: 0.104, n: 2.04 },
        { y: -0.212, rx: 0.078, rz: 0.082, n: 2.02 },
      ], 16),
      color: p.shortsShade,
    },
  ]
  const kneeParts: GeometryPart[] = [
    {
      // Continuous knee and calf with a rounded top cap hidden inside the
      // shorts leg, so bending never opens a visible joint gap.
      geometry: loftGeometry([
        { y: 0.095, rx: 0.024, rz: 0.024 },
        { y: 0.075, rx: 0.048, rz: 0.047 },
        { y: 0.035, rx: 0.06, rz: 0.058 },
        { y: -0.02, rx: 0.062, rz: 0.06 },
        { y: -0.075, rx: 0.057, rz: 0.055 },
        { y: -0.125, rx: 0.052, rz: 0.052 },
        { y: -0.175, rx: 0.048, rz: 0.049 },
      ], 12),
      color: p.skin,
    },
    {
      // Crew sock with a clean rolled cuff band visible above the boot.
      geometry: loftGeometry([
        { y: -0.045, rx: 0.046, rz: 0.047 },
        { y: -0.085, rx: 0.061, rz: 0.061 },
        { y: -0.11, rx: 0.062, rz: 0.062 },
        { y: -0.145, rx: 0.057, rz: 0.058 },
        { y: -0.195, rx: 0.05, rz: 0.052 },
        { y: -0.22, rx: 0.046, rz: 0.048 },
      ], 16),
      color: p.sock,
    },
  ]
  // Rounded side-profile ankle boot (heel, instep, toe) and matching sole.
  const bootShape = shapeFromRoundedPolygon(
    [
      [-0.07, -0.145],
      [-0.102, -0.185],
      [-0.1, -0.236],
      [-0.073, -0.27],
      [0.115, -0.27],
      [0.155, -0.263],
      [0.176, -0.238],
      [0.166, -0.207],
      [0.13, -0.19],
      [0.08, -0.178],
      [0.048, -0.152],
      [0.008, -0.14],
    ],
    0.2,
  )
  const bootGeometry = extrudeShape(bootShape, 0.126, 0.016, 2)
  bootGeometry.rotateY(-Math.PI / 2)
  bootGeometry.computeBoundingBox()
  const bootBox0 = bootGeometry.boundingBox!
  bootGeometry.translate(-(bootBox0.min.x + bootBox0.max.x) / 2, 0, 0)
  // Narrow the shaft/ankle slightly relative to the wider toe and sole so
  // the boot reads as a shaped child's shoe from the front, not a tall block.
  const bootPosition = bootGeometry.getAttribute('position')
  for (let index = 0; index < bootPosition.count; index += 1) {
    const y = bootPosition.getY(index)
    const t = Math.max(0, Math.min(1, (-0.145 - y) / 0.125))
    bootPosition.setX(index, bootPosition.getX(index) * (0.8 + 0.2 * t))
  }
  bootPosition.needsUpdate = true
  bootGeometry.computeVertexNormals()
  bootGeometry.computeBoundingBox()
  const bootBox = bootGeometry.boundingBox!
  bootGeometry.translate(-(bootBox.min.x + bootBox.max.x) / 2, 0, 0)
  const soleShape = shapeFromRoundedPolygon(
    [
      [-0.084, -0.251],
      [-0.09, -0.268],
      [-0.064, -0.276],
      [0.134, -0.276],
      [0.162, -0.268],
      [0.172, -0.251],
      [0.156, -0.246],
      [0.112, -0.252],
      [-0.064, -0.252],
    ],
    0.08,
  )
  const soleGeometry = extrudeShape(soleShape, 0.142, 0.009, 2)
  soleGeometry.rotateY(-Math.PI / 2)
  soleGeometry.computeBoundingBox()
  const soleBox = soleGeometry.boundingBox!
  soleGeometry.translate(-(soleBox.min.x + soleBox.max.x) / 2, 0, 0)
  // Ankle collar wraps the sock into the boot so they read as one shoe. Its
  // top ring starts wider than the sock so the cuff boundary stays clean.
  kneeParts.push({
    geometry: loftGeometry([
      { y: -0.136, rx: 0.064, rz: 0.065 },
      { y: -0.158, rx: 0.072, rz: 0.07 },
      { y: -0.194, rx: 0.07, rz: 0.068 },
      { y: -0.222, rx: 0.063, rz: 0.062 },
    ], 16),
    color: p.bootShade,
  })
  kneeParts.push({ geometry: bootGeometry, color: p.boot })
  kneeParts.push({ geometry: soleGeometry, color: p.sole })
  // Rounded toe cap in a lighter tone gives the shoe a designed focal point.
  kneeParts.push({
    geometry: ellipsoidGeometry([0.055, 0.029, 0.046], 8, 5),
    color: p.bootLight,
    position: [0, -0.226, 0.15],
    rotation: [0.22, 0, 0],
  })
  const knee = bakeColoredGeometry(kneeParts)
  knee.computeBoundingBox()
  const bottom = knee.boundingBox?.min.y ?? -0.28
  knee.translate(0, -0.272 - bottom, 0)
  return { hip: bakeColoredGeometry(hipParts), knee }
}

function shapeFromRoundedPolygon(points: readonly [number, number][], tension: number): Shape {
  const shape = new Shape()
  const unique = points
  unique.forEach((point, index) => {
    const prev = unique[(index - 1 + unique.length) % unique.length]!
    const next = unique[(index + 1) % unique.length]!
    const inX = point[0] + (prev[0] - point[0]) * tension
    const inY = point[1] + (prev[1] - point[1]) * tension
    const outX = point[0] + (next[0] - point[0]) * tension
    const outY = point[1] + (next[1] - point[1]) * tension
    if (index === 0) shape.moveTo(inX, inY)
    else shape.lineTo(inX, inY)
    shape.quadraticCurveTo(point[0], point[1], outX, outY)
  })
  shape.closePath()
  return shape
}

function neckAndCollar(skin: string, collar: string): GeometryPart[] {
  return [
    {
      geometry: loftGeometry([
        { y: 1.0, rx: 0.074, rz: 0.07 },
        { y: 1.08, rx: 0.068, rz: 0.064 },
        { y: 1.135, rx: 0.07, rz: 0.066 },
      ], 12),
      color: skin,
    },
    {
      geometry: loftGeometry([
        { y: 1.025, rx: 0.092, rz: 0.085 },
        { y: 1.05, rx: 0.108, rz: 0.096 },
        { y: 1.074, rx: 0.098, rz: 0.089 },
      ], 16),
      color: collar,
    },
  ]
}

function hipsMass(color: string, rx = 0.204, rz = 0.162): GeometryPart {
  return {
    geometry: loftGeometry([
      { y: 0.42, rx: 0.164, rz: 0.136, n: 2.12 },
      { y: 0.475, rx: 0.192, rz: 0.154, n: 2.12 },
      { y: 0.55, rx, rz, n: 2.14 },
    ], 16),
    color,
  }
}

function leafTorsoGeometry(): BufferGeometry {
  const parts: GeometryPart[] = []
  // Rounded smock silhouette with sloped shoulders and a soft rolled hem.
  parts.push({
    geometry: loftGeometry([
      { y: 0.49, rx: 0.218, rz: 0.176, n: 2.12 },
      { y: 0.535, rx: 0.231, rz: 0.184, n: 2.1 },
      { y: 0.66, rx: 0.224, rz: 0.176, n: 2.07 },
      { y: 0.8, rx: 0.216, rz: 0.169, n: 2.05 },
      { y: 0.895, rx: 0.239, rz: 0.18, n: 2.07 },
      { y: 0.955, rx: 0.225, rz: 0.17, n: 2.06 },
      { y: 1.0, rx: 0.152, rz: 0.128, n: 2.02 },
      { y: 1.04, rx: 0.094, rz: 0.088 },
    ], 16),
    color: LEAF.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.477, rx: 0.214, rz: 0.172, n: 2.12 },
      { y: 0.5, rx: 0.222, rz: 0.179, n: 2.11 },
      { y: 0.53, rx: 0.228, rz: 0.182, n: 2.1 },
    ], 16),
    color: LEAF.shirtShade,
  })
  parts.push(...neckAndCollar(LEAF.skin, LEAF.trim))
  parts.push(hipsMass(LEAF.shorts, 0.204, 0.162))
  // Explorer smock: slim cream bib hugging the chest, straps, pocket/crayons.
  parts.push({
    geometry: roundedPanelGeometry(0.182, 0.2, 0.04, 0.018, 0.006),
    color: LEAF.cream,
    position: [0, 0.835, 0.176],
    rotation: [-0.02, 0, 0],
  })
  parts.push({
    geometry: leafGeometry(0.07, 0.024, 0.006),
    color: LEAF.shirt,
    position: [-0.012, 0.855, 0.191],
    rotation: [0, 0, 0.42],
  })
  parts.push({
    geometry: leafGeometry(0.048, 0.018, 0.004),
    color: LEAF.hatLight,
    position: [0.018, 0.851, 0.191],
    rotation: [0, 0, -0.52],
  })
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: sweepGeometry(
        [
          [side * 0.066, 0.93, 0.16],
          [side * 0.092, 0.995, 0.11],
          [side * 0.102, 1.02, 0.0],
          [side * 0.095, 0.98, -0.11],
          [side * 0.08, 0.86, -0.155],
        ],
        0.015,
        { steps: 18, radial: 8, up: [0, 0, 1], width: 1.15, depth: 0.5, endTaper: 0.55 },
      ),
      color: LEAF.cream,
    })
  }
  parts.push({
    geometry: roundedPanelGeometry(0.142, 0.098, 0.028, 0.016, 0.005),
    color: LEAF.pocket,
    position: [0, 0.71, 0.176],
    rotation: [0.03, 0, 0],
  })
  parts.push({
    geometry: sweepGeometry([[-0.063, 0.757, 0.186], [0, 0.763, 0.19], [0.063, 0.757, 0.186]], 0.007, {
      steps: 8, radial: 6, up: [0, 0, 1], width: 0.8, depth: 0.55, endTaper: 0.7,
    }),
    color: LEAF.trimShade,
  })
  const crayons: Array<{ x: number; color: string; lean: number }> = [
    { x: -0.042, color: '#F58220', lean: -0.2 },
    { x: 0.002, color: '#4CAF50', lean: 0.04 },
    { x: 0.046, color: '#4FB3E8', lean: 0.24 },
  ]
  for (const crayon of crayons) {
    parts.push({
      geometry: loftGeometry([
        { y: 0.0, rx: 0.011, rz: 0.011 },
        { y: 0.055, rx: 0.011, rz: 0.011 },
        { y: 0.07, rx: 0.008, rz: 0.008 },
        { y: 0.09, rx: 0.002, rz: 0.002 },
      ], 8),
      color: crayon.color,
      position: [crayon.x, 0.706, 0.19],
      rotation: [0.02, 0, crayon.lean],
    })
  }
  // Leaf emblem on the back, readable from the follow camera.
  parts.push({
    geometry: leafGeometry(0.2, 0.064, 0.026),
    color: LEAF.accent,
    position: [-0.03, 0.705, -0.176],
    rotation: [0.02, Math.PI, 0.38],
  })
  parts.push({
    geometry: leafGeometry(0.132, 0.048, 0.012),
    color: '#FFA14B',
    position: [0.042, 0.702, -0.177],
    rotation: [0.02, Math.PI, -0.52],
  })
  parts.push({
    geometry: sweepGeometry([[0.0, 0.705, -0.179], [0.0, 0.752, -0.183], [0.006, 0.778, -0.181]], 0.008, {
      steps: 8, radial: 6, up: [0, 0, 1], width: 1, depth: 0.85, endTaper: 0.6,
    }),
    color: LEAF.trim,
  })
  return bakeColoredGeometry(parts)
}

function cloudTorsoGeometry(): BufferGeometry {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: loftGeometry([
      { y: 0.51, rx: 0.214, rz: 0.174, n: 2.1 },
      { y: 0.55, rx: 0.229, rz: 0.183, n: 2.08 },
      { y: 0.665, rx: 0.222, rz: 0.177, n: 2.06 },
      { y: 0.8, rx: 0.218, rz: 0.172, n: 2.05 },
      { y: 0.895, rx: 0.24, rz: 0.181, n: 2.07 },
      { y: 0.955, rx: 0.226, rz: 0.17, n: 2.05 },
      { y: 1.0, rx: 0.152, rz: 0.128, n: 2.02 },
      { y: 1.04, rx: 0.094, rz: 0.088 },
    ], 16),
    color: CLOUD.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.498, rx: 0.21, rz: 0.17, n: 2.11 },
      { y: 0.52, rx: 0.218, rz: 0.177, n: 2.1 },
      { y: 0.55, rx: 0.224, rz: 0.181, n: 2.09 },
    ], 16),
    color: CLOUD.shirtShade,
  })
  parts.push(...neckAndCollar(CLOUD.skin, CLOUD.trim))
  // Sunny neckerchief: soft ring with a front knot and two fabric tails.
  parts.push({
    geometry: loftGeometry([
      { y: 1.03, rx: 0.116, rz: 0.105 },
      { y: 1.052, rx: 0.122, rz: 0.11 },
      { y: 1.074, rx: 0.108, rz: 0.098 },
    ], 16),
    color: CLOUD.accent,
  })
  parts.push({
    geometry: ellipsoidGeometry([0.034, 0.032, 0.028], 10, 7),
    color: CLOUD.accent,
    position: [0, 1.015, 0.132],
  })
  parts.push({
    geometry: sweepGeometry(
      [[-0.014, 1.0, 0.15], [-0.04, 0.96, 0.172], [-0.052, 0.91, 0.176]],
      0.021,
      { steps: 8, radial: 6, up: [0, 0, 1], width: 1.35, depth: 0.4, endTaper: 0.5 },
    ),
    color: CLOUD.accentDark,
  })
  parts.push({
    geometry: sweepGeometry(
      [[0.014, 1.0, 0.15], [0.038, 0.965, 0.17], [0.05, 0.92, 0.172]],
      0.021,
      { steps: 8, radial: 6, up: [0, 0, 1], width: 1.35, depth: 0.4, endTaper: 0.5 },
    ),
    color: CLOUD.accent,
  })
  parts.push(hipsMass(CLOUD.shorts, 0.204, 0.161))
  // Vest opening seam and rounded patch pockets.
  parts.push({
    geometry: sweepGeometry([[0, 0.97, 0.147], [0, 0.86, 0.176], [0, 0.72, 0.176], [0, 0.56, 0.169]], 0.006, {
      steps: 8, radial: 6, up: [0, 0, 1], width: 0.8, depth: 0.55, endTaper: 0.7,
    }),
    color: CLOUD.trim,
  })
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: roundedPanelGeometry(0.082, 0.086, 0.026, 0.016, 0.005),
      color: CLOUD.pocket,
      position: [side * 0.092, 0.705, 0.169],
      rotation: [0.02, side * 0.15, 0],
    })
    parts.push({
      geometry: sweepGeometry([[side * 0.054, 0.741, 0.18], [side * 0.092, 0.747, 0.173], [side * 0.13, 0.739, 0.161]], 0.006, {
        steps: 8, radial: 6, up: [0, 0, 1], width: 0.8, depth: 0.55, endTaper: 0.7,
      }),
      color: CLOUD.trimShade,
    })
  }
  // Cloud emblem on the back: overlapping cream puffs over a soft blue shadow.
  const cloudBack: Array<[Vec3, Vec3, string]> = [
    [[-0.045, 0.815, -0.171], [0.062, 0.045, 0.014], CLOUD.cream],
    [[0.024, 0.832, -0.175], [0.07, 0.052, 0.014], CLOUD.cream],
    [[0.08, 0.805, -0.169], [0.05, 0.038, 0.012], CLOUD.cream],
    [[0.016, 0.79, -0.174], [0.09, 0.026, 0.013], '#D6EBF6'],
  ]
  for (const [position, radii, color] of cloudBack) {
    parts.push({ geometry: ellipsoidGeometry(radii, 10, 7), color, position })
  }
  return bakeColoredGeometry(parts)
}

function sunTorsoGeometry(): BufferGeometry {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: loftGeometry([
      { y: 0.5, rx: 0.224, rz: 0.18, n: 2.1 },
      { y: 0.54, rx: 0.238, rz: 0.187, n: 2.08 },
      { y: 0.66, rx: 0.23, rz: 0.18, n: 2.06 },
      { y: 0.8, rx: 0.222, rz: 0.173, n: 2.05 },
      { y: 0.895, rx: 0.246, rz: 0.184, n: 2.07 },
      { y: 0.955, rx: 0.231, rz: 0.173, n: 2.05 },
      { y: 1.0, rx: 0.154, rz: 0.129, n: 2.02 },
      { y: 1.04, rx: 0.094, rz: 0.088 },
    ], 16),
    color: SUN.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.488, rx: 0.22, rz: 0.176, n: 2.11 },
      { y: 0.512, rx: 0.228, rz: 0.183, n: 2.1 },
      { y: 0.55, rx: 0.234, rz: 0.186, n: 2.09 },
    ], 16),
    color: SUN.trim,
  })
  parts.push(...neckAndCollar(SUN.skin, SUN.cream))
  parts.push(hipsMass(SUN.shorts, 0.204, 0.162))
  // Painter's smock: slim cream pocket with a tiny sun.
  parts.push({
    geometry: roundedPanelGeometry(0.142, 0.106, 0.03, 0.016, 0.006),
    color: SUN.cream,
    position: [0, 0.71, 0.176],
    rotation: [0.03, 0, 0],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.03, 0.03, 0.01], 10, 7),
    color: SUN.shirt,
    position: [0, 0.718, 0.188],
  })
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2
    parts.push({
      geometry: ellipsoidGeometry([0.0065, 0.015, 0.005], 6, 4),
      color: SUN.accent,
      position: [Math.sin(angle) * 0.046, 0.718 + Math.cos(angle) * 0.046, 0.186],
      rotation: [0, 0, -angle],
    })
  }
  // Diagonal satchel strap ending at a small front-left hip pouch.
  parts.push({
    geometry: sweepGeometry(
      [
        [0.135, 0.945, 0.132],
        [0.1, 0.885, 0.166],
        [0.03, 0.79, 0.181],
        [-0.05, 0.69, 0.182],
        [-0.096, 0.63, 0.168],
      ],
      0.019,
      { steps: 8, radial: 6, up: [0, 0, 1], width: 1.3, depth: 0.38, endTaper: 0.65 },
    ),
    color: SUN.accentDark,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.545, rx: 0.03, rz: 0.018, cx: -0.098, cz: 0.154 },
      { y: 0.565, rx: 0.056, rz: 0.03, cx: -0.1, cz: 0.158, n: 2.12 },
      { y: 0.63, rx: 0.06, rz: 0.032, cx: -0.102, cz: 0.16, n: 2.12 },
      { y: 0.675, rx: 0.05, rz: 0.028, cx: -0.1, cz: 0.158, n: 2.08 },
      { y: 0.698, rx: 0.022, rz: 0.018, cx: -0.098, cz: 0.154 },
    ], 12),
    color: SUN.accent,
  })
  parts.push({
    geometry: ellipsoidGeometry([0.052, 0.022, 0.022], 10, 7),
    color: SUN.trimShade,
    position: [-0.1, 0.661, 0.166],
    rotation: [0.1, -0.05, 0],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.012, 0.012, 0.01], 6, 4),
    color: SUN.cream,
    position: [-0.1, 0.648, 0.185],
  })
  // Sunburst emblem on the back.
  const center: Vec3 = [0, 0.815, -0.174]
  parts.push({
    geometry: ellipsoidGeometry([0.054, 0.054, 0.013], 10, 7),
    color: SUN.accent,
    position: center,
  })
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2
    parts.push({
      geometry: ellipsoidGeometry([0.015, 0.04, 0.008], 6, 4),
      color: index % 2 === 0 ? SUN.cream : SUN.accentDark,
      position: [Math.sin(angle) * 0.09, 0.815 + Math.cos(angle) * 0.09, -0.17],
      rotation: [0, 0, -angle],
    })
  }
  return bakeColoredGeometry(parts)
}

function torsoGeometry(preset: AvatarPreset): BufferGeometry {
  if (preset === 1) return cloudTorsoGeometry()
  if (preset === 2) return sunTorsoGeometry()
  return leafTorsoGeometry()
}

function armGeometry(side: -1 | 1, p: Palette = LEAF, sleeve: string = p.shirt, cuff: string = p.trim): { shoulder: BufferGeometry; elbow: BufferGeometry } {
  const shoulderParts: GeometryPart[] = [
    {
      // Continuous rounded sleeve whose top dome sits deep inside the torso's
      // shoulder slope; no separate pauldron-like cap or narrow necking ring.
      geometry: loftGeometry([
        { y: 0.06, rx: 0.024, rz: 0.03, n: 2.02 },
        { y: 0.015, rx: 0.07, rz: 0.072, n: 2.05 },
        { y: -0.045, rx: 0.086, rz: 0.083, n: 2.04 },
        { y: -0.105, rx: 0.081, rz: 0.079, n: 2.03 },
        { y: -0.165, rx: 0.075, rz: 0.074, n: 2.02 },
      ], 16),
      color: sleeve,
    },
    {
      // Rolled sleeve cuff; the innermost ring tucks toward the forearm so the
      // underside never presents a hollow end-cap disc.
      geometry: loftGeometry([
        { y: -0.15, rx: 0.076, rz: 0.075, n: 2.02 },
        { y: -0.185, rx: 0.081, rz: 0.078, n: 2.02 },
        { y: -0.216, rx: 0.062, rz: 0.062, n: 2.02 },
      ], 16),
      color: cuff,
    },
  ]
  const elbowParts: GeometryPart[] = [
    {
      // One continuous elbow-to-mitten limb: rounded cap hidden in the cuff,
      // tapered forearm, soft palm and fingertip round (no wrist seam).
      geometry: loftGeometry([
        { y: 0.085, rx: 0.03, rz: 0.03 },
        { y: 0.055, rx: 0.052, rz: 0.05 },
        { y: 0.01, rx: 0.057, rz: 0.055 },
        { y: -0.06, rx: 0.052, rz: 0.051 },
        { y: -0.112, rx: 0.047, rz: 0.046 },
        { y: -0.155, rx: 0.056, rz: 0.05, n: 2.04 },
        { y: -0.205, rx: 0.06, rz: 0.054, n: 2.04 },
        { y: -0.238, rx: 0.045, rz: 0.044 },
        { y: -0.256, rx: 0.014, rz: 0.016 },
      ], 16),
      color: p.skin,
    },
    {
      // Soft mitten thumb blended into the palm.
      geometry: sweepGeometry(
        [
          [-side * 0.04, -0.16, 0.01],
          [-side * 0.064, -0.185, 0.034],
          [-side * 0.058, -0.21, 0.05],
        ],
        0.02,
        { steps: 8, radial: 6, up: [0, 0, 1], width: 1, depth: 0.9, endTaper: 0.45 },
      ),
      color: p.skin,
    },
  ]
  return { shoulder: bakeColoredGeometry(shoulderParts), elbow: bakeColoredGeometry(elbowParts) }
}

function buildAvatar(preset: AvatarPreset): AvatarGeometrySet {
  const palette = preset === 1 ? CLOUD : preset === 2 ? SUN : LEAF
  const sleeve = preset === 1 ? CLOUD.trim : palette.shirt
  const cuff = preset === 1 ? CLOUD.shirtShade : preset === 2 ? palette.trim : palette.trim
  const leftArm = armGeometry(-1, palette, sleeve, cuff)
  const rightArm = armGeometry(1, palette, sleeve, cuff)
  const leftLeg = legParts(-1, palette)
  const rightLeg = legParts(1, palette)
  return {
    head: headGeometry(preset),
    torso: torsoGeometry(preset),
    armLeft: leftArm.shoulder,
    armRight: rightArm.shoulder,
    elbowLeft: leftArm.elbow,
    elbowRight: rightArm.elbow,
    legLeft: leftLeg.hip,
    legRight: rightLeg.hip,
    kneeLeft: leftLeg.knee,
    kneeRight: rightLeg.knee,
  }
}

const cache = new Map<AvatarPreset, AvatarGeometrySet>()

export function avatarGeometry(preset: AvatarPreset): AvatarGeometrySet {
  const existing = cache.get(preset)
  if (existing) return existing
  const built = buildAvatar(preset)
  cache.set(preset, built)
  return built
}

export { RIG as AVATAR_ANCHORS }
