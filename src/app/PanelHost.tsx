import type { ComponentType } from 'react'
import { getPlayerPose } from '../engine/player/pose'
import { COPY } from '../game/data/copy.vi'
import { useSession } from '../game/session'
import { useGame } from '../game/store'
import type { PanelId, ZoneId } from '../game/types'
import { entryFor } from '../game/world'
import { Button } from '../ui/common/Button'
import { NotebookIcon } from '../ui/common/NotebookIcon'
import { PanelShell } from '../ui/common/PanelShell'
import { BagPanel } from '../ui/screens/BagPanel'
import { Pause } from '../ui/screens/Pause'
import { PracticeChoice } from '../ui/screens/PracticeChoice'
import { Settings } from '../ui/screens/Settings'

const panels: Partial<Record<PanelId, ComponentType>> = {
  pause: Pause,
  settings: Settings,
  bag: BagPanel,
}

function getWorldFocus() {
  return document.getElementById('world-heading')
}

/** Non-walk zones open a panel on normal or practice entry. */
function panelFor(zone: ZoneId): PanelId | null {
  if (entryFor(zone) === 'walk') return null
  if (zone === 'school' || zone === 'factory' || zone === 'studio' || zone === 'gallery') return zone
  return null
}

function openZonePanel(zone: ZoneId) {
  const target = panelFor(zone)
  if (target !== null) useSession.getState().openPanel(target)
}

export function PanelHost() {
  const panel = useSession((session) => session.panel)
  const practicePrompt = useSession((session) => session.practicePrompt)
  const closePanel = useSession((session) => session.closePanel)

  if (practicePrompt !== null) {
    return (
      <PracticeChoice
        zone={practicePrompt}
        onNormal={() => {
          useSession.getState().dismissPractice()
          openZonePanel(practicePrompt)
        }}
        onPractice={() => {
          const durable = useGame.getState().state
          const pose = getPlayerPose()
          useSession.getState().enterPractice(durable, practicePrompt, {
            sceneId: durable.world.sceneId,
            position: { x: pose.x, y: 0, z: pose.z },
          })
          openZonePanel(practicePrompt)
        }}
        onDismiss={() => useSession.getState().dismissPractice()}
      />
    )
  }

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
