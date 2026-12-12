import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import type { SaveState, ZoneId } from '../../game/types'
import { isUnlocked } from '../../game/world'
import { NotebookIcon } from '../common/NotebookIcon'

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
  const points = minimapPoints(state, layout)
  const plaza = points.find(({ zone }) => zone === 'plaza')
  // The unrotated arrow faces +Z (down); world yaw turns toward +X.
  const degrees = -pose.yaw * (180 / Math.PI)

  return (
    <figure className="hud-chip hud-map" id="world-minimap">
      <figcaption>{COPY['hud.map']}<NotebookIcon name="compass" /></figcaption>
      <svg className="hud-map-art" viewBox="0 0 96 76" aria-hidden="true">
        <rect x={corner.x} y={corner.y} width={maxX - minX} height={maxZ - minZ} rx="4" fill="var(--notebook-map-ground)" />
        <path d="M4 13 17 7 32 14 48 8 63 13 79 7 92 14V5H4ZM4 53l14-2 5 13 13 7H4ZM75 71l6-14 11-4v18Z" fill="var(--notebook-map-grove)" />
        {plaza && points.filter(({ zone }) => zone !== 'plaza').map(({ zone, x, y }) => (
          <g key={zone}>
            <path d={`M${plaza.x} ${plaza.y}L${x} ${y}`} stroke="var(--notebook-edge)" strokeOpacity=".35" strokeWidth="5" />
            <path d={`M${plaza.x} ${plaza.y}L${x} ${y}`} stroke="var(--notebook-map-path)" strokeWidth="3" />
          </g>
        ))}
        <path d="M84 20v-8m-2.5 3 2.5-3 2.5 3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
        {points.map(({ zone, x, y, locked }) => (
          <g key={zone} data-zone={zone}>
            <circle cx={x} cy={y} r={zone === 'plaza' ? 7 : 5.25} fill="var(--notebook-paper)" stroke="currentColor" />
            {locked && <path
              d="M-2.75-.5h5.5v4h-5.5zM-1.5-.5V-2a1.5 1.5 0 0 1 3 0v1.5"
              transform={`translate(${x} ${y})`}
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
            />}
            {!locked && zone !== 'plaza' && (
              <rect x={x - 2.5} y={y - 2.5} width="5" height="5" rx="1" fill="var(--notebook-action)" stroke="currentColor" />
            )}
          </g>
        ))}
        <path
          id="world-minimap-player"
          transform={`translate(${player.x} ${player.y}) rotate(${degrees})`}
          d="M0 6 L-4.5 -4 L0 -2 L4.5 -4 Z"
          fill="var(--notebook-active)"
          stroke="var(--notebook-paper)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </figure>
  )
}
