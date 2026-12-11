import { COPY } from '../../game/data/copy.vi'

export function ObjectiveBar() {
  return (
    <p className="hud-chip hud-objective" aria-live="polite" aria-atomic="true">
      <strong>{COPY['hud.objective']}:</strong> {COPY['hud.explore']}
    </p>
  )
}
