import { useState } from 'react'
import {
  CAMERA_MODES,
  CAMERA_SENSITIVITY_MAX,
  CAMERA_SENSITIVITY_MIN,
  CAMERA_SENSITIVITY_STEP,
  DEFAULT_CAMERA_SETTINGS,
  formatCameraSensitivity,
} from '../../game/cameraSettings'
import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import type { CameraSettings, SaveState } from '../../game/types'
import { clampVolume } from '../../lib/audio'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'

export function Settings() {
  const settings = useGame((store) => store.state.settings)
  const closePanel = useSession((session) => session.closePanel)
  const [confirming, setConfirming] = useState(false)
  const camera = settings.camera ?? DEFAULT_CAMERA_SETTINGS

  function updateSettings(change: Partial<SaveState['settings']>) {
    useGame.getState().setSave((save) => ({ ...save, settings: { ...save.settings, ...change } }))
  }

  function updateCamera(change: Partial<CameraSettings>) {
    updateSettings({ camera: { ...camera, ...change } })
  }

  function restartAdventure() {
    useGame.getState().restartAdventure()
    useSession.getState().resetWorld()
    closePanel()
  }

  return (
    <PanelShell title={COPY['settings.title']}>
      <label className="panel-control">
        <input type="checkbox" checked={settings.muted} onChange={(event) => updateSettings({ muted: event.currentTarget.checked })} />
        {COPY['settings.mute']}
      </label>
      <label className="panel-control panel-volume">
        <span>{COPY['settings.volume']}</span>
        <input
          type="range" min={0} max={1} step={0.05} value={clampVolume(settings.volume)}
          onChange={(event) => updateSettings({ volume: clampVolume(event.currentTarget.valueAsNumber) })}
        />
        <span aria-hidden="true">{Math.round(clampVolume(settings.volume) * 100)}%</span>
      </label>
      <label className="panel-control">
        <input type="checkbox" checked={settings.reducedMotion} onChange={(event) => updateSettings({ reducedMotion: event.currentTarget.checked })} />
        {COPY['settings.reducedMotion']}
      </label>
      <fieldset className="panel-camera">
        <legend>{COPY['settings.cameraMode']}</legend>
        {CAMERA_MODES.map((mode) => (
          <label className="panel-control" key={mode}>
            <input
              type="radio"
              name="camera-mode"
              value={mode}
              aria-label={COPY[mode === 'drag' ? 'settings.cameraDrag' : 'settings.cameraFreeLook']}
              checked={camera.mode === mode}
              onChange={() => updateCamera({ mode })}
            />
            {COPY[mode === 'drag' ? 'settings.cameraDrag' : 'settings.cameraFreeLook']}
          </label>
        ))}
      </fieldset>
      <label className="panel-control panel-volume">
        <span>{COPY['settings.cameraSensitivity']}</span>
        <input
          type="range"
          aria-label={COPY['settings.cameraSensitivity']}
          min={CAMERA_SENSITIVITY_MIN}
          max={CAMERA_SENSITIVITY_MAX}
          step={CAMERA_SENSITIVITY_STEP}
          value={camera.sensitivity}
          onChange={(event) => {
            const sensitivity = event.currentTarget.valueAsNumber
            if (Number.isFinite(sensitivity)) updateCamera({ sensitivity })
          }}
        />
        <span aria-hidden="true">{formatCameraSensitivity(camera.sensitivity)}</span>
      </label>
      {confirming && <p id="reset-question" role="status">{COPY['settings.resetQuestion']}</p>}
      <div className="panel-actions">
        <Button variant="plain" onClick={() => setConfirming(!confirming)}>
          {COPY[confirming ? 'settings.cancel' : 'settings.reset']}
        </Button>
        {confirming && <Button aria-describedby="reset-question" onClick={restartAdventure}>{COPY['settings.confirm']}</Button>}
        <Button variant={confirming ? 'plain' : 'accent'} onClick={closePanel}>{COPY['panel.close']}</Button>
      </div>
    </PanelShell>
  )
}
