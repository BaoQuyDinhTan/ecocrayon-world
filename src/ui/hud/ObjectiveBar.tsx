import { objectiveFor } from '../../game/advance'
import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import { NotebookIcon } from '../common/NotebookIcon'

export function ObjectiveBar() {
  const state = useGame((store) => store.state)
  return (
    <p className="hud-chip hud-objective" aria-live="polite" aria-atomic="true">
      <NotebookIcon name="book" />
      <span><strong>{COPY['hud.objective']}:</strong> {objectiveFor(state).text}</span>
    </p>
  )
}
