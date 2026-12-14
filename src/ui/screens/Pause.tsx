import { COPY } from '../../game/data/copy.vi'
import { useActiveSave, useSession } from '../../game/session'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'

export function Pause() {
  const save = useActiveSave()
  const closePanel = useSession((session) => session.closePanel)
  const openPanel = useSession((session) => session.openPanel)

  return (
    <PanelShell title={COPY['pause.title']} className="notice-card" icon="pause">
      <div className="pause-actions">
        <Button className="menu-arrow-action" onClick={closePanel}>
          <NotebookIcon name="arrow" />{COPY['pause.resume']}
        </Button>
        <Button className="menu-arrow-action" variant="plain" onClick={() => openPanel('achievements')}>
          <NotebookIcon name="palette" />{COPY['pause.achievements']}
        </Button>
        {save.flags.certificateAt !== null && (
          <Button className="menu-arrow-action" variant="plain" onClick={() => openPanel('certificate')}>
            <NotebookIcon name="star" />{COPY['pause.certificate']}
          </Button>
        )}
        <Button className="menu-arrow-action" variant="plain" onClick={() => openPanel('credits')}>
          <NotebookIcon name="book" />{COPY['pause.credits']}
        </Button>
      </div>
    </PanelShell>
  )
}
