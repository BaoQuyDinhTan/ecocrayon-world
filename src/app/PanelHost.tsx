import type { ReactNode } from 'react'
import { enterFactoryFromVillage } from '../engine/factory/enterFactory'
import { getPlayerPose } from '../engine/player/pose'
import { COPY } from '../game/data/copy.vi'
import { isPanelZone } from '../game/data/zones'
import { useSession } from '../game/session'
import { useGame } from '../game/store'
import type { PanelId, ZoneId } from '../game/types'
import { entryFor } from '../game/world'
import { Button } from '../ui/common/Button'
import { NotebookIcon } from '../ui/common/NotebookIcon'
import { PanelShell } from '../ui/common/PanelShell'
import { Achievements } from '../ui/screens/Achievements'
import { BagPanel } from '../ui/screens/BagPanel'
import { Certificate } from '../ui/screens/Certificate'
import { Credits } from '../ui/screens/Credits'
import { Pause } from '../ui/screens/Pause'
import { PracticeChoice } from '../ui/screens/PracticeChoice'
import { Settings } from '../ui/screens/Settings'
import { GalleryPanel } from '../ui/zones/GalleryPanel'
import { SchoolPanel } from '../ui/zones/SchoolPanel'
import { StudioPanel } from '../ui/zones/StudioPanel'
import { exitPracticeToWorld } from './practiceExit'

function getWorldFocus() {
  return document.getElementById('world-heading')
}

/** One practice-aware close path shared by every zone panel. */
function closeZonePanel() {
  const session = useSession.getState()
  if (session.mode === 'practice') {
    exitPracticeToWorld()
    return
  }
  session.closePanel()
}

/** Screen panels over the world close without leaving the current mode. */
function closeScreenPanel() {
  useSession.getState().closePanel()
}

const panels: Partial<Record<PanelId, () => ReactNode>> = {
  pause: () => <Pause />,
  settings: () => <Settings />,
  bag: () => <BagPanel />,
  school: () => <SchoolPanel onClose={closeZonePanel} getReturnFocus={getWorldFocus} />,
  studio: () => <StudioPanel onClose={closeZonePanel} getReturnFocus={getWorldFocus} />,
  gallery: () => <GalleryPanel onClose={closeZonePanel} getReturnFocus={getWorldFocus} />,
  achievements: () => <Achievements onClose={closeScreenPanel} getReturnFocus={getWorldFocus} />,
  certificate: () => <Certificate onClose={closeScreenPanel} getReturnFocus={getWorldFocus} />,
  credits: () => <Credits onClose={closeScreenPanel} getReturnFocus={getWorldFocus} />,
}

/** Non-walk panel zones open a dialog; scene zones never do. */
function panelFor(zone: ZoneId): PanelId | null {
  if (entryFor(zone) === 'walk') return null
  if (isPanelZone(zone)) return zone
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
          if (practicePrompt === 'factory') enterFactoryFromVillage()
          else openZonePanel(practicePrompt)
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
