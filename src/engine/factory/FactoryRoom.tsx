import { Merged } from '@react-three/drei'
import { FACTORY_STEPS } from '../../game/data/factoryProcess'
import {
  FACTORY_BOUNDS,
  FACTORY_DOOR,
  FACTORY_STATIONS,
  factoryStepStatus,
} from '../../game/factory'
import { useActiveSave, useSession } from '../../game/session'
import { getAsset } from '../assets/registry'
import { artPalette } from '../../theme'
import { MERGED_MESHES } from '../village/buildings/shared'
import { AuthoredProps, ExteriorProps } from '../village/props/ExteriorProp'
import {
  FACTORY_DOOR_HEAD_RENDER_BOX,
  FACTORY_THRESHOLD_RENDER_BOX,
  FACTORY_WALL_HEIGHT,
  FACTORY_WALL_RENDER_BOXES,
} from '../collision/worldModels'
import { Station } from './Station'
import { FactoryCeiling } from './FactoryCeiling'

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

            {/* opaque wall head above the exit door; closes the doorway void to the ceiling */}
            <Box
              position={FACTORY_DOOR_HEAD_RENDER_BOX.position}
              scale={FACTORY_DOOR_HEAD_RENDER_BOX.size}
              color={artPalette.plaster}
            />
            <Box
              position={[0, FACTORY_WALL_HEIGHT - 0.32, FACTORY_BOUNDS.maxZ]}
              scale={[FACTORY_DOOR_HEAD_RENDER_BOX.size[0] + 0.04, 0.22, FACTORY_DOOR_HEAD_RENDER_BOX.size[2] + 0.08]}
              color={artPalette.timberDark}
            />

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
            {/* door frame, glass, awning, threshold and wax-stripe plaque */}
            <group position={[FACTORY_DOOR.x, 0, FACTORY_DOOR.z - 0.2]}>
              <Box position={[-1.2, 1.45, 0]} scale={[0.18, 2.9, 0.18]} color={artPalette.timberDark} />
              <Box position={[1.2, 1.45, 0]} scale={[0.18, 2.9, 0.18]} color={artPalette.timberDark} />
              <Box position={[0, 2.9, 0]} scale={[2.58, 0.2, 0.18]} color={artPalette.timberDark} />
              {/* the closed leaf renders from the world model descriptor */}
              <Box position={[0, FACTORY_WALL_HEIGHT - 0.35, -0.15]} scale={[3.0, 0.3, 0.4]} color={artPalette.roofWarm} />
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

          </>
        )}
      </Merged>

      {/* Visible threshold slab and storage props derive from the world model. */}
      <mesh position={FACTORY_THRESHOLD_RENDER_BOX.position} receiveShadow>
        <boxGeometry args={FACTORY_THRESHOLD_RENDER_BOX.size} />
        <meshStandardMaterial color={artPalette.stoneLight} roughness={0.95} metalness={0} />
      </mesh>
      <FactoryCeiling width={ROOM_WIDTH} depth={ROOM_DEPTH} />
      <AuthoredProps scene="factory" />
      <ExteriorProps scene="factory" />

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
            colour={station.id === 'mix' ? factoryColour : null}
          />
        )
      })}
    </group>
  )
}
