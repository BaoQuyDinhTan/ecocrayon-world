import { Html } from '@react-three/drei'
import { COPY } from '../../game/data/copy.vi'
import type { FactoryStep } from '../../game/data/factoryProcess'
import type { FactoryStepStatus } from '../../game/factory'
import { artPalette } from '../../theme'
import { materials } from '../art/materials'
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
  return (
    <group position={[x, 0, z]}>
      {/* cabinet, front panel and worktop */}
      <mesh position={[0, 0.44, 0]} receiveShadow>
        <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 2, 0.88, FACTORY_STATION_HALF_DEPTH * 2]} />
        <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
      </mesh>
      <mesh position={[0, 0.46, FACTORY_STATION_HALF_DEPTH + 0.01]}>
        <boxGeometry args={[1.05, 0.58, 0.06]} />
        <meshStandardMaterial color={artPalette.plaster} roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[0, 0.82, FACTORY_STATION_HALF_DEPTH + 0.04]}>
        <boxGeometry args={[1.1, 0.12, 0.06]} />
        <meshStandardMaterial
          color={accent}
          emissive={status === 'current' ? artPalette.sun : '#000000'}
          emissiveIntensity={status === 'current' ? 0.45 : 0}
          roughness={0.8}
          metalness={0}
        />
      </mesh>
      <mesh position={[0, 0.94, 0]} receiveShadow>
        <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 2 + 0.08, 0.12, FACTORY_STATION_HALF_DEPTH * 2 + 0.08]} />
        <meshStandardMaterial {...materials.stoneLight} />
      </mesh>

      {/* backboard and shelf frame the machine */}
      <mesh position={[0, 1.48, -0.4]}>
        <boxGeometry args={[1.16, 0.95, 0.08]} />
        <meshStandardMaterial color={artPalette.timber} roughness={0.9} metalness={0} />
      </mesh>
      <mesh position={[0, 1.18, -0.24]}>
        <boxGeometry args={[1.1, 0.06, 0.38]} />
        <meshStandardMaterial color={artPalette.timberLight} roughness={0.9} metalness={0} />
      </mesh>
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
        <Html center distanceFactor={8} position={[0, 2.0, 0]}>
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
