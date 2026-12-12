import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import type { SaveState, ZoneId } from '../../game/types'
import { isUnlocked } from '../../game/world'

type MapPosition = { x: number; z: number }
type MapLayout = {
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  landmarks: readonly (MapPosition & { zone: ZoneId })[]
}

// Center the village in the viewBox with one SVG unit per world unit on
// both axes. SVG y increases downward, placing negative world Z at the top.
function project({ x, z }: MapPosition, { minX, maxX, minZ, maxZ }: MapLayout['bounds']) {
  return { x: 48 + x - (minX + maxX) / 2, y: 38 + z - (minZ + maxZ) / 2 }
}

export function minimapPoints(state: SaveState, { bounds, landmarks }: MapLayout) {
  return landmarks.map(({ zone, x, z }) => ({ zone, ...project({ x, z }, bounds), locked: !isUnlocked(state, zone) }))
}

export function MiniMap({ layout, pose }: { layout: MapLayout; pose: MapPosition & { yaw: number } }) {
  const state = useGame((store) => store.state)
  const { minX, maxX, minZ, maxZ } = layout.bounds
  const corner = project({ x: minX, z: minZ }, layout.bounds)
  const player = project(pose, layout.bounds)
  // The unrotated arrow faces +Z (down); world yaw turns toward +X.
  const degrees = -pose.yaw * (180 / Math.PI)

  return (
    <figure className="hud-chip hud-map" id="world-minimap">
      <svg viewBox="0 0 96 76" aria-hidden="true">
        <rect x={corner.x} y={corner.y} width={maxX - minX} height={maxZ - minZ} fill="var(--leaf)" stroke="var(--ink)" />
        {minimapPoints(state, layout).map(({ zone, x, y, locked }) => (
          <g key={zone} data-zone={zone}>
            <circle cx={x} cy={y} r="4.5" fill={locked ? 'var(--cream)' : 'var(--sun)'} stroke="var(--ink)" strokeWidth="1.5" />
            {locked && <path d={`M${x - 2} ${y - 2}l4 4m0 -4l-4 4`} stroke="var(--ink)" strokeWidth="1.5" />}
          </g>
        ))}
        <path
          id="world-minimap-player"
          transform={`translate(${player.x} ${player.y}) rotate(${degrees})`}
          d="M0 6 L-4.5 -4 L0 -2 L4.5 -4 Z"
          fill="var(--cream)"
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <figcaption>{COPY['hud.map']}</figcaption>
    </figure>
  )
}
