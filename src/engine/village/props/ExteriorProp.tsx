import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import {
  DOOR_STEP_STACK_LIST,
  WORLD_PROPS,
  doorStepRenderBoxes,
  type WorldPropDescriptor,
} from '../../props/descriptors'
import { MERGED_MESHES, type Part } from '../buildings/shared'

/**
 * Shared renderer for descriptor-driven props (Stage 11 spec §2.3): the visible
 * geometry and the world-model solid come from the same record, so a crate,
 * bench, planter or post cannot drift away from its collision footprint.
 */

export type PropPartGeometry = 'box' | 'cylinder' | 'cone' | 'sphere'

export interface PropPart {
  geometry: PropPartGeometry
  position: [number, number, number]
  /** Full extents; geometry primitives are unit-sized and scaled. */
  scale: [number, number, number]
  color: string
  rotation?: [number, number, number]
}

function halfExtents(prop: WorldPropDescriptor): { hw: number; hd: number } {
  return prop.shape.kind === 'box'
    ? { hw: prop.shape.hw, hd: prop.shape.hd }
    : { hw: prop.shape.r, hd: prop.shape.r }
}

function boxPart(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  color: string,
): PropPart {
  return { geometry: 'box', position: [x, y, z], scale: [sx, sy, sz], color }
}

function cylinderPart(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  color: string,
): PropPart {
  return { geometry: 'cylinder', position: [x, y, z], scale: [sx, sy, sz], color }
}

function spherePart(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  color: string,
): PropPart {
  return { geometry: 'sphere', position: [x, y, z], scale: [sx, sy, sz], color }
}

function conePart(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  color: string,
): PropPart {
  return { geometry: 'cone', position: [x, y, z], scale: [sx, sy, sz], color }
}

/** Pure render description for one prop; tested against its solid footprint. */
export function propRenderParts(prop: WorldPropDescriptor): readonly PropPart[] {
  if (prop.render.kind !== 'descriptor') return []
  const { hw, hd } = halfExtents(prop)
  const { x, z } = prop.shape
  const height = prop.top - prop.bottom
  const color = prop.color ?? artPalette.timber
  const accent = prop.accent ?? artPalette.timberDark
  const bottom = prop.bottom

  switch (prop.render.visual) {
    case 'crate':
      return [
        boxPart(x, bottom + (height - 0.12) / 2, z, hw * 2 - 0.06, Math.max(0.08, height - 0.12), hd * 2 - 0.06, color),
        boxPart(x, prop.top - 0.06, z, hw * 2, 0.12, hd * 2, accent),
      ]
    case 'barrel':
      return [
        cylinderPart(x, bottom + (height - 0.08) / 2, z, hw, Math.max(0.08, height - 0.08), hd, color),
        cylinderPart(x, bottom + 0.32, z, hw, 0.06, hd, accent),
        cylinderPart(x, prop.top - 0.04, z, hw, 0.08, hd, accent),
      ]
    case 'bench':
      return [
        boxPart(x, prop.top - 0.06, z, hw * 2, 0.12, hd * 2, color),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
          boxPart(
            x + sx * (hw - 0.12),
            bottom + (prop.top - 0.12) / 2,
            z + sz * (hd - 0.12),
            0.1,
            prop.top - 0.12,
            0.1,
            accent,
          )
        ))),
      ]
    case 'paintbench':
      return [
        boxPart(x, bottom + 0.46, z, hw * 2, 0.14, hd * 2, color),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
          boxPart(x + sx * (hw - 0.12), bottom + 0.2, z + sz * (hd - 0.1), 0.1, 0.4, 0.1, accent)
        ))),
        ...[-0.35, 0, 0.35].map((offset, index) => (
          cylinderPart(
            x + offset,
            bottom + 0.66,
            z,
            0.11,
            0.24,
            0.11,
            [artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index] ?? artPalette.waxBlue,
          )
        )),
        cylinderPart(x + 0.25, bottom + 0.62, z, 0.17, 0.55, 0.17, artPalette.timber),
        ...[-0.1, 0, 0.1].map((offset, index) => (
          cylinderPart(
            x + 0.25 + offset,
            bottom + 0.94,
            z + (index % 2) * 0.08,
            0.025,
            0.5,
            0.025,
            [artPalette.leaf, artPalette.carrot, artPalette.sky][index] ?? artPalette.leaf,
          )
        )),
      ]
    case 'planter':
      return [
        cylinderPart(x, bottom + 0.25, z, hw * 0.75, 0.5, hd * 0.75, color),
        spherePart(x, bottom + 0.78, z, hw * 0.85, 0.3, hd * 0.85, artPalette.leaf),
        conePart(x, prop.top - 0.28, z, hw * 0.45, 0.4, hd * 0.45, accent),
      ]
    case 'pottedplant':
      return [
        cylinderPart(x, bottom + 0.2, z, hw * 0.7, 0.4, hd * 0.7, accent),
        conePart(x, prop.top - 0.42, z, hw * 0.75, 0.84, hd * 0.75, color),
        spherePart(x, prop.top - 0.2, z, hw * 0.45, 0.14, hd * 0.45, artPalette.leafLight),
      ]
    case 'column':
      return [
        boxPart(x, bottom + 0.1, z, hw * 2, 0.2, hd * 2, accent),
        cylinderPart(x, bottom + prop.top / 2, z, hw * 0.75, prop.top - 0.24, hd * 0.75, color),
        boxPart(x, prop.top - 0.08, z, hw * 2, 0.16, hd * 2, artPalette.leaf),
      ]
    case 'seedbench':
      return [
        boxPart(x, bottom + 0.25, z, hw * 2 - 0.1, 0.5, hd * 2 - 0.1, color),
        ...[-0.4, 0, 0.4].map((offset, index) => (
          boxPart(
            x + offset,
            bottom + 0.6,
            z,
            0.28,
            0.36,
            0.06,
            [artPalette.flowerYellow, artPalette.leaf, artPalette.carrot][index] ?? artPalette.carrot,
          )
        )),
      ]
    case 'gardensign':
      return [
        boxPart(x, bottom + 0.7, z, 0.12, 1.4, 0.12, color),
        boxPart(x, bottom + 1.6, z, 0.12, 0.62, hd * 2 - 0.05, accent),
        boxPart(x, bottom + 1.6, z + hd * 0.2, 0.14, 0.2, 0.2, artPalette.leaf),
      ]
    case 'trellispost':
      return [
        boxPart(x, bottom + height / 2, z, 0.1, height, 0.1, color),
      ]
    case 'door':
      return [
        boxPart(x, bottom + height / 2, z, hw * 2 - 0.06, height, 0.1, color),
        boxPart(x + hw * 0.55, bottom + 0.78, z, 0.12, 0.18, 0.08, accent),
      ]
  }
}

/**
 * World-space half extents of one render part. The merged/primitive geometries
 * are unit meshes: boxes scale as full sizes, cylinders/cones scale x/z as a
 * radius and y as a height, and spheres scale as radii on every axis.
 */
export function partExtents(part: PropPart): { hw: number; hh: number; hd: number } {
  const [sx, sy, sz] = part.scale
  if (part.geometry === 'box') return { hw: sx / 2, hh: sy / 2, hd: sz / 2 }
  if (part.geometry === 'sphere') return { hw: sx, hh: sy, hd: sz }
  return { hw: sx, hh: sy / 2, hd: sz / 2 }
}

export interface MergedPartSet {
  Box: Part
  Cylinder: Part
  Cone: Part
  Sphere: Part
}

function PropMesh({ part }: { part: PropPart }) {
  return (
    <mesh position={part.position} rotation={part.rotation} scale={part.scale} castShadow receiveShadow>
      {part.geometry === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {part.geometry === 'cylinder' && <cylinderGeometry args={[1, 1, 1, 10]} />}
      {part.geometry === 'cone' && <coneGeometry args={[1, 1, 8]} />}
      {part.geometry === 'sphere' && <sphereGeometry args={[1, 10, 7]} />}
      <meshStandardMaterial color={part.color} roughness={0.9} metalness={0} />
    </mesh>
  )
}

function MergedPart({ part, parts }: { part: PropPart; parts: MergedPartSet }) {
  const common = {
    position: part.position,
    rotation: part.rotation,
    scale: part.scale,
    color: part.color,
  }
  if (part.geometry === 'box') return <parts.Box {...common} />
  if (part.geometry === 'cylinder') return <parts.Cylinder {...common} />
  if (part.geometry === 'cone') return <parts.Cone {...common} />
  return <parts.Sphere {...common} />
}

/**
 * One descriptor prop. With a `MergedPartSet` it renders into the parent
 * `Merged` batch; without one it falls back to individual meshes for tests and
 * standalone use. Both paths use the same pure part list.
 */
export function ExteriorProp({ prop, parts }: {
  prop: WorldPropDescriptor
  parts?: MergedPartSet
}) {
  const renderParts = propRenderParts(prop)
  if (parts) {
    return (
      <>
        {renderParts.map((part, index) => (
          <MergedPart key={index} part={part} parts={parts} />
        ))}
      </>
    )
  }
  return (
    <group>
      {renderParts.map((part, index) => (
        <PropMesh key={index} part={part} />
      ))}
    </group>
  )
}

/** All descriptor-rendered props for one scene in four instanced draws. */
export function ExteriorProps({ scene }: { scene: 'village' | 'factory' }) {
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          {/* The descriptor list is module data, so a stable key is the prop id. */}
          {WORLD_PROPS.filter((prop) => prop.scene === scene && prop.render.kind === 'descriptor').map((prop) => (
            <ExteriorProp key={prop.id} prop={prop} parts={{ Box, Cylinder, Cone, Sphere }} />
          ))}
        </>
      )}
    </Merged>
  )
}

/** Visible step stacks, derived from the same risers the model walks. */
export function DoorSteps() {
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box) => (
        <>
          {DOOR_STEP_STACK_LIST.flatMap((stack) => (
            doorStepRenderBoxes(stack).map((box, index) => (
              <Box
                key={`${stack.id}.${index}`}
                position={box.position}
                scale={box.size}
                color={index === 0 ? artPalette.stone : artPalette.stoneLight}
              />
            ))
          ))}
        </>
      )}
    </Merged>
  )
}
