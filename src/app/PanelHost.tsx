import type { ComponentType } from 'react'
import { useSession } from '../game/session'
import type { PanelId } from '../game/types'
import { BagPanel } from '../ui/screens/BagPanel'
import { Pause } from '../ui/screens/Pause'
import { Settings } from '../ui/screens/Settings'

const panels: Partial<Record<PanelId, ComponentType>> = {
  pause: Pause,
  settings: Settings,
  bag: BagPanel,
}

export function PanelHost() {
  const panel = useSession((session) => session.panel)
  const Panel = panel && panels[panel]
  return Panel ? <Panel /> : null
}
