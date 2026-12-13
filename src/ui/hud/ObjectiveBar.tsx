import { objectiveFor } from '../../game/advance'
import { COPY } from '../../game/data/copy.vi'
import { practiceHeader } from '../../game/practice'
import { useActiveSave, useSession } from '../../game/session'
import { NotebookIcon } from '../common/NotebookIcon'

export function ObjectiveBar() {
  const state = useActiveSave()
  const mode = useSession((session) => session.mode)
  const practice = practiceHeader({ mode })
  const objective = practice === '' ? objectiveFor(state) : null
  return (
    <p className="hud-chip hud-objective" aria-live="polite" aria-atomic="true">
      <NotebookIcon name="book" />
      <span>
        <strong>{practice || `${COPY['hud.objective']}:`}</strong>
        {objective === null ? null : ` ${objective.text}`}
      </span>
    </p>
  )
}
