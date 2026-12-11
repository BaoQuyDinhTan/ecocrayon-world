import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'

export function Pause() {
  const closePanel = useSession((session) => session.closePanel)
  return (
    <PanelShell title={COPY['pause.title']}>
      <Button onClick={closePanel}>{COPY['pause.resume']}</Button>
    </PanelShell>
  )
}
