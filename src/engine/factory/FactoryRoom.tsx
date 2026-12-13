import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_STATIONS,
  factoryStepStatus,
} from '../../game/factory'
import { useActiveSave, useActiveScene, useSession } from '../../game/session'
import { artPalette } from '../../theme'
import { FACTORY_WALL_BLOCKERS, FACTORY_WALL_HEIGHT } from './roomColliders'
import { Station } from './Station'

const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ
const WALL_COLOURS = [artPalette.leaf, artPalette.sun, artPalette.sky, artPalette.carrot] as const

/**
 * The walkable factory interior. Geometry is authored from the shared room and
 * station layout; the invisible camera blockers and station colliders remain
 * the authority. Warm practical lights keep the interior readable while the
 * global daylight and its single shadow pass stay outside.
 */
export function FactoryRoom() {
  const state = useActiveSave()
  const factoryColour = useSession((session) => session.factoryColour)
  const labelsVisible = useActiveScene() === 'factory'

  return (
    <group>
      {/* floor, central runner and hazard edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshStandardMaterial color={artPalette.plasterCool} roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[0, 0.012, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.5, 8.2]} />
        <meshStandardMaterial color={artPalette.path} roughness={1} metalness={0} />
      </mesh>
      <mesh position={[0, 0.018, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.28, 8.0]} />
        <meshStandardMaterial color={artPalette.pathLight} roughness={1} metalness={0} />
      </mesh>
      {[-4.85, 4.85].map((z) => (
        <mesh key={z} position={[0, 0.026, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[ROOM_WIDTH - 0.6, 0.14]} />
          <meshStandardMaterial color={artPalette.sun} roughness={0.8} metalness={0} />
        </mesh>
      ))}
      {FACTORY_STATIONS.map((station, index) => (
        <mesh
          key={`floor-${station.id}`}
          position={[station.x, 0.03, -2.45]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1.2, 0.16]} />
          <meshStandardMaterial
            color={WALL_COLOURS[index % WALL_COLOURS.length]}
            roughness={0.9}
            metalness={0}
          />
        </mesh>
      ))}

      {/* layered walls: plaster field, dark wainscot and a top trim */}
      {FACTORY_WALL_BLOCKERS.map(({ position, size }, index) => (
        <group key={index}>
          <mesh position={position} receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial color={artPalette.plaster} roughness={0.95} metalness={0} />
          </mesh>
          <mesh position={[position[0], 0.72, position[2]]} receiveShadow>
            <boxGeometry args={[size[0] + 0.02, 1.35, size[2] + 0.02]} />
            <meshStandardMaterial color={artPalette.leafDark} roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[position[0], FACTORY_WALL_HEIGHT - 0.32, position[2]]}>
            <boxGeometry args={[size[0] + 0.06, 0.22, size[2] + 0.06]} />
            <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
          </mesh>
        </group>
      ))}

      {/* high north windows and the eight-colour process band */}
      {[-4.6, -1.55, 1.55, 4.6].map((x) => (
        <group key={x} position={[x, 2.72, -4.82]}>
          <mesh>
            <boxGeometry args={[1.1, 0.9, 0.14]} />
            <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.88, 0.7, 0.06]} />
            <meshStandardMaterial color={artPalette.glass} roughness={0.3} metalness={0} />
          </mesh>
        </group>
      ))}
      {FACTORY_STATIONS.map((station, index) => (
        <group key={`band-${station.id}`} position={[station.x, 3.32, -4.82]}>
          <mesh>
            <boxGeometry args={[0.72, 0.54, 0.08]} />
            <meshStandardMaterial color={artPalette.cream} roughness={0.95} metalness={0} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.5, 0.34, 0.04]} />
            <meshStandardMaterial
              color={WALL_COLOURS[index % WALL_COLOURS.length]}
              roughness={0.85}
              metalness={0}
            />
          </mesh>
        </group>
      ))}

      {/* ceiling beams, pendant lamps, wall pipes */}
      {[-2.1, 2.5].map((z) => (
        <group key={z}>
          <mesh position={[0, 3.78, z]}>
            <boxGeometry args={[ROOM_WIDTH, 0.18, 0.24]} />
            <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[0, 3.58, z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.42, 6]} />
            <meshStandardMaterial color={artPalette.ink} roughness={0.8} metalness={0} />
          </mesh>
          <mesh position={[0, 3.28, z]}>
            <coneGeometry args={[0.32, 0.3, 10]} />
            <meshStandardMaterial color={artPalette.sun} roughness={0.7} metalness={0} />
          </mesh>
          <pointLight position={[0, 3.05, z]} intensity={0.55} distance={8} color="#FFF0C4" />
        </group>
      ))}
      {[-4.5, 4.5].map((x) => (
        <group key={`pipe-${x}`}>
          <mesh position={[x, 2.55, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 8.4, 8]} />
            <meshStandardMaterial color={artPalette.metal} roughness={0.7} metalness={0.15} />
          </mesh>
          <mesh position={[x, 1.4, 4.3]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 1.9, 8]} />
            <meshStandardMaterial color={artPalette.metalLight} roughness={0.7} metalness={0.15} />
          </mesh>
        </group>
      ))}

      {/* door frame, awning and warm threshold */}
      <group position={[FACTORY_DOOR.x, 0, FACTORY_DOOR.z]}>
        <mesh position={[0, 1.45, -0.02]}>
          <boxGeometry args={[2.55, 2.9, 0.18]} />
          <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.35, -0.12]}>
          <boxGeometry args={[2.2, 2.65, 0.16]} />
          <meshStandardMaterial color={artPalette.glassDark} roughness={0.5} metalness={0} />
        </mesh>
        <mesh position={[0, 1.35, -0.21]}>
          <boxGeometry args={[1.55, 2.1, 0.08]} />
          <meshStandardMaterial color={artPalette.glass} roughness={0.3} metalness={0} />
        </mesh>
        <mesh position={[0.72, 1.25, -0.32]}>
          <boxGeometry args={[0.12, 0.18, 0.12]} />
          <meshStandardMaterial color={artPalette.sun} roughness={0.7} metalness={0} />
        </mesh>
        <mesh position={[0, FACTORY_WALL_HEIGHT - 0.35, -0.15]}>
          <boxGeometry args={[3.0, 0.3, 0.4]} />
          <meshStandardMaterial color={artPalette.roofWarm} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 0.04, 0.35]}>
          <boxGeometry args={[2.7, 0.08, 1.0]} />
          <meshStandardMaterial color={artPalette.stoneLight} roughness={0.95} metalness={0} />
        </mesh>
        <mesh position={[0, FACTORY_WALL_HEIGHT - 0.72, -0.16]}>
          <boxGeometry args={[1.7, 0.5, 0.1]} />
          <meshStandardMaterial color={artPalette.cream} roughness={0.95} metalness={0} />
        </mesh>
        {[-0.5, 0, 0.5].map((x, index) => (
          <mesh key={x} position={[x, FACTORY_WALL_HEIGHT - 0.72, -0.22]}>
            <boxGeometry args={[0.2, 0.28, 0.05]} />
            <meshStandardMaterial
              color={[artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index]}
              roughness={0.7}
              metalness={0}
            />
          </mesh>
        ))}
      </group>

      {/* storage props kept inside the room edges, clear of the station line */}
      {[[-5.9, 3.4], [-5.1, 3.9], [5.7, 3.6]].map(([x, z], index) => (
        <group key={index} position={[x ?? 0, 0, z ?? 0]}>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.8, 0.84, 0.8]} />
            <meshStandardMaterial color={artPalette.timber} roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
            <boxGeometry args={[0.86, 0.12, 0.86]} />
            <meshStandardMaterial color={artPalette.timberLight} roughness={0.9} metalness={0} />
          </mesh>
        </group>
      ))}
      {[-5.6, 5.6].map((x) => (
        <mesh key={`barrel-${x}`} position={[x, 0.46, -1.0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.92, 12]} />
          <meshStandardMaterial color={artPalette.waxBlue} roughness={0.8} metalness={0} />
        </mesh>
      ))}

      {FACTORY_STATIONS.map((station) => {
        const step = FACTORY_STEPS.find(({ id }) => id === station.id)
        if (!step) return null
        return (
          <Station
            key={station.id}
            step={step}
            x={station.x}
            z={station.z}
            status={factoryStepStatus(state, station.id)}
            showLabel={labelsVisible}
            colour={station.id === 'mix' ? factoryColour : null}
          />
        )
      })}
    </group>
  )
}
