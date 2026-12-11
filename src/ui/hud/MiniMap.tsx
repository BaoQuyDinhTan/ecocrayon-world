import { COPY } from '../../game/data/copy.vi'

export function MiniMap() {
  return (
    <figure className="hud-chip hud-map">
      <svg viewBox="0 0 96 76" aria-hidden="true">
        <rect x="1" y="1" width="94" height="74" rx="16" fill="var(--leaf)" />
        <circle cx="48" cy="38" r="23" fill="var(--cream)" />
        <circle cx="48" cy="38" r="7" fill="var(--carrot)" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <figcaption>{COPY['hud.map']}</figcaption>
    </figure>
  )
}
