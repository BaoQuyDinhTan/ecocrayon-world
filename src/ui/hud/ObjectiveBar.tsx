import { COPY } from '../../game/data/copy.vi'
import { NotebookIcon } from '../common/NotebookIcon'

export function ObjectiveBar() {
  return (
    <p className="hud-chip hud-objective" aria-live="polite" aria-atomic="true">
      <NotebookIcon name="book" />
      <span><strong>{COPY['hud.objective']}:</strong> {COPY['hud.explore']}</span>
    </p>
  )
}
