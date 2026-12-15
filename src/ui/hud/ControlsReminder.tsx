import { COPY } from '../../game/data/copy.vi'
import { NotebookIcon } from '../common/NotebookIcon'

type CameraStatus = 'idle' | 'pending' | 'locked' | 'failed' | 'unsupported'

const escapeKeycap = 'Esc'

function DragHint() {
  return <span className="hud-drag-hint"><NotebookIcon name="mouse" />{COPY['controls.camera']}</span>
}

export function ControlsReminder({ freeLook, cameraStatus, onCapture }: {
  freeLook: boolean
  cameraStatus: CameraStatus
  onCapture: () => void
}) {
  return (
    <ul className="hud-chip hud-controls" aria-label={COPY['hud.controls']}>
      <li>
        {COPY['controls.move']} <kbd className="hud-keycap">{COPY['controls.key.move']}</kbd> {COPY['controls.moveAlternative']}{' '}
        <kbd className="hud-keycap" aria-hidden="true">↑ ← ↓ →</kbd>
      </li>
      <li>{COPY['controls.run']} <kbd className="hud-keycap">{COPY['controls.key.run']}</kbd></li>
      <li>{COPY['controls.interact']} <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd></li>
      {!freeLook && <li><DragHint /></li>}
      {freeLook && <li className="hud-camera">
        {cameraStatus === 'idle' && (
          <span className="hud-camera-hint">{COPY['controls.captureIdle']}</span>
        )}
        {(cameraStatus === 'failed' || cameraStatus === 'unsupported') && <DragHint />}
        <span className="hud-camera-status" data-status={cameraStatus} role="status" aria-live="polite" aria-atomic="true">
          {cameraStatus === 'pending' && COPY['controls.capturePending']}
          {cameraStatus === 'locked' && (
            <>
              <NotebookIcon name="mouse" />
              <kbd className="hud-keycap" aria-hidden="true">{escapeKeycap}</kbd>
              <span>{COPY['controls.captureLocked']}</span>
            </>
          )}
          {cameraStatus === 'failed' && COPY['controls.captureFailed']}
          {cameraStatus === 'unsupported' && COPY['controls.captureUnsupported']}
        </span>
        {(cameraStatus === 'idle' || cameraStatus === 'failed') && (
          <button type="button" data-variant="accent" onClick={onCapture}>
            <NotebookIcon name="mouse" />{COPY['controls.capture']}
          </button>
        )}
      </li>}
    </ul>
  )
}
