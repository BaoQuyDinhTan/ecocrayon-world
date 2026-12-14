import { Merged } from '@react-three/drei'
import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_STATIONS,
  factoryStepStatus,
} from '../../game/factory'
import { useActiveSave, useActiveScene, useSession } from '../../game/session'
import { getAsset } from '../assets/registry'
import { artPalette } from '../../theme'
import { MERGED_MESHES } from '../village/buildings/shared'
import { FACTORY_WALL_HEIGHT, FACTORY_WALL_RENDER_BOXES } from '../collision/worldModels'
import { Station } from './Station'

const ROOM_WIDTH = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
const ROOM_DEPTH = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ
const WALL_COLOURS = [artPalette.leaf, artPalette.sun, artPalette.sky, artPalette.carrot] as const
const STATION_Z = -3.4

/**
 * The walkable factory interior. Static room geometry is merged into four
 * instanced batches; stations stay separate because their machines animate.
 * Wall slabs render from the same model solids the player collides with; the
 * camera blocker migration remains 11B.1 work.
 */
export function FactoryRoom() {
  getAsset('generated.stage.factory')
  const state = useActiveSave()
  const factoryColour = useSession((session) => session.factoryColour)
  const labelsVisible = useActiveScene() === 'factory'

  return (
    <group>
      {/* floor base and runner: three flat meshes, no shadow pass indoors */}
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

      <Merged meshes={MERGED_MESHES} receiveShadow>
        {(Box, Cylinder, Cone) => (
          <>
            {/* floor hazard edges and station markers */}
            {[-4.85, 4.85].map((z) => (
              <Box key={z} position={[0, 0.026, z]} scale={[ROOM_WIDTH - 0.6, 0.01, 0.14]} color={artPalette.sun} />
            ))}
            {FACTORY_STATIONS.map((station, index) => (
              <Box
                key={`marker-${station.id}`}
                position={[station.x, 0.03, -2.45]}
                scale={[1.2, 0.01, 0.16]}
                color={WALL_COLOURS[index % WALL_COLOURS.length]}
              />
            ))}

            {/* layered walls */}
            {FACTORY_WALL_RENDER_BOXES.map(({ position, size }, index) => (
              <group key={index}>
                <Box position={position} scale={size} color={artPalette.plaster} />
                <Box
                  position={[position[0], 0.72, position[2]]}
                  scale={[size[0] + 0.02, 1.35, size[2] + 0.02]}
                  color={artPalette.leafDark}
                />
                <Box
                  position={[position[0], FACTORY_WALL_HEIGHT - 0.32, position[2]]}
                  scale={[size[0] + 0.06, 0.22, size[2] + 0.06]}
                  color={artPalette.timberDark}
                />
              </group>
            ))}

            {/* high windows and the eight-colour process band */}
            {[-4.6, -1.55, 1.55, 4.6].map((x) => (
              <group key={x} position={[x, 2.72, -4.82]}>
                <Box scale={[1.1, 0.9, 0.14]} color={artPalette.timberDark} />
                <Box position={[0, 0, 0.08]} scale={[0.88, 0.7, 0.06]} color={artPalette.glass} />
              </group>
            ))}
            {FACTORY_STATIONS.map((station, index) => (
              <group key={`band-${station.id}`} position={[station.x, 3.32, -4.82]}>
                <Box scale={[0.72, 0.54, 0.08]} color={artPalette.cream} />
                <Box position={[0, 0, 0.06]} scale={[0.5, 0.34, 0.04]} color={WALL_COLOURS[index % WALL_COLOURS.length]} />
              </group>
            ))}

            {/* beams, pendant shades, wall pipes */}
            {[-2.1, 2.5].map((z) => (
              <group key={z}>
                <Box position={[0, 3.78, z]} scale={[ROOM_WIDTH, 0.18, 0.24]} color={artPalette.timberDark} />
                <Cylinder position={[0, 3.58, z]} scale={[0.025, 0.42, 0.025]} color={artPalette.ink} />
                <Cone position={[0, 3.28, z]} scale={[0.32, 0.3, 0.32]} color={artPalette.sun} />
              </group>
            ))}
            {[-4.5, 4.5].map((x) => (
              <group key={`pipe-${x}`}>
                <Cylinder position={[x, 2.55, 0.6]} rotation={[Math.PI / 2, 0, 0]} scale={[0.1, 8.4, 0.1]} color={artPalette.metal} />
                <Cylinder position={[x, 1.4, 4.3]} rotation={[0, 0, Math.PI / 2]} scale={[0.1, 1.9, 0.1]} color={artPalette.metalLight} />
              </group>
            ))}

            {/* door frame, glass, awning, threshold and wax-stripe plaque */}
            <group position={[FACTORY_DOOR.x, 0, FACTORY_DOOR.z - 0.2]}>
              <Box position={[-1.2, 1.45, 0]} scale={[0.18, 2.9, 0.18]} color={artPalette.timberDark} />
              <Box position={[1.2, 1.45, 0]} scale={[0.18, 2.9, 0.18]} color={artPalette.timberDark} />
              <Box position={[0, 2.9, 0]} scale={[2.58, 0.2, 0.18]} color={artPalette.timberDark} />
              {/* the door leaf is folded open against the inside wall, keeping the doorway visually clear */}
              <Box position={[-1.48, 1.28, 0.32]} rotation={[0, Math.PI / 2.4, 0]} scale={[0.08, 2.45, 1.05]} color={artPalette.timberLight} />
              <Box position={[-1.2, 1.25, 0.24]} scale={[0.12, 0.18, 0.12]} color={artPalette.sun} />
              <Box position={[0, FACTORY_WALL_HEIGHT - 0.35, -0.15]} scale={[3.0, 0.3, 0.4]} color={artPalette.roofWarm} />
              <Box position={[0, 0.04, 0.1]} scale={[2.7, 0.08, 0.7]} color={artPalette.stoneLight} />
              <Box position={[0, FACTORY_WALL_HEIGHT - 0.72, -0.16]} scale={[1.7, 0.5, 0.1]} color={artPalette.cream} />
              {[-0.5, 0, 0.5].map((x, index) => (
                <Box
                  key={x}
                  position={[x, FACTORY_WALL_HEIGHT - 0.72, -0.22]}
                  scale={[0.2, 0.28, 0.05]}
                  color={[artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index]}
                />
              ))}
            </group>

            {/* storage props */}
            {[[-5.9, 3.4], [-5.1, 3.9], [5.7, 3.6]].map(([x, z], index) => (
              <group key={index} position={[x ?? 0, 0, z ?? 0]}>
                <Box position={[0, 0.42, 0]} scale={[0.8, 0.84, 0.8]} color={artPalette.timber} />
                <Box position={[0, 0.88, 0]} scale={[0.86, 0.12, 0.86]} color={artPalette.timberLight} />
              </group>
            ))}
            {[[-6.25, 3.6], [6.25, 3.6]].map(([x, z]) => (
              <Cylinder key={`barrel-${x}`} position={[x ?? 0, 0.46, z ?? 0]} scale={[0.36, 0.92, 0.36]} color={artPalette.waxBlue} />
            ))}
          </>
        )}
      </Merged>

      {[-2.1, 2.5].map((z) => (
        <pointLight key={z} position={[0, 3.05, z]} intensity={0.55} distance={8} color={artPalette.lampLight} />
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
