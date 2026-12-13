import { Instance, Instances } from '@react-three/drei'
import { useMemo } from 'react'
import { artPalette } from '../../theme'
import { materials } from '../art/materials'
import { mulberry32, PLAZA_RADIUS, VILLAGE_PATHS } from '../worldLayout'

const PATH_Y = 0.035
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
  )
}

/**
 * Instanced walkways from the plaza rim to each anchor. Every strip shares one
 * unit box; only its transform changes, so five routes cost three draw calls:
 * body, edging and inlay stones.
 */
function Paths() {
  const routes = useMemo(() => VILLAGE_PATHS.map((path) => {
    const reach = Math.hypot(path.target.x, path.target.z)
    const start = PLAZA_RADIUS - 0.5
    const centre = (start + reach) / 2
    const length = reach - start
    const angle = Math.atan2(path.target.x, path.target.z)
    const dirX = path.target.x / reach
    const dirZ = path.target.z / reach
    const edgeOffset = path.width / 2 + PATH_EDGE / 2
    const edgeX = Math.cos(angle) * edgeOffset
    const edgeZ = -Math.sin(angle) * edgeOffset
    return {
      centre: [dirX * centre, PATH_Y, dirZ * centre] as [number, number, number],
      length,
      width: path.width,
      angle,
      edges: [
        [dirX * centre + edgeX, PATH_Y + 0.002, dirZ * centre + edgeZ] as [number, number, number],
        [dirX * centre - edgeX, PATH_Y + 0.002, dirZ * centre - edgeZ] as [number, number, number],
      ],
    }
  }), [])

  return (
    <group>
      <Instances limit={routes.length} range={routes.length} receiveShadow>
        <boxGeometry args={[1, 0.03, 1]} />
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
        <boxGeometry args={[1, 0.04, 1]} />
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
        <boxGeometry args={[1, 0.02, 1]} />
        <meshStandardMaterial {...materials.stoneLight} />
        {routes.flatMap((route, index) => [0.34, 0.68].map((t, stone) => {
          const along = (t - 0.5) * route.length
          const lateral = stone === 0 ? 0.2 : -0.2
          return (
            <Instance
              key={`${index}-${stone}`}
              position={[
                route.centre[0] + Math.sin(route.angle) * along + Math.cos(route.angle) * lateral,
                PATH_Y + 0.012,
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

/** A flat seed → carrot → crayon stamp at the plaza centre. */
function PlazaMedallion() {
  return (
    <group position={[0, 0.045, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.55, 36]} />
        <meshStandardMaterial {...materials.pathEdge} />
      </mesh>
      <mesh position={[-0.55, 0.012, 0]} scale={[0.22, 0.07, 0.32]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial {...materials.leaf} />
      </mesh>
      <mesh position={[0.02, 0.012, 0.15]} rotation={[Math.PI / 2, 0, 0.3]}>
        <coneGeometry args={[0.14, 0.42, 8]} />
        <meshStandardMaterial {...materials.carrot} />
      </mesh>
      <mesh position={[0.52, 0.012, -0.02]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.16, 0.06, 0.5]} />
        <meshStandardMaterial {...materials.sun} />
      </mesh>
      <mesh position={[0.52, 0.028, 0.22]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.16, 0.045, 0.14]} />
        <meshStandardMaterial {...materials.waxRed} />
      </mesh>
    </group>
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
      <PlazaMedallion />

      <Paths />
    </group>
  )
}
