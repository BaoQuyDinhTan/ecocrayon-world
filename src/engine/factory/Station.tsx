import { Merged } from '@react-three/drei'
import type { FactoryStep } from '../../game/data/factoryProcess'
import type { FactoryStepStatus } from '../../game/factory'
import { artPalette } from '../../theme'
import { MERGED_MESHES } from '../village/buildings/shared'
import { MachineFx } from './MachineFx'
import { FACTORY_STATION_HALF_DEPTH, FACTORY_STATION_HALF_WIDTH } from './roomColliders'

const STATUS_COLOR: Record<FactoryStepStatus, string> = {
  done: artPalette.leaf,
  current: artPalette.sun,
  upcoming: artPalette.sky,
}

/**
 * One authored station bench. The footprint stays the approved collider size;
 * the current stand glows, completed stands read done by colour and the
 * progress dots, and every non-current stand carries the approved locked copy.
 * Labels are visual only — the accessible progress lives in the DOM HUD, and
 * no focusable control is added in-canvas.
 */
export function Station({
  step,
  x,
  z,
  status,
  colour = null,
}: {
  step: FactoryStep
  x: number
  z: number
  status: FactoryStepStatus
  /** Ephemeral station-6 pot choice; null everywhere else. */
  colour?: string | null
}) {
  const accent = STATUS_COLOR[status]
  return (
    <group position={[x, 0, z]}>
      {/* cabinet, front panel, accent, worktop and backboard in one batch */}
      <Merged meshes={MERGED_MESHES} receiveShadow>
        {(Box) => (
          <>
            <Box position={[0, 0.44, 0]} scale={[FACTORY_STATION_HALF_WIDTH * 2, 0.88, FACTORY_STATION_HALF_DEPTH * 2]} color={artPalette.timberDark} />
            <Box position={[0, 0.46, FACTORY_STATION_HALF_DEPTH + 0.01]} scale={[1.05, 0.58, 0.06]} color={artPalette.plaster} />
            <Box position={[0, 0.82, FACTORY_STATION_HALF_DEPTH + 0.04]} scale={[1.1, 0.12, 0.06]} color={accent} />
            <Box position={[0, 0.94, 0]} scale={[FACTORY_STATION_HALF_WIDTH * 2 + 0.08, 0.12, FACTORY_STATION_HALF_DEPTH * 2 + 0.08]} color={artPalette.stoneLight} />
            <Box position={[0, 1.48, -0.4]} scale={[1.16, 0.95, 0.08]} color={artPalette.timber} />
            <Box position={[0, 1.18, -0.24]} scale={[1.1, 0.06, 0.38]} color={artPalette.timberLight} />
          </>
        )}
      </Merged>
      <mesh position={[0.46, 1.1, 0.42]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial
          color={accent}
          emissive={status === 'current' ? accent : '#000000'}
          emissiveIntensity={status === 'current' ? 0.8 : 0.1}
          roughness={0.6}
          metalness={0}
        />
      </mesh>

      <MachineFx step={step.id} done={status === 'done'} colour={colour} />
      {/* Compact world-space state: no text, no DOM overlay, occluded by walls. */}
      <mesh position={[0, status === 'current' ? 1.78 : 1.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[status === 'current' ? 0.2 : 0.1, status === 'current' ? 0.045 : 0.035, 8, 18]} />
        <meshStandardMaterial
          color={accent}
          emissive={status === 'current' ? accent : '#000000'}
          emissiveIntensity={status === 'current' ? 0.9 : 0.1}
          roughness={0.6}
          metalness={0}
        />
      </mesh>
    </group>
  )
}
