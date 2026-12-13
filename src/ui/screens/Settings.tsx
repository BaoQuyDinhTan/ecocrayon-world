import { useId, useRef, useState, type KeyboardEvent } from 'react'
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
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'

const TABS = ['look', 'sound', 'game'] as const
type SettingsTab = (typeof TABS)[number]

const TAB_COPY: Record<SettingsTab, keyof typeof COPY> = {
  look: 'settings.cameraMode',
  sound: 'settings.tabSound',
  game: 'settings.tabGame',
}

function wrapTab(index: number): SettingsTab {
  return TABS[(index + TABS.length) % TABS.length] ?? 'look'
}

export function Settings() {
  const settings = useGame((store) => store.state.settings)
  const closePanel = useSession((session) => session.closePanel)
  const [confirming, setConfirming] = useState(false)
  const [tab, setTab] = useState<SettingsTab>('look')
  const baseId = useId()
  const tabRefs = useRef<Partial<Record<SettingsTab, HTMLButtonElement | null>>>({})
  const camera = settings.camera ?? DEFAULT_CAMERA_SETTINGS

  const tabId = (id: SettingsTab) => `${baseId}-${id}-tab`
  const panelId = (id: SettingsTab) => `${baseId}-${id}-panel`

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

  function selectTab(next: SettingsTab) {
    setTab(next)
    if (next !== 'game') setConfirming(false)
    tabRefs.current[next]?.focus()
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: SettingsTab
    switch (event.key) {
      case 'ArrowRight':
        next = wrapTab(index + 1)
        break
      case 'ArrowLeft':
        next = wrapTab(index - 1)
        break
      case 'Home':
        next = 'look'
        break
      case 'End':
        next = 'game'
        break
      default:
        return
    }
    event.preventDefault()
    selectTab(next)
  }

  return (
    <PanelShell title={COPY['settings.title']}>
      <div className="settings-tabs" role="tablist" aria-label={COPY['settings.title']}>
        {TABS.map((id, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={tabId(id)}
            aria-selected={tab === id}
            aria-controls={panelId(id)}
            tabIndex={tab === id ? 0 : -1}
            className="settings-tab"
            ref={(element) => { tabRefs.current[id] = element }}
            onClick={() => selectTab(id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {COPY[TAB_COPY[id]]}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={panelId('look')}
        aria-labelledby={tabId('look')}
        hidden={tab !== 'look'}
        className="settings-panel"
      >
        <fieldset className="settings-camera">
          <legend className="settings-legend">{COPY['settings.cameraMode']}</legend>
          <div className="settings-cards">
            {CAMERA_MODES.map((mode) => {
              const label = COPY[mode === 'drag' ? 'settings.cameraDrag' : 'settings.cameraFreeLook']
              return (
                <label className="settings-card" key={mode}>
                  <input
                    type="radio"
                    className="settings-radio"
                    name="camera-mode"
                    value={mode}
                    aria-label={label}
                    checked={camera.mode === mode}
                    onChange={() => updateCamera({ mode })}
                  />
                  <NotebookIcon name={mode === 'drag' ? 'mouse' : 'compass'} />
                  <span>{label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
        <label className="settings-field">
          <span className="settings-field-head">
            <span>{COPY['settings.cameraSensitivity']}</span>
            <span aria-hidden="true">{formatCameraSensitivity(camera.sensitivity)}</span>
          </span>
          <input
            className="settings-range"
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
        </label>
      </div>

      <div
        role="tabpanel"
        id={panelId('sound')}
        aria-labelledby={tabId('sound')}
        hidden={tab !== 'sound'}
        className="settings-panel"
      >
        <label className="settings-row">
          <span>{COPY['settings.mute']}</span>
          <input
            type="checkbox"
            className="settings-switch"
            checked={settings.muted}
            onChange={(event) => updateSettings({ muted: event.currentTarget.checked })}
          />
        </label>
        <label className="settings-field">
          <span className="settings-field-head">
            <span>{COPY['settings.volume']}</span>
            <span aria-hidden="true">{Math.round(clampVolume(settings.volume) * 100)}%</span>
          </span>
          <input
            className="settings-range"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={clampVolume(settings.volume)}
            onChange={(event) => updateSettings({ volume: clampVolume(event.currentTarget.valueAsNumber) })}
          />
        </label>
      </div>

      <div
        role="tabpanel"
        id={panelId('game')}
        aria-labelledby={tabId('game')}
        hidden={tab !== 'game'}
        className="settings-panel"
      >
        <label className="settings-row">
          <span>{COPY['settings.reducedMotion']}</span>
          <input
            type="checkbox"
            className="settings-switch"
            checked={settings.reducedMotion}
            onChange={(event) => updateSettings({ reducedMotion: event.currentTarget.checked })}
          />
        </label>
        {confirming && <p id="reset-question" role="status">{COPY['settings.resetQuestion']}</p>}
        <div className="settings-restart">
          <Button variant="plain" onClick={() => setConfirming(!confirming)}>
            {COPY[confirming ? 'settings.cancel' : 'settings.reset']}
          </Button>
          {confirming && <Button aria-describedby="reset-question" onClick={restartAdventure}>{COPY['settings.confirm']}</Button>}
        </div>
      </div>

      <div className="settings-actions">
        <Button variant={confirming ? 'plain' : 'accent'} onClick={closePanel}>{COPY['panel.close']}</Button>
      </div>
    </PanelShell>
  )
}
