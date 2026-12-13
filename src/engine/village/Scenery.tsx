import { Instance, Instances } from '@react-three/drei'
import { useMemo } from 'react'
import { artPalette } from '../../theme'
import { materials } from '../art/materials'
import { mulberry32, WORLD_HALF } from '../worldLayout'

interface HillSpot {
  x: number
  z: number
  sx: number
  sy: number
  sz: number
  color: string
}

function hillSpots(): HillSpot[] {
  const rand = mulberry32(0x4a11)
  return Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2 + rand() * 0.28
    const radius = 56 + rand() * 10
    return {
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      sx: 6 + rand() * 4,
      sy: 2.6 + rand() * 3.2,
      sz: 6 + rand() * 4,
      // Alternate two misty greens so the ring does not read as one wall.
      color: index % 2 === 0 ? artPalette.distant : artPalette.distantFar,
    }
  })
}

/** Low-poly hills beyond the playable fence; no collision or navigation role. */
function DistantHills() {
  const hills = useMemo(hillSpots, [])
  return (
    <Instances limit={hills.length} range={hills.length} frustumCulled={false}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
      {hills.map((hill, index) => (
        <Instance
          key={index}
          position={[hill.x, -1.1 + hill.sy * 0.22, hill.z]}
          scale={[hill.sx, hill.sy, hill.sz]}
          color={hill.color}
        />
      ))}
    </Instances>
  )
}

/** A distant tree line just outside the fence, softened by the scene fog. */
function TreeLine() {
  const trees = useMemo(() => {
    const rand = mulberry32(0x7c2e)
    return Array.from({ length: 34 }, (_, index) => {
      const angle = (index / 34) * Math.PI * 2 + rand() * 0.1
      const radius = 40 + rand() * 5
      const height = 4 + rand() * 4
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        height,
        width: 1.2 + rand() * 1.4,
        color: index % 3 === 0 ? artPalette.distantFar : artPalette.distant,
      }
    })
  }, [])

  return (
    <Instances limit={trees.length} range={trees.length} frustumCulled={false}>
      <coneGeometry args={[1, 1, 7]} />
      <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
      {trees.map((tree, index) => (
        <Instance
          key={index}
          position={[tree.x, tree.height / 2 - 0.4, tree.z]}
          scale={[tree.width, tree.height, tree.width]}
          color={tree.color}
        />
      ))}
    </Instances>
  )
}

/**
 * Wooden boundary fence aligned to the player's body edge. The posts and rails
 * sit at ±30.6, so a clamped centre at ±30 with a 0.4 capsule no longer
 * overlaps the visible fence (VD-10).
 */
function BoundaryFence() {
  const railY = [0.32, 0.78]
  const posts = useMemo(() => {
    const out: [number, number][] = []
    const step = 7.5
    for (let offset = -WORLD_HALF; offset <= WORLD_HALF; offset += step) {
      out.push([offset, -WORLD_HALF - 0.6], [offset, WORLD_HALF + 0.6])
      if (offset > -WORLD_HALF && offset < WORLD_HALF) {
        out.push([-WORLD_HALF - 0.6, offset], [WORLD_HALF + 0.6, offset])
      }
    }
    return out
  }, [])

  return (
    <group>
      <Instances limit={4} range={4}>
        <boxGeometry args={[1, 0.16, 0.22]} />
        <meshStandardMaterial {...materials.timber} />
        {[
          [0, -WORLD_HALF - 0.6],
          [0, WORLD_HALF + 0.6],
          [-WORLD_HALF - 0.6, 0],
          [WORLD_HALF + 0.6, 0],
        ].map(([x, z], index) => (
          <Instance
            key={index}
            position={[x ?? 0, 0, z ?? 0]}
            rotation={[0, index < 2 ? 0 : Math.PI / 2, 0]}
            scale={[WORLD_HALF * 2 + 1.2, 1, 1]}
          />
        ))}
      </Instances>
      {/* two horizontal rails per side, offset vertically from the posts */}
      {railY.map((y) => (
        <Instances key={y} limit={4} range={4}>
          <boxGeometry args={[1, 0.12, 0.18]} />
          <meshStandardMaterial {...materials.timberLight} />
          {[
            [0, -WORLD_HALF - 0.6],
            [0, WORLD_HALF + 0.6],
            [-WORLD_HALF - 0.6, 0],
            [WORLD_HALF + 0.6, 0],
          ].map(([x, z], index) => (
            <Instance
              key={index}
              position={[x ?? 0, y, z ?? 0]}
              rotation={[0, index < 2 ? 0 : Math.PI / 2, 0]}
              scale={[WORLD_HALF * 2 + 1.2, 1, 1]}
            />
          ))}
        </Instances>
      ))}
      <Instances limit={posts.length} range={posts.length}>
        <boxGeometry args={[0.26, 1.15, 0.26]} />
        <meshStandardMaterial {...materials.timberDark} />
        {posts.map(([x, z], index) => (
          <Instance key={index} position={[x, 0.575, z]} />
        ))}
      </Instances>
      <Instances limit={posts.length} range={posts.length}>
        <boxGeometry args={[0.34, 0.1, 0.34]} />
        <meshStandardMaterial {...materials.cream} />
        {posts.map(([x, z], index) => (
          <Instance key={index} position={[x, 1.17, z]} />
        ))}
      </Instances>
    </group>
  )
}

/** Everything beyond the playable village: fence, tree line and hazy hills. */
export function Scenery() {
  return (
    <group>
      <BoundaryFence />
      <TreeLine />
      <DistantHills />
    </group>
  )
}
