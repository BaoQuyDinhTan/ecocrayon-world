import type { ComponentType } from 'react'
import { BoxGeometry, ConeGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, SphereGeometry } from 'three'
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
