import { Html, Merged } from '@react-three/drei'
import { COPY } from '../../game/data/copy.vi'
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

function statusLabel(status: FactoryStepStatus): string {
  return status === 'current'
    ? COPY['factory.progress.current']
    : COPY['factory.station.locked']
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
  showLabel,
  colour = null,
}: {
  step: FactoryStep
  x: number
  z: number
  status: FactoryStepStatus
  showLabel: boolean
  /** Ephemeral station-6 pot choice; null everywhere else. */
  colour?: string | null
}) {
  const accent = STATUS_COLOR[status]
  // Pull the outer labels inward so the HUD's top-right cluster does not cover
  // the current station's sign at 1280.
  const labelX = x > 4 ? -1.6 : x < -4 ? 1.6 : 0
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
      {showLabel && (
        <Html center distanceFactor={8} position={[labelX, 1.46, 0]}>
          <div
            className={`factory-station-label factory-station-label--${status}`}
            data-station-id={step.id}
            data-station-status={status}
            aria-hidden="true"
          >
            <strong>{COPY[step.stationKey]}</strong>
            <span>{statusLabel(status)}</span>
          </div>
        </Html>
      )}
    </group>
  )
}
