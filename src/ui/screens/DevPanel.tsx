import { useEffect, useState } from 'react'
import { COPY, DEV_PANEL_COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'

export function isDevPanelAvailable(env: Readonly<Record<string, unknown>>): boolean {
  return env.VITE_TEST_HOOKS === '1'
}

export function DevPanel() {
  const [closePanel, setClosePanel] = useState<(() => void) | null>(null)

  useEffect(() => {
    let opened = false
    const releaseWorld = () => {
      if (!opened) return
      opened = false
      const session = useSession.getState()
      if (session.panel === null) session.setFrameloop('always')
    }
    const close = () => {
      releaseWorld()
      setClosePanel(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      const shortcut = event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey && event.code === 'KeyD'
      if (opened && (shortcut || event.key === 'Escape')) {
        event.preventDefault()
        close()
      } else if (shortcut) {
        const session = useSession.getState()
        if (session.panel !== null || session.frameloop === 'never') return
        event.preventDefault()
        opened = true
        session.setFrameloop('never')
        setClosePanel(() => close)
      }
    }
    const unsubscribe = useSession.subscribe((session) => {
      if (opened && session.panel !== null) close()
    })

    // Claim Escape before WorldScreen's ordinary Pause handler.
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      unsubscribe()
      releaseWorld()
    }
  }, [])

  return closePanel ? <SaveSnapshot onClose={closePanel} /> : null
}

function SaveSnapshot({ onClose }: { onClose: () => void }) {
  const save = useGame((store) => store.state)
  return (
    <PanelShell title={DEV_PANEL_COPY['dev.title']}>
      <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(save, null, 2)}</pre>
      <Button onClick={onClose}>{COPY['panel.close']}</Button>
    </PanelShell>
  )
}
