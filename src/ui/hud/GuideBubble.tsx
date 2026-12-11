import { COPY } from '../../game/data/copy.vi'

export function GuideBubble() {
  return (
    <aside className="hud-chip hud-guide" aria-label={COPY['hud.guide']}>
      <span aria-hidden="true">🥕</span>
      <p>{COPY['guide.welcome']}</p>
    </aside>
  )
}
