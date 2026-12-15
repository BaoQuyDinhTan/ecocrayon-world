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
  const tones = ['#72B495', '#84C1A6', '#8EC4CF', '#A4D2C3'] as const
  return Array.from({ length: 14 }, (_, index) => {
    const angle = (index / 14) * Math.PI * 2 + rand() * 0.22
    const radius = 55 + rand() * 18
    return {
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      sx: 6.5 + rand() * 4.5,
      sy: 2.8 + rand() * 3.6,
      sz: 6.5 + rand() * 4.5,
      color: tones[index % tones.length] ?? artPalette.distant,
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

interface LineTree {
  x: number
  z: number
  height: number
  width: number
  color: string
}

/**
 * A square ring outside the ±30.6 fence, not a radial ring on a square world:
 * every instance keeps |x| or |z| ≥ 42, so none can intrude into the playable
 * field or clip the boundary posts. Two cone tiers and a trunk read as a
 * distant pine line rather than bare spikes.
 */
function lineTreeSpots(): LineTree[] {
  const rand = mulberry32(0x7c2e)
  return Array.from({ length: 36 }, (_, index) => {
    const side = index % 4
    const along = (rand() * 2 - 1) * 47
    const distance = 42 + rand() * 6
    const x = side < 2 ? along : (side === 2 ? -distance : distance)
    const z = side < 2 ? (side === 0 ? -distance : distance) : along
    return {
      x,
      z,
      height: 3.4 + rand() * 2.4,
      width: 1.2 + rand() * 1.2,
      color: index % 3 === 0 ? '#6FB18D' : '#4F9A76',
    }
  })
}

function TreeLine() {
  const trees = useMemo(lineTreeSpots, [])
  return (
    <group>
      <Instances limit={trees.length} range={trees.length} frustumCulled={false}>
        <cylinderGeometry args={[0.12, 0.16, 1, 6]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {trees.map((tree, index) => (
          <Instance
            key={`trunk-${index}`}
            position={[tree.x, tree.height * 0.17, tree.z]}
            scale={[tree.width, tree.height * 0.42, tree.width]}
            color={artPalette.timberDark}
          />
        ))}
      </Instances>
      <Instances limit={trees.length * 2} range={trees.length * 2} frustumCulled={false}>
        <coneGeometry args={[1, 1, 7]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {trees.flatMap((tree, index) => [
          {
            y: tree.height * 0.48,
            width: tree.width,
            height: tree.height * 0.58,
            color: tree.color,
          },
          {
            y: tree.height * 0.78,
            width: tree.width * 0.68,
            height: tree.height * 0.44,
            color: index % 2 === 0 ? '#62A985' : '#7FBE9C',
          },
        ].map((tier, part) => (
          <Instance
            key={`${index}-${part}`}
            position={[tree.x, tier.y, tree.z]}
            scale={[tier.width, tier.height, tier.width]}
            color={tier.color}
          />
        )))}
      </Instances>
    </group>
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
      {railY.map((y) => (
        <Instances key={y} limit={4} range={4} castShadow>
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
      <Instances limit={posts.length} range={posts.length} castShadow>
        <boxGeometry args={[0.26, 1.15, 0.26]} />
        <meshStandardMaterial {...materials.timberDark} />
        {posts.map(([x, z], index) => (
          <Instance key={index} position={[x, 0.575, z]} />
        ))}
      </Instances>
      <Instances limit={posts.length} range={posts.length} castShadow>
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
