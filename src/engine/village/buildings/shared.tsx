import type { ComponentType } from 'react'
import { BoxGeometry, ConeGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, SphereGeometry } from 'three'
import { artPalette, palette } from '../../../theme'
import { materials } from '../../art/materials'

/** The minimal per-instance props the merged building parts use. */
export interface PartProps {
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  color?: string
}

export type Part = ComponentType<PartProps>

const mergedMaterial = new MeshStandardMaterial({ ...materials.instanceTint })

/**
 * Shared unit meshes for drei's `Merged`. Every building becomes four instanced
 * draws (box, cylinder, cone, sphere) with per-instance colour, instead of
 * dozens of individual meshes.
 */
export const MERGED_MESHES = [
  new Mesh(new BoxGeometry(1, 1, 1), mergedMaterial),
  new Mesh(new CylinderGeometry(1, 1, 1, 10), mergedMaterial),
  new Mesh(new ConeGeometry(1, 1, 10), mergedMaterial),
  new Mesh(new SphereGeometry(1, 12, 8), mergedMaterial),
]

export function WindowZ({ Box, x, y, z, facing, width = 0.95, height = 0.95 }: {
  Box: Part
  x: number
  y: number
  z: number
  facing: 1 | -1
  width?: number
  height?: number
}) {
  return (
    <>
      <Box position={[x, y, z]} scale={[width + 0.16, height + 0.16, 0.16]} color={artPalette.timberDark} />
      <Box position={[x, y, z + facing * 0.055]} scale={[width, height, 0.08]} color={artPalette.glass} />
      <Box position={[x, y, z + facing * 0.105]} scale={[0.07, height, 0.06]} color={artPalette.cream} />
      <Box position={[x, y - height / 2 - 0.08, z + facing * 0.07]} scale={[width + 0.24, 0.1, 0.22]} color={artPalette.timber} />
    </>
  )
}

export function WindowX({ Box, x, y, z, facing, width = 0.95, height = 0.95 }: {
  Box: Part
  x: number
  y: number
  z: number
  facing: 1 | -1
  width?: number
  height?: number
}) {
  return (
    <>
      <Box position={[x, y, z]} scale={[0.16, height + 0.16, width + 0.16]} color={artPalette.timberDark} />
      <Box position={[x + facing * 0.055, y, z]} scale={[0.08, height, width]} color={artPalette.glass} />
      <Box position={[x + facing * 0.105, y, z]} scale={[0.06, height, 0.07]} color={artPalette.cream} />
      <Box position={[x + facing * 0.07, y - height / 2 - 0.08, z]} scale={[0.22, 0.1, width + 0.24]} color={artPalette.timber} />
    </>
  )
}

export function DoorZ({ Box, x, z, facing, width = 1.1, height = 1.95, accent = artPalette.timberDark }: {
  Box: Part
  x: number
  z: number
  facing: 1 | -1
  width?: number
  height?: number
  accent?: string
}) {
  return (
    <>
      <Box position={[x, height / 2, z]} scale={[width + 0.28, height + 0.16, 0.18]} color={accent} />
      <Box position={[x, height / 2, z + facing * 0.07]} scale={[width, height, 0.14]} color={artPalette.timber} />
      <Box position={[x + width * 0.28, height * 0.48, z + facing * 0.15]} scale={[0.08, 0.08, 0.06]} color={artPalette.sun} />
      <Box position={[x, 0.08, z + facing * 0.55]} scale={[width + 0.7, 0.16, 0.9]} color={artPalette.stoneLight} />
    </>
  )
}

export function DoorX({ Box, x, z, facing, width = 1.1, height = 1.95, accent = artPalette.timberDark }: {
  Box: Part
  x: number
  z: number
  facing: 1 | -1
  width?: number
  height?: number
  accent?: string
}) {
  return (
    <>
      <Box position={[x, height / 2, z]} scale={[0.18, height + 0.16, width + 0.28]} color={accent} />
      <Box position={[x + facing * 0.07, height / 2, z]} scale={[0.14, height, width]} color={artPalette.timber} />
      <Box position={[x + facing * 0.15, height * 0.48, z + width * 0.28]} scale={[0.06, 0.08, 0.08]} color={artPalette.sun} />
      <Box position={[x + facing * 0.55, 0.08, z]} scale={[0.9, 0.16, width + 0.7]} color={artPalette.stoneLight} />
    </>
  )
}

export function FlowerBox({ Box, Sphere, x, z, facing }: {
  Box: Part
  Sphere: Part
  x: number
  z: number
  facing: 1 | -1
}) {
  return (
    <>
      <Box position={[x, 1.12, z + facing * 0.08]} scale={[0.92, 0.24, 0.3]} color={artPalette.timber} />
      {[-0.28, 0, 0.28].map((offset, index) => (
        <Sphere
          key={offset}
          position={[x + offset, 1.3 + (index % 2) * 0.05, z + facing * 0.08]}
          scale={[0.11, 0.1, 0.11]}
          color={[artPalette.flowerPink, artPalette.flowerYellow, artPalette.flowerWhite][index]}
        />
      ))}
      <Sphere position={[x, 1.19, z + facing * 0.08]} scale={[0.38, 0.12, 0.14]} color={artPalette.leaf} />
    </>
  )
}

export function SignZ({ Box, x, y, z, facing, width = 1.5, accent = artPalette.leaf }: {
  Box: Part
  x: number
  y: number
  z: number
  facing: 1 | -1
  width?: number
  accent?: string
}) {
  return (
    <>
      <Box position={[x, y, z]} scale={[width, 0.52, 0.12]} color={artPalette.plasterCool} />
      <Box position={[x, y, z + facing * 0.07]} scale={[width - 0.16, 0.4, 0.06]} color={artPalette.cream} />
      <Box position={[x - width * 0.28, y, z + facing * 0.11]} scale={[0.24, 0.24, 0.04]} color={accent} />
      <Box position={[x + width * 0.28, y, z + facing * 0.11]} scale={[0.24, 0.24, 0.04]} color={palette.carrot} />
    </>
  )
}
