import type { ReactNode } from 'react'
import { getPlayerPose, setPlayerPose } from '../engine/player/pose'
import { COPY } from '../game/data/copy.vi'
import { isPanelZone } from '../game/data/zones'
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
import { SchoolPanel } from '../ui/zones/SchoolPanel'

function getWorldFocus() {
  return document.getElementById('world-heading')
}

/** Practice exit restores the pre-entry ground pose before the panel unmounts. */
function closeSchoolPanel() {
  const session = useSession.getState()
  if (session.mode === 'practice') {
    const returned = session.exitPractice()
    if (returned !== null) {
      setPlayerPose({ ...getPlayerPose(), x: returned.position.x, z: returned.position.z })
    }
    return
  }
  session.closePanel()
}

const panels: Partial<Record<PanelId, () => ReactNode>> = {
  pause: () => <Pause />,
  settings: () => <Settings />,
  bag: () => <BagPanel />,
  school: () => <SchoolPanel onClose={closeSchoolPanel} getReturnFocus={getWorldFocus} />,
}

/** Non-walk zones open a panel on normal or practice entry. */
function panelFor(zone: ZoneId): PanelId | null {
  if (entryFor(zone) === 'walk') return null
  if (isPanelZone(zone)) return zone
  // The factory interior lands in Stage 4; keep its existing placeholder.
  if (zone === 'factory') return 'factory'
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

  const renderPanel = Object.hasOwn(panels, panel) ? panels[panel] : undefined
  if (renderPanel) return renderPanel()

  return (
    <PanelShell
      title={COPY['panel.unavailable']}
      className="notice-card"
      icon="compass"
      getReturnFocus={getWorldFocus}
    >
      <p>{COPY['panel.unavailableMessage']}</p>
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
