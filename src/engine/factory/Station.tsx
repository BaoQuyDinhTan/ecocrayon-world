import { Html } from '@react-three/drei'
import { COPY } from '../../game/data/copy.vi'
import type { FactoryStep } from '../../game/data/factoryProcess'
import type { FactoryStepStatus } from '../../game/factory'
import { palette } from '../../theme'
import { MachineFx } from './MachineFx'
import { FACTORY_STATION_HALF_DEPTH, FACTORY_STATION_HALF_WIDTH } from './roomColliders'

const STATUS_COLOR: Record<FactoryStepStatus, string> = {
  done: palette.leaf,
  current: palette.sun,
  upcoming: palette.sky,
}

function statusLabel(status: FactoryStepStatus): string {
  return status === 'current'
    ? COPY['factory.progress.current']
    : COPY['factory.station.locked']
}

/**
 * One placeholder station stand. Exactly one station is current in valid
 * state; the current stand glows, completed stands read done by colour and the
 * progress dots, and every non-current stand carries the approved locked copy.
 * Labels are visual only — the accessible progress lives in the DOM HUD, and
 * no focusable control is added in-canvas. `showLabel` is false while the
 * hidden factory room is not the active scene because Drei Html would
 * otherwise keep projecting its DOM label over the village.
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
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 2, 1.1, FACTORY_STATION_HALF_DEPTH * 2]} />
        <meshLambertMaterial color={status === 'upcoming' ? '#3B453C' : palette.ink} />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <boxGeometry args={[FACTORY_STATION_HALF_WIDTH * 1.7, 0.24, FACTORY_STATION_HALF_DEPTH * 1.7]} />
        <meshLambertMaterial
          color={accent}
          emissive={status === 'current' ? palette.sun : '#000000'}
          emissiveIntensity={status === 'current' ? 0.55 : 0}
        />
      </mesh>
      <MachineFx step={step.id} done={status === 'done'} colour={colour} />
      {showLabel && (
        <Html center distanceFactor={8} position={[0, 1.85, 0]}>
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
