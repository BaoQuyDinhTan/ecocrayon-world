import { COPY } from '../../game/data/copy.vi'

type CameraStatus = 'idle' | 'pending' | 'locked' | 'failed' | 'unsupported'

export function ControlsReminder({ freeLook, cameraStatus, onCapture }: {
  freeLook: boolean
  cameraStatus: CameraStatus
  onCapture: () => void
}) {
  return (
    <ul className="hud-chip hud-controls" aria-label={COPY['hud.controls']}>
      <li>
        {COPY['controls.move']} <kbd className="hud-keycap">{COPY['controls.key.move']}</kbd> {COPY['controls.moveAlternative']}
      </li>
      <li>{COPY['controls.run']} <kbd className="hud-keycap">{COPY['controls.key.run']}</kbd></li>
      {(!freeLook || cameraStatus === 'idle') && <li>{COPY['controls.camera']}</li>}
      <li>{COPY['controls.interact']} <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd></li>
      {freeLook && <li className="hud-camera">
        <span role="status" aria-live="polite">
          {cameraStatus === 'pending' && COPY['controls.capturePending']}
          {cameraStatus === 'locked' && COPY['controls.captureLocked']}
          {cameraStatus === 'failed' && COPY['controls.captureFailed']}
          {cameraStatus === 'unsupported' && COPY['controls.captureUnsupported']}
        </span>
        {(cameraStatus === 'idle' || cameraStatus === 'failed') && (
          <button type="button" onClick={onCapture}>{COPY['controls.capture']}</button>
        )}
      </li>}
    </ul>
  )
}
