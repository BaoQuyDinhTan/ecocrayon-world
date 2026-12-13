import { Instance, Instances } from '@react-three/drei'
import { useMemo } from 'react'
import { artPalette } from '../../theme'
import { materials } from '../art/materials'
import { mulberry32, PLAZA_RADIUS, VILLAGE_PATHS } from '../worldLayout'
import { pathStrip } from './paths'

const PATH_Y = 0.021
const PATH_EDGE = 0.14

interface PatchSpot {
  x: number
  z: number
  scale: number
  color: string
}

function meadowPatches(): PatchSpot[] {
  const rand = mulberry32(0x6d3a)
  const spots: PatchSpot[] = []
  for (let attempt = 0; attempt < 160 && spots.length < 11; attempt += 1) {
    const x = (rand() * 2 - 1) * 26
    const z = (rand() * 2 - 1) * 26
    const scale = 1.8 + rand() * 3.4
    if (Math.hypot(x, z) < PLAZA_RADIUS + scale + 1) continue
    if (spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) < spot.scale + scale + 1)) continue
    const color = [artPalette.meadow, artPalette.meadowWarm, artPalette.grassLight][spots.length % 3]
    spots.push({ x, z, scale, color: color ?? artPalette.meadow })
  }
  return spots
}

/** Flat, non-solid grass layers that break up the meadow without new terrain. */
function MeadowLayers() {
  const patches = useMemo(meadowPatches, [])
  return (
    <group>
      <Instances limit={patches.length} range={patches.length} receiveShadow>
        <circleGeometry args={[1, 22]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {patches.map((patch, index) => (
          <Instance
            key={index}
            position={[patch.x, 0.006 + index * 0.0002, patch.z]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[patch.scale, patch.scale * 0.78, 1]}
            color={patch.color}
          />
        ))}
      </Instances>
      <Instances limit={patches.length} range={patches.length} receiveShadow>
        <circleGeometry args={[1, 18]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {patches.map((patch, index) => (
          <Instance
            key={index}
            position={[patch.x + patch.scale * 0.12, 0.0072 + index * 0.0002, patch.z - patch.scale * 0.08]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[patch.scale * 0.62, patch.scale * 0.48, 1]}
            color={[artPalette.meadowWarm, artPalette.grassLight, artPalette.grass][index % 3]}
          />
        ))}
      </Instances>
    </group>
  )
}

/**
 * Instanced walkways from the plaza rim to each anchor. Every strip shares one
 * unit box; only its transform changes, so five routes cost three draw calls:
 * body, edging and inlay stones.
 */
function Paths() {
  const routes = useMemo(() => VILLAGE_PATHS.map((path) => ({
    ...pathStrip(path.target, path.width, PLAZA_RADIUS - 0.5, PATH_Y),
    width: path.width,
  })), [])

  return (
    <group>
      <Instances limit={routes.length} range={routes.length} receiveShadow>
        <boxGeometry args={[1, 0.012, 1]} />
        <meshStandardMaterial {...materials.path} />
        {routes.map((route, index) => (
          <Instance
            key={index}
            position={route.centre}
            rotation={[0, route.angle, 0]}
            scale={[route.width, 1, route.length]}
          />
        ))}
      </Instances>

      <Instances limit={routes.length * 2} range={routes.length * 2} receiveShadow>
        <boxGeometry args={[1, 0.014, 1]} />
        <meshStandardMaterial {...materials.pathEdge} />
        {routes.flatMap((route, index) => route.edges.map((position, edge) => (
          <Instance
            key={`${index}-${edge}`}
            position={position}
            rotation={[0, route.angle, 0]}
            scale={[PATH_EDGE, 1, route.length]}
          />
        )))}
      </Instances>

      <Instances limit={routes.length * 2} range={routes.length * 2} receiveShadow>
        <boxGeometry args={[1, 0.008, 1]} />
        <meshStandardMaterial {...materials.stoneLight} />
        {routes.flatMap((route, index) => [0.34, 0.68].map((t, stone) => {
          const along = (t - 0.5) * route.length
          const lateral = stone === 0 ? 0.2 : -0.2
          return (
            <Instance
              key={`${index}-${stone}`}
              position={[
                route.centre[0] + Math.sin(route.angle) * along + Math.cos(route.angle) * lateral,
                PATH_Y + 0.008,
                route.centre[2] + Math.cos(route.angle) * along - Math.sin(route.angle) * lateral,
              ]}
              rotation={[0, route.angle + (stone === 0 ? 0.35 : -0.3), 0]}
              scale={[0.5, 1, 0.2]}
            />
          )
        }))}
      </Instances>
    </group>
  )
}

/** A flat seed → carrot → crayon mosaic, offset south so the spawn does not hide it. */
function PlazaMedallion() {
  return (
    <group position={[0, 0.045, 3.35]}>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.92, 2.12, 40]} />
        <meshStandardMaterial {...materials.pathEdge} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.92, 40]} />
        <meshStandardMaterial {...materials.cream} />
      </mesh>

      {/* leaf stamp */}
      <mesh position={[-0.72, 0.012, -0.02]} scale={[0.3, 0.06, 0.42]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial {...materials.leaf} />
      </mesh>
      <mesh position={[-0.62, 0.015, 0.32]} rotation={[0, 0.3, 0]} scale={[0.05, 0.03, 0.2]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial {...materials.leafDark} />
      </mesh>

      {/* carrot stamp with three leaf tips */}
      <mesh position={[0.02, 0.012, 0.08]} rotation={[Math.PI / 2, 0, 0.2]}>
        <coneGeometry args={[0.2, 0.62, 9]} />
        <meshStandardMaterial {...materials.carrot} />
      </mesh>
      {[-0.12, 0, 0.12].map((x, index) => (
        <mesh
          key={x}
          position={[0.02 + x, 0.015, 0.48]}
          rotation={[0, 0, (index - 1) * 0.4]}
          scale={[0.06, 0.22, 0.06]}
        >
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial {...materials.leaf} />
        </mesh>
      ))}

      {/* crayon stamp with a red wax tip */}
      <mesh position={[0.78, 0.012, -0.02]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[0.2, 0.06, 0.58]} />
        <meshStandardMaterial {...materials.sun} />
      </mesh>
      <mesh position={[0.9, 0.014, -0.35]} rotation={[0, -0.4, 0]} scale={[0.2, 0.06, 0.16]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial {...materials.waxRed} />
      </mesh>
    </group>
  )
}

/** A few instanced stone tiles make the plaza read as cobbled, not a disc. */
function PlazaCobbles() {
  const tiles = useMemo(() => {
    const rings = [
      { radius: 5.55, count: 30, width: 0.5, depth: 0.3 },
      { radius: 4.85, count: 26, width: 0.48, depth: 0.28 },
      { radius: 4.15, count: 22, width: 0.44, depth: 0.26 },
    ]
    return rings.flatMap((ring, ringIndex) => Array.from({ length: ring.count }, (_, index) => {
      const angle = (index / ring.count) * Math.PI * 2 + ringIndex * 0.12
      return {
        position: [Math.cos(angle) * ring.radius, 0.036, Math.sin(angle) * ring.radius] as [number, number, number],
        rotation: [0, angle + Math.PI / 2, 0] as [number, number, number],
        scale: [ring.width, 0.012, ring.depth] as [number, number, number],
        color: [artPalette.stone, artPalette.stoneLight, artPalette.stoneDark][(index + ringIndex) % 3],
      }
    }))
  }, [])

  return (
    <Instances limit={tiles.length} range={tiles.length} receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.95} metalness={0} />
      {tiles.map((tile, index) => (
        <Instance
          key={index}
          position={tile.position}
          rotation={tile.rotation}
          scale={tile.scale}
          color={tile.color}
        />
      ))}
    </Instances>
  )
}

/**
 * Ground, plaza and walkways. Everything is flat or nearly flat and none of it
 * is a collider; the approved world layout remains the only movement authority.
 */
export function Terrain() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial {...materials.grass} />
      </mesh>
      <MeadowLayers />

      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[PLAZA_RADIUS + 0.22, 56]} />
        <meshStandardMaterial {...materials.stoneDark} />
      </mesh>
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[PLAZA_RADIUS, 56]} />
        <meshStandardMaterial {...materials.stoneLight} />
      </mesh>
      <mesh position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.65, 48]} />
        <meshStandardMaterial {...materials.path} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[3.25, 3.45, 40]} />
        <meshStandardMaterial {...materials.pathEdge} />
      </mesh>
      <PlazaCobbles />
      <PlazaMedallion />

      <Paths />
    </group>
  )
}
