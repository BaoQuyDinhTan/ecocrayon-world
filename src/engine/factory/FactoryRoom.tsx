import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_STATIONS,
  factoryStepStatus,
} from '../../game/factory'
import { useActiveSave, useActiveScene, useSession } from '../../game/session'
import { palette } from '../../theme'
import { FACTORY_WALL_BLOCKERS, FACTORY_WALL_HEIGHT } from './roomColliders'
import { Station } from './Station'

const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ

/**
 * Placeholder factory interior: flat floor, four walls, the village door and
 * the eight ordered stations. Station machines and their process copy arrive
 * in later tasks; geometry stays code-generated from the shared layout.
 */
export function FactoryRoom() {
  const state = useActiveSave()
  // One ephemeral subscription feeds the station-6 machine; no save field.
  const factoryColour = useSession((session) => session.factoryColour)
  // Drei Html labels live outside three's visibility tree, so the hidden room
  // must not mount them after the player returns to the village.
  const labelsVisible = useActiveScene() === 'factory'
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
