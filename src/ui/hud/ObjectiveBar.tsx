import { objectiveFor } from '../../game/advance'
import { COPY } from '../../game/data/copy.vi'
import { useActiveSave } from '../../game/session'
import { NotebookIcon } from '../common/NotebookIcon'

export function ObjectiveBar() {
  const state = useActiveSave()
  return (
    <p className="hud-chip hud-objective" aria-live="polite" aria-atomic="true">
      <NotebookIcon name="book" />
      <span><strong>{COPY['hud.objective']}:</strong> {objectiveFor(state).text}</span>
    </p>
  )
}
