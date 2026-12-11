import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import type { SaveState, ZoneId } from '../../game/types'
import { isUnlocked } from '../../game/world'

// Simplified village positions in the 96 × 76 viewBox (north is up).
const positions: readonly { zone: ZoneId; x: number; y: number }[] = [
  { zone: 'plaza', x: 48, y: 38 },
  { zone: 'school', x: 48, y: 14 },
  { zone: 'garden', x: 74, y: 32 },
  { zone: 'factory', x: 71, y: 59 },
  { zone: 'studio', x: 25, y: 59 },
  { zone: 'gallery', x: 20, y: 33 },
]

export function minimapPoints(state: SaveState): { x: number; y: number; locked: boolean }[] {
  return positions.map(({ zone, x, y }) => ({ x, y, locked: !isUnlocked(state, zone) }))
}

export function MiniMap() {
  const state = useGame((store) => store.state)
  return (
    <figure className="hud-chip hud-map" id="world-minimap">
      <svg viewBox="0 0 96 76" aria-hidden="true">
        <rect x="1" y="1" width="94" height="74" rx="16" fill="var(--leaf)" />
        <circle cx="48" cy="38" r="23" fill="var(--cream)" />
        {minimapPoints(state).map(({ x, y, locked }) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="6" fill={locked ? 'var(--cream)' : 'var(--sun)'} stroke="var(--ink)" strokeWidth="2" />
            {locked && <path d={`M${x - 2} ${y - 2}l4 4m0 -4l-4 4`} stroke="var(--ink)" strokeWidth="1.5" />}
          </g>
        ))}
      </svg>
      <figcaption>{COPY['hud.map']}</figcaption>
    </figure>
  )
}
