import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'

export function Pause() {
  const closePanel = useSession((session) => session.closePanel)
  return (
    <PanelShell title={COPY['pause.title']} className="notice-card" icon="pause">
      <Button className="menu-arrow-action" onClick={closePanel}>
        <NotebookIcon name="arrow" />{COPY['pause.resume']}
      </Button>
    </PanelShell>
  )
}
