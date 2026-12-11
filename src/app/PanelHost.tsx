import type { ComponentType } from 'react'
import { useSession } from '../game/session'
import type { PanelId } from '../game/types'

const panels: Partial<Record<PanelId, ComponentType>> = {}

export function PanelHost() {
  const panel = useSession((session) => session.panel)
  const Panel = panel && panels[panel]
  return Panel ? <Panel /> : null
}
