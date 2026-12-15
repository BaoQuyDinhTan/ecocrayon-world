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
  sole: '#5E3B29',
  hat: '#56B05A',
  hatDark: '#358542',
  hatLight: '#84D174',
  accent: '#F58220',
  accentDark: '#D45E2A',
  cream: '#FFF5DF',
  pocket: '#F0D9B0',
}

/** Tapered lock lying along the scalp; always rooted well inside the hair cap. */
function hairLock(
  points: readonly Vec3[],
  radius: number,
  depth = 0.62,
  color: string = LEAF.hair,
): GeometryPart {
  return {
    geometry: sweepGeometry(points, radius, {
      steps: 18,
      radial: 10,
      up: [0, 0, 1],
      width: 1.05,
      depth,
      endTaper: 0.22,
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
  // Ears, tucked slightly behind the cheeks.
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: ellipsoidGeometry([0.04, 0.056, 0.03], 12, 8),
      color: p.skin,
      position: [side * 0.219, -0.015, -0.004],
      rotation: [0, 0, side * 0.14],
    })
    parts.push({
      geometry: ellipsoidGeometry([0.02, 0.03, 0.012], 10, 7),
      color: p.skinShade,
      position: [side * 0.232, -0.012, 0.012],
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
      geometry: ellipsoidGeometry([0.0095, 0.0115, 0.006], 8, 6),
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
          geometry: ellipsoidGeometry([0.005, 0.005, 0.004], 6, 5),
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
      const volume = 1.045 - 0.075 * Math.max(0, (r - 0.55) / 0.45) ** 2
      positions.push(
        center[0] + radii[0] * volume * Math.sin(phi) * Math.sin(azimuth),
        center[1] + radii[1] * volume * Math.cos(phi),
        center[2] + radii[2] * volume * Math.sin(phi) * Math.cos(azimuth),
      )
    }
  }
  for (let segment = 0; segment < radialCount; segment += 1) {
    const next = (segment + 1) % radialCount
    indices.push(0, 1 + segment, 1 + next)
  }
  for (let ring = 1; ring < ringCount; ring += 1) {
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
      [[0, 47], [30, 56], [60, 72], [90, 94], [125, 112], [155, 123], [180, 128]],
      [0, 0.035, -0.015],
      [0.246, 0.236, 0.232],
    ),
    color: LEAF.hair,
  })
  // Swept fringe: chunky tapered locks rooted under the cap, flowing from the
  // left part across the forehead to the right temple.
  parts.push(hairLock([[-0.19, 0.175, 0.085], [-0.12, 0.166, 0.164], [-0.03, 0.146, 0.196], [0.065, 0.13, 0.195], [0.132, 0.116, 0.158]], 0.044, 0.56))
  parts.push(hairLock([[-0.205, 0.148, 0.07], [-0.16, 0.132, 0.143], [-0.098, 0.114, 0.184], [-0.028, 0.104, 0.2]], 0.032, 0.58))
  parts.push(hairLock([[0.02, 0.178, 0.12], [0.086, 0.156, 0.174], [0.148, 0.132, 0.165], [0.19, 0.105, 0.118]], 0.036, 0.6))
  // Temple/sideburn locks flow into the cap in front of each ear.
  for (const side of [-1, 1] as const) {
    parts.push(hairLock(
      [[side * 0.2, 0.1, 0.075], [side * 0.226, 0.03, 0.07], [side * 0.222, -0.03, 0.062], [side * 0.205, -0.07, 0.05]],
      0.026,
      0.66,
    ))
    // Rounded nape locks break up the back hairline and join the cap.
    parts.push(hairLock(
      [[side * 0.05, -0.005, -0.205], [side * 0.09, -0.075, -0.205], [side * 0.085, -0.135, -0.18], [side * 0.06, -0.165, -0.15]],
      0.042,
      0.62,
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
      [[0, 52], [32, 64], [62, 82], [90, 103], [122, 114], [152, 124], [180, 128]],
      [0, 0.035, -0.012],
      [0.252, 0.24, 0.238],
    ),
    color: CLOUD.hair,
  })
  // Clustered short curls ring the hairline and nape. Each lobe overlaps the
  // cap and its neighbours deeply, so the silhouette is one curly hairstyle.
  const curls: Array<[Vec3, Vec3, string]> = [
    [[-0.128, 0.186, 0.132], [0.066, 0.052, 0.052], CLOUD.hair],
    [[-0.028, 0.2, 0.154], [0.072, 0.056, 0.056], CLOUD.hairShade],
    [[0.072, 0.194, 0.142], [0.066, 0.052, 0.052], CLOUD.hair],
    [[-0.232, 0.092, 0.042], [0.052, 0.056, 0.052], CLOUD.hair],
    [[0.232, 0.092, 0.042], [0.052, 0.056, 0.052], CLOUD.hair],
    [[-0.246, 0.014, 0.018], [0.052, 0.054, 0.05], CLOUD.hairShade],
    [[0.246, 0.014, 0.018], [0.052, 0.054, 0.05], CLOUD.hairShade],
    [[-0.22, -0.068, 0.0], [0.052, 0.05, 0.05], CLOUD.hair],
    [[0.22, -0.068, 0.0], [0.052, 0.05, 0.05], CLOUD.hair],
    [[-0.14, -0.078, -0.148], [0.07, 0.058, 0.062], CLOUD.hair],
    [[0.0, -0.102, -0.178], [0.078, 0.06, 0.064], CLOUD.hairShade],
    [[0.14, -0.078, -0.148], [0.07, 0.058, 0.062], CLOUD.hair],
    [[-0.19, -0.012, -0.09], [0.064, 0.06, 0.06], CLOUD.hairShade],
    [[0.19, -0.012, -0.09], [0.064, 0.06, 0.06], CLOUD.hairShade],
  ]
  for (const [position, radii, color] of curls) {
    parts.push({ geometry: ellipsoidGeometry(radii, 14, 10), color, position })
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
  // Puffy cream cloud badge appliquéd on the front slope.
  const cloudLobes: Array<[Vec3, Vec3, string]> = [
    [[-0.052, 0.31, 0.158], [0.06, 0.044, 0.034], CLOUD.cream],
    [[0.018, 0.326, 0.162], [0.072, 0.05, 0.036], CLOUD.cream],
    [[0.08, 0.309, 0.15], [0.052, 0.039, 0.031], CLOUD.cream],
    [[0.014, 0.292, 0.158], [0.088, 0.024, 0.026], '#D6EBF6'],
  ]
  for (const [position, radii, color] of cloudLobes) {
    parts.push({ geometry: ellipsoidGeometry(radii, 14, 9), color, position })
  }
  return parts
}

function sunHairParts(): GeometryPart[] {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: hairCapGeometry(
      [[0, 50], [32, 62], [62, 80], [90, 100], [122, 115], [152, 126], [180, 132]],
      [0, 0.035, -0.015],
      [0.25, 0.238, 0.236],
    ),
    color: SUN.hair,
  })
  // Swept fringe from a right-side part, plus a soft chin-length bob at the
  // sides and back so the silhouette differs clearly from the other two.
  parts.push(hairLock([[0.175, 0.178, 0.075], [0.105, 0.16, 0.157], [0.01, 0.14, 0.194], [-0.082, 0.124, 0.19], [-0.148, 0.108, 0.148]], 0.045, 0.58, SUN.hair))
  parts.push(hairLock([[0.185, 0.142, 0.08], [0.15, 0.113, 0.145], [0.082, 0.097, 0.185], [0.006, 0.09, 0.2]], 0.031, 0.58, SUN.hairShade))
  parts.push(hairLock([[-0.128, 0.176, 0.1], [-0.164, 0.136, 0.155], [-0.172, 0.098, 0.16], [-0.152, 0.075, 0.145]], 0.034, 0.62, SUN.hair))
  for (const side of [-1, 1] as const) {
    parts.push(hairLock(
      [[side * 0.185, 0.13, 0.07], [side * 0.224, 0.06, 0.062], [side * 0.226, -0.01, 0.052], [side * 0.206, -0.058, 0.045]],
      0.028,
      0.65,
      SUN.hairShade,
    ))
    parts.push(hairLock(
      [[side * 0.14, 0.03, -0.08], [side * 0.214, -0.03, -0.065], [side * 0.226, -0.115, -0.04], [side * 0.192, -0.185, -0.02], [side * 0.158, -0.215, 0.0]],
      0.057,
      0.68,
      SUN.hair,
    ))
    parts.push(hairLock(
      [[side * 0.07, 0.0, -0.19], [side * 0.09, -0.085, -0.19], [side * 0.085, -0.165, -0.155], [side * 0.06, -0.21, -0.11]],
      0.05,
      0.66,
      SUN.hairShade,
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
      geometry: loftGeometry([
        { y: 0.06, rx: 0.074, rz: 0.078 },
        { y: 0.0, rx: 0.088, rz: 0.09 },
        { y: -0.09, rx: 0.094, rz: 0.092, n: 2.15 },
        { y: -0.155, rx: 0.088, rz: 0.088 },
        { y: -0.182, rx: 0.072, rz: 0.072 },
      ], 18),
      color: p.shorts,
    },
    {
      geometry: loftGeometry([
        { y: -0.155, rx: 0.091, rz: 0.091 },
        { y: -0.185, rx: 0.075, rz: 0.075 },
      ], 18),
      color: p.shortsShade,
    },
  ]
  const kneeParts: GeometryPart[] = [
    {
      geometry: loftGeometry([
        { y: 0.055, rx: 0.062, rz: 0.062 },
        { y: -0.025, rx: 0.06, rz: 0.06 },
        { y: -0.095, rx: 0.055, rz: 0.055 },
        { y: -0.145, rx: 0.052, rz: 0.053 },
      ], 16),
      color: p.skin,
    },
    {
      geometry: loftGeometry([
        { y: -0.12, rx: 0.058, rz: 0.058 },
        { y: -0.145, rx: 0.062, rz: 0.062 },
        { y: -0.196, rx: 0.061, rz: 0.063 },
        { y: -0.215, rx: 0.055, rz: 0.058 },
      ], 16),
      color: p.sock,
    },
  ]
  // Sculpted side-profile boot (heel, instep, rounded toe) with a separate sole.
  const bootShape = shapeFromRoundedPolygon(
    [
      [-0.078, -0.185],
      [-0.098, -0.224],
      [-0.096, -0.258],
      [-0.066, -0.268],
      [0.114, -0.268],
      [0.158, -0.262],
      [0.174, -0.242],
      [0.166, -0.216],
      [0.134, -0.204],
      [0.076, -0.194],
      [0.03, -0.176],
    ],
    0.18,
  )
  const bootGeometry = extrudeShape(bootShape, 0.14, 0.024, 2)
  bootGeometry.translate(0, 0, -0.07)
  bootGeometry.rotateY(-Math.PI / 2)
  const soleShape = shapeFromRoundedPolygon(
    [
      [-0.09, -0.257],
      [-0.092, -0.274],
      [-0.064, -0.28],
      [0.136, -0.28],
      [0.166, -0.273],
      [0.174, -0.258],
      [0.16, -0.254],
      [0.114, -0.26],
      [-0.066, -0.26],
    ],
    0.04,
  )
  const soleGeometry = extrudeShape(soleShape, 0.152, 0.01, 2)
  soleGeometry.translate(0, 0, -0.076)
  soleGeometry.rotateY(-Math.PI / 2)
  kneeParts.push({ geometry: bootGeometry, color: p.boot })
  kneeParts.push({ geometry: soleGeometry, color: p.sole })
  // Toe cap highlight and ankle cuff make the shoe read as footwear.
  kneeParts.push({
    geometry: ellipsoidGeometry([0.062, 0.03, 0.05], 12, 8),
    color: '#B67B52',
    position: [0, -0.222, 0.127],
    rotation: [0.2, 0, 0],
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

function leafTorsoGeometry(): BufferGeometry {
  const parts: GeometryPart[] = []
  // Rounded smock silhouette from nestled collar to flared hem.
  parts.push({
    geometry: loftGeometry([
      { y: 0.5, rx: 0.212, rz: 0.168, n: 2.35 },
      { y: 0.535, rx: 0.232, rz: 0.182, n: 2.35 },
      { y: 0.62, rx: 0.223, rz: 0.176, n: 2.3 },
      { y: 0.74, rx: 0.205, rz: 0.164, n: 2.25 },
      { y: 0.85, rx: 0.224, rz: 0.175, n: 2.25 },
      { y: 0.945, rx: 0.21, rz: 0.16, n: 2.2 },
      { y: 1.0, rx: 0.145, rz: 0.126, n: 2.1 },
      { y: 1.035, rx: 0.092, rz: 0.086 },
    ], 28),
    color: LEAF.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.488, rx: 0.218, rz: 0.174, n: 2.35 },
      { y: 0.525, rx: 0.237, rz: 0.187, n: 2.35 },
      { y: 0.55, rx: 0.234, rz: 0.184, n: 2.35 },
    ], 28),
    color: LEAF.shirtShade,
  })
  // Neck and soft cream collar.
  parts.push({
    geometry: loftGeometry([
      { y: 1.0, rx: 0.074, rz: 0.07 },
      { y: 1.08, rx: 0.068, rz: 0.064 },
      { y: 1.135, rx: 0.07, rz: 0.066 },
    ], 16),
    color: LEAF.skin,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 1.025, rx: 0.092, rz: 0.085 },
      { y: 1.05, rx: 0.108, rz: 0.096 },
      { y: 1.074, rx: 0.098, rz: 0.089 },
    ], 22),
    color: LEAF.trim,
  })
  // Hip/shorts mass sits under the flared hem; leg tops stay inside it.
  parts.push({
    geometry: loftGeometry([
      { y: 0.43, rx: 0.166, rz: 0.136, n: 2.2 },
      { y: 0.48, rx: 0.195, rz: 0.155, n: 2.25 },
      { y: 0.545, rx: 0.206, rz: 0.162, n: 2.3 },
    ], 24),
    color: LEAF.shorts,
  })
  // Explorer smock: cream bib, shoulder straps, pocket and crayon stubs.
  parts.push({
    geometry: roundedPanelGeometry(0.185, 0.215, 0.045, 0.018, 0.008),
    color: LEAF.cream,
    position: [0, 0.848, 0.174],
    rotation: [-0.04, 0, 0],
  })
  // Small stitched leaf stamp makes the bib feel designed, not a blank card.
  parts.push({
    geometry: leafGeometry(0.07, 0.024, 0.006),
    color: LEAF.shirt,
    position: [-0.012, 0.862, 0.196],
    rotation: [0, 0, 0.42],
  })
  parts.push({
    geometry: leafGeometry(0.048, 0.018, 0.004),
    color: LEAF.hatLight,
    position: [0.018, 0.858, 0.196],
    rotation: [0, 0, -0.52],
  })
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: sweepGeometry(
        [
          [side * 0.068, 0.94, 0.158],
          [side * 0.096, 0.995, 0.095],
          [side * 0.105, 1.0, 0.0],
          [side * 0.092, 0.94, -0.13],
          [side * 0.075, 0.84, -0.158],
        ],
        0.018,
        { steps: 18, radial: 8, up: [0, 0, 1], width: 1.2, depth: 0.55, endTaper: 0.5 },
      ),
      color: LEAF.cream,
    })
  }
  parts.push({
    geometry: roundedPanelGeometry(0.152, 0.108, 0.032, 0.02, 0.008),
    color: LEAF.pocket,
    position: [0, 0.725, 0.178],
    rotation: [0.05, 0, 0],
  })
  // Top-stitched pocket lip.
  parts.push({
    geometry: sweepGeometry([[-0.068, 0.774, 0.192], [0, 0.781, 0.196], [0.068, 0.774, 0.192]], 0.0075, {
      steps: 10, radial: 7, up: [0, 0, 1], width: 0.8, depth: 0.6, endTaper: 0.7,
    }),
    color: LEAF.trimShade,
  })
  // Three chunky crayons peeking out of the pocket, each with a tapered tip.
  const crayons: Array<{ x: number; color: string; lean: number; top: number }> = [
    { x: -0.048, color: '#F58220', lean: -0.2, top: 0.86 },
    { x: 0.002, color: '#4CAF50', lean: 0.04, top: 0.875 },
    { x: 0.05, color: '#4FB3E8', lean: 0.24, top: 0.85 },
  ]
  for (const crayon of crayons) {
    const body = loftGeometry([
      { y: 0.0, rx: 0.012, rz: 0.012 },
      { y: 0.055, rx: 0.012, rz: 0.012 },
      { y: 0.07, rx: 0.009, rz: 0.009 },
      { y: 0.092, rx: 0.002, rz: 0.002 },
    ], 10)
    parts.push({
      geometry: body,
      color: crayon.color,
      position: [crayon.x, 0.72, 0.19],
      rotation: [0.02, 0, crayon.lean],
    })
    void crayon.top
  }
  // Clean leaf emblem on the back, readable from the follow camera.
  parts.push({
    geometry: leafGeometry(0.2, 0.064, 0.026),
    color: LEAF.accent,
    position: [-0.03, 0.705, -0.174],
    rotation: [0.02, Math.PI, 0.38],
  })
  parts.push({
    geometry: leafGeometry(0.132, 0.048, 0.012),
    color: '#FFA14B',
    position: [0.042, 0.702, -0.175],
    rotation: [0.02, Math.PI, -0.52],
  })
  parts.push({
    geometry: sweepGeometry([[0.0, 0.705, -0.178], [0.0, 0.752, -0.182], [0.006, 0.778, -0.18]], 0.008, {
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
      { y: 0.52, rx: 0.208, rz: 0.166, n: 2.3 },
      { y: 0.555, rx: 0.228, rz: 0.181, n: 2.3 },
      { y: 0.635, rx: 0.22, rz: 0.175, n: 2.25 },
      { y: 0.75, rx: 0.208, rz: 0.165, n: 2.2 },
      { y: 0.855, rx: 0.226, rz: 0.175, n: 2.2 },
      { y: 0.945, rx: 0.21, rz: 0.16, n: 2.15 },
      { y: 1.0, rx: 0.145, rz: 0.126, n: 2.1 },
      { y: 1.035, rx: 0.092, rz: 0.086 },
    ], 28),
    color: CLOUD.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.508, rx: 0.214, rz: 0.172, n: 2.3 },
      { y: 0.545, rx: 0.233, rz: 0.186, n: 2.3 },
      { y: 0.572, rx: 0.229, rz: 0.182, n: 2.3 },
    ], 28),
    color: CLOUD.shirtShade,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 1.0, rx: 0.074, rz: 0.07 },
      { y: 1.08, rx: 0.068, rz: 0.064 },
      { y: 1.135, rx: 0.07, rz: 0.066 },
    ], 16),
    color: CLOUD.skin,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 1.025, rx: 0.092, rz: 0.085 },
      { y: 1.05, rx: 0.108, rz: 0.096 },
      { y: 1.074, rx: 0.098, rz: 0.089 },
    ], 22),
    color: CLOUD.trim,
  })
  // Sunny neckerchief: soft ring with a front knot and two tails.
  parts.push({
    geometry: loftGeometry([
      { y: 1.03, rx: 0.116, rz: 0.105 },
      { y: 1.052, rx: 0.122, rz: 0.11 },
      { y: 1.074, rx: 0.108, rz: 0.098 },
    ], 22),
    color: CLOUD.accent,
  })
  parts.push({
    geometry: ellipsoidGeometry([0.036, 0.034, 0.03], 12, 8),
    color: CLOUD.accent,
    position: [0, 1.015, 0.126],
  })
  parts.push({
    geometry: leafGeometry(0.09, 0.028, -0.012),
    color: CLOUD.accentDark,
    position: [-0.02, 0.93, 0.154],
    rotation: [0.12, 0, 0.38],
  })
  parts.push({
    geometry: leafGeometry(0.078, 0.026, 0.01),
    color: CLOUD.accentDark,
    position: [0.022, 0.932, 0.154],
    rotation: [0.12, 0, -0.4],
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.43, rx: 0.166, rz: 0.136, n: 2.2 },
      { y: 0.48, rx: 0.195, rz: 0.155, n: 2.25 },
      { y: 0.56, rx: 0.203, rz: 0.16, n: 2.3 },
    ], 24),
    color: CLOUD.shorts,
  })
  // Vest opening seam and rounded patch pockets.
  parts.push({
    geometry: sweepGeometry([[0, 0.97, 0.143], [0, 0.86, 0.18], [0, 0.7, 0.18], [0, 0.565, 0.175]], 0.007, {
      steps: 16, radial: 7, up: [0, 0, 1], width: 0.8, depth: 0.55, endTaper: 0.7,
    }),
    color: CLOUD.trim,
  })
  for (const side of [-1, 1] as const) {
    parts.push({
      geometry: roundedPanelGeometry(0.09, 0.095, 0.03, 0.018, 0.008),
      color: CLOUD.pocket,
      position: [side * 0.095, 0.71, 0.164],
      rotation: [0.04, side * 0.18, 0],
    })
    parts.push({
      geometry: sweepGeometry([[side * 0.056, 0.748, 0.18], [side * 0.095, 0.754, 0.173], [side * 0.134, 0.746, 0.16]], 0.0065, {
        steps: 8, radial: 6, up: [0, 0, 1], width: 0.8, depth: 0.55, endTaper: 0.7,
      }),
      color: CLOUD.trimShade,
    })
  }
  // Cloud emblem on the back: overlapping cream puffs over a soft blue shadow.
  const cloudBack: Array<[Vec3, Vec3, string]> = [
    [[-0.045, 0.815, -0.176], [0.062, 0.045, 0.016], CLOUD.cream],
    [[0.024, 0.832, -0.181], [0.07, 0.052, 0.016], CLOUD.cream],
    [[0.08, 0.805, -0.175], [0.05, 0.038, 0.014], CLOUD.cream],
    [[0.016, 0.79, -0.18], [0.09, 0.026, 0.014], '#D6EBF6'],
  ]
  for (const [position, radii, color] of cloudBack) {
    parts.push({ geometry: ellipsoidGeometry(radii, 14, 9), color, position })
  }
  return bakeColoredGeometry(parts)
}

function sunTorsoGeometry(): BufferGeometry {
  const parts: GeometryPart[] = []
  parts.push({
    geometry: loftGeometry([
      { y: 0.5, rx: 0.222, rz: 0.174, n: 2.35 },
      { y: 0.535, rx: 0.246, rz: 0.188, n: 2.35 },
      { y: 0.62, rx: 0.236, rz: 0.181, n: 2.3 },
      { y: 0.75, rx: 0.212, rz: 0.168, n: 2.25 },
      { y: 0.86, rx: 0.23, rz: 0.178, n: 2.25 },
      { y: 0.945, rx: 0.212, rz: 0.16, n: 2.2 },
      { y: 1.0, rx: 0.145, rz: 0.126, n: 2.1 },
      { y: 1.035, rx: 0.092, rz: 0.086 },
    ], 28),
    color: SUN.shirt,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.488, rx: 0.228, rz: 0.18, n: 2.35 },
      { y: 0.528, rx: 0.25, rz: 0.193, n: 2.35 },
      { y: 0.556, rx: 0.245, rz: 0.188, n: 2.35 },
    ], 28),
    color: SUN.trim,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 1.0, rx: 0.074, rz: 0.07 },
      { y: 1.08, rx: 0.068, rz: 0.064 },
      { y: 1.135, rx: 0.07, rz: 0.066 },
    ], 16),
    color: SUN.skin,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 1.025, rx: 0.092, rz: 0.085 },
      { y: 1.05, rx: 0.108, rz: 0.096 },
      { y: 1.074, rx: 0.098, rz: 0.089 },
    ], 22),
    color: SUN.cream,
  })
  parts.push({
    geometry: loftGeometry([
      { y: 0.43, rx: 0.166, rz: 0.136, n: 2.2 },
      { y: 0.48, rx: 0.195, rz: 0.155, n: 2.25 },
      { y: 0.55, rx: 0.204, rz: 0.161, n: 2.3 },
    ], 24),
    color: SUN.shorts,
  })
  // Painter's smock: cream pocket with a tiny sun, diagonal satchel strap and
  // a side pouch so the front is recognizably different from the other outfits.
  parts.push({
    geometry: roundedPanelGeometry(0.15, 0.115, 0.032, 0.018, 0.008),
    color: SUN.cream,
    position: [0, 0.72, 0.172],
    rotation: [0.04, 0, 0],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.033, 0.033, 0.012], 12, 8),
    color: SUN.shirt,
    position: [0, 0.73, 0.184],
  })
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2
    parts.push({
      geometry: ellipsoidGeometry([0.007, 0.016, 0.006], 7, 5),
      color: SUN.accent,
      position: [Math.sin(angle) * 0.05, 0.73 + Math.cos(angle) * 0.05, 0.182],
      rotation: [0, 0, -angle],
    })
  }
  parts.push({
    geometry: sweepGeometry(
      [
        [0.135, 0.945, 0.115],
        [0.1, 0.89, 0.158],
        [0.04, 0.8, 0.175],
        [-0.055, 0.68, 0.178],
        [-0.115, 0.59, 0.145],
      ],
      0.022,
      { steps: 22, radial: 8, up: [0, 0, 1], width: 1.25, depth: 0.45, endTaper: 0.6 },
    ),
    color: SUN.accentDark,
  })
  // Soft rounded hip satchel tucked against the smock, not a protruding slab.
  parts.push({
    geometry: loftGeometry([
      { y: 0.525, rx: 0.036, rz: 0.055, cz: 0.055 },
      { y: 0.555, rx: 0.064, rz: 0.092, cz: 0.055, n: 2.15 },
      { y: 0.635, rx: 0.072, rz: 0.1, cz: 0.055, n: 2.15 },
      { y: 0.685, rx: 0.058, rz: 0.084, cz: 0.055, n: 2.1 },
      { y: 0.712, rx: 0.026, rz: 0.042, cz: 0.055 },
    ], 20),
    color: SUN.accent,
    position: [-0.2, 0, 0],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.02, 0.05, 0.082], 14, 9),
    color: SUN.trimShade,
    position: [-0.267, 0.66, 0.055],
    rotation: [0, 0, 0.12],
  })
  parts.push({
    geometry: ellipsoidGeometry([0.014, 0.014, 0.014], 9, 6),
    color: SUN.cream,
    position: [-0.29, 0.635, 0.055],
  })
  // Sunburst emblem on the back.
  const center: Vec3 = [0, 0.815, -0.178]
  parts.push({
    geometry: ellipsoidGeometry([0.054, 0.054, 0.014], 14, 9),
    color: SUN.accent,
    position: center,
  })
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2
    parts.push({
      geometry: ellipsoidGeometry([0.015, 0.04, 0.009], 8, 6),
      color: index % 2 === 0 ? SUN.cream : SUN.accentDark,
      position: [Math.sin(angle) * 0.09, 0.815 + Math.cos(angle) * 0.09, -0.174],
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
      geometry: loftGeometry([
        { y: 0.05, rx: 0.056, rz: 0.056, n: 2.1 },
        { y: 0.012, rx: 0.083, rz: 0.08, n: 2.1 },
        { y: -0.065, rx: 0.086, rz: 0.082, n: 2.1 },
        { y: -0.135, rx: 0.076, rz: 0.075, n: 2.1 },
        { y: -0.175, rx: 0.066, rz: 0.066 },
      ], 18),
      color: sleeve,
    },
    {
      geometry: loftGeometry([
        { y: -0.158, rx: 0.07, rz: 0.07 },
        { y: -0.19, rx: 0.072, rz: 0.072 },
        { y: -0.205, rx: 0.066, rz: 0.066 },
      ], 18),
      color: cuff,
    },
  ]
  const elbowParts: GeometryPart[] = [
    {
      geometry: loftGeometry([
        { y: 0.06, rx: 0.054, rz: 0.052 },
        { y: 0.0, rx: 0.058, rz: 0.056 },
        { y: -0.075, rx: 0.052, rz: 0.051 },
        { y: -0.135, rx: 0.048, rz: 0.048 },
      ], 16),
      color: p.skin,
    },
    // Rounded mitten hand with a clear thumb rather than a sphere.
    {
      geometry: loftGeometry([
        { y: -0.118, rx: 0.046, rz: 0.045 },
        { y: -0.15, rx: 0.059, rz: 0.052, n: 2.05 },
        { y: -0.198, rx: 0.061, rz: 0.055, n: 2.05 },
        { y: -0.23, rx: 0.045, rz: 0.046 },
        { y: -0.248, rx: 0.018, rz: 0.022 },
      ], 16),
      color: p.skin,
    },
    {
      geometry: sweepGeometry(
        [
          [-side * 0.038, -0.17, 0.012],
          [-side * 0.064, -0.19, 0.036],
          [-side * 0.06, -0.215, 0.052],
        ],
        0.021,
        { steps: 8, radial: 8, up: [0, 0, 1], width: 1, depth: 0.9, endTaper: 0.35 },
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
