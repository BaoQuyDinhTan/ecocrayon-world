import { FACTORY_BOUNDS, FACTORY_DOOR, FACTORY_STATIONS } from '../../game/factory'
import { palette } from '../../theme'
import {
  FACTORY_STATION_HALF_DEPTH,
  FACTORY_STATION_HALF_WIDTH,
  FACTORY_WALL_BLOCKERS,
  FACTORY_WALL_HEIGHT,
} from './roomColliders'

const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ
const STATION_COLORS = [palette.carrot, palette.sun, palette.leaf, palette.sky] as const

/**
 * Placeholder factory interior (Stage 5 shell): flat floor, four walls, the
 * village door and eight station stands in a line. Station machines and copy
 * arrive in Tasks 19–24; geometry stays code-generated from the shared layout.
 */
export function FactoryRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>

      {FACTORY_WALL_BLOCKERS.map(({ position, size }, index) => (
        <mesh key={index} position={position}>
          <boxGeometry args={size} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
      ))}

      <group position={[FACTORY_DOOR.x, 0, FACTORY_DOOR.z]}>
        <mesh position={[0, 1.35, -0.02]}>
          <boxGeometry args={[2.2, 2.7, 0.16]} />
          <meshLambertMaterial color={palette.sky} />
        </mesh>
        <mesh position={[0, FACTORY_WALL_HEIGHT - 0.35, -0.02]}>
          <boxGeometry args={[2.6, 0.3, 0.22]} />
          <meshLambertMaterial color={palette.sun} />
        </mesh>
        <mesh position={[0.75, 1.25, -0.12]}>
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshLambertMaterial color={palette.sun} />
        </mesh>
      </group>

      {FACTORY_STATIONS.map((station, index) => (
        <group key={station.id} position={[station.x, 0, station.z]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 2, 1.1, FACTORY_STATION_HALF_DEPTH * 2]} />
            <meshLambertMaterial color={palette.ink} />
          </mesh>
          <mesh position={[0, 1.22, 0]}>
            <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 1.7, 0.24, FACTORY_STATION_HALF_DEPTH * 1.7]} />
            <meshLambertMaterial color={STATION_COLORS[index % STATION_COLORS.length] ?? palette.leaf} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
