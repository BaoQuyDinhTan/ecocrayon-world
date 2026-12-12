import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'

export function HudActions({ mapVisible, onToggleMap }: { mapVisible: boolean; onToggleMap: () => void }) {
  const openPanel = useSession((session) => session.openPanel)
  return (
    <div className="hud-actions">
      <Button variant="plain" aria-pressed={mapVisible} onClick={onToggleMap}>
        <NotebookIcon name="map" />
        {mapVisible && <NotebookIcon name="check" className="hud-tool-check" />}
        {COPY['hud.mapToggle']}
      </Button>
      <Button variant="plain" onClick={() => openPanel('bag')}>
        <NotebookIcon name="bag" />{COPY['bag.title']}
      </Button>
      <Button variant="plain" onClick={() => openPanel('settings')}>
        <NotebookIcon name="gear" />{COPY['settings.title']}
      </Button>
      <Button variant="plain" onClick={() => openPanel('pause')}>
        <NotebookIcon name="pause" />{COPY['pause.title']}
      </Button>
    </div>
  )
}
