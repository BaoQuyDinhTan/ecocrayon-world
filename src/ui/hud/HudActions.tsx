import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { Button } from '../common/Button'

export function HudActions({ mapVisible, onToggleMap }: { mapVisible: boolean; onToggleMap: () => void }) {
  const openPanel = useSession((session) => session.openPanel)
  return (
    <div className="hud-actions">
      <Button variant="plain" aria-pressed={mapVisible} onClick={onToggleMap}>{COPY['hud.mapToggle']}</Button>
      <Button variant="plain" onClick={() => openPanel('bag')}>{COPY['bag.title']}</Button>
      <Button variant="plain" onClick={() => openPanel('settings')}>{COPY['settings.title']}</Button>
      <Button variant="plain" onClick={() => openPanel('pause')}>{COPY['pause.title']}</Button>
    </div>
  )
}
