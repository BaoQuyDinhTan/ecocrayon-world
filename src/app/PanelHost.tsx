import type { ComponentType } from 'react'
import { COPY } from '../game/data/copy.vi'
import { useSession } from '../game/session'
import type { PanelId } from '../game/types'
import { Button } from '../ui/common/Button'
import { NotebookIcon } from '../ui/common/NotebookIcon'
import { PanelShell } from '../ui/common/PanelShell'
import { BagPanel } from '../ui/screens/BagPanel'
import { Pause } from '../ui/screens/Pause'
import { Settings } from '../ui/screens/Settings'

const panels: Partial<Record<PanelId, ComponentType>> = {
  pause: Pause,
  settings: Settings,
  bag: BagPanel,
}

function getWorldFocus() {
  return document.getElementById('world-heading')
}

export function PanelHost() {
  const panel = useSession((session) => session.panel)
  const closePanel = useSession((session) => session.closePanel)
  if (panel === null) return null

  const Panel = Object.hasOwn(panels, panel) ? panels[panel] : undefined
  if (Panel) return <Panel />

  const school = panel === 'school'
  return (
    <PanelShell
      title={school ? COPY['school.title'] : COPY['panel.unavailable']}
      className="notice-card"
      icon={school ? 'book' : 'compass'}
      getReturnFocus={getWorldFocus}
    >
      <p>{school ? COPY['school.unavailable'] : COPY['panel.unavailableMessage']}</p>
      <Button
        className="menu-arrow-action"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.repeat) event.preventDefault()
        }}
        onClick={closePanel}
      >
        <NotebookIcon name="arrow" />{COPY['panel.returnToVillage']}
      </Button>
    </PanelShell>
  )
}
