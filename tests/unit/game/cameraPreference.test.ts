import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMERA_SETTINGS,
  effectiveCameraSettings,
} from '../../../src/game/cameraSettings'
import { initialSave, restartSave } from '../../../src/game/initial'
import { encodeStoredSave, sanitizeStoredSave } from '../../../src/game/persist'
import { useSession } from '../../../src/game/session'

describe('camera preference migration', () => {
  it('resolves missing preferences to free-look without mutating the save', () => {
    const save = initialSave()
    expect(DEFAULT_CAMERA_SETTINGS.mode).toBe('free-look')
    expect(save.settings.camera).toBeUndefined()
    expect(effectiveCameraSettings(save.settings)).toEqual({ mode: 'free-look', sensitivity: 1 })
    expect(save.settings).not.toHaveProperty('camera')
  })

  it('preserves an explicitly stored drag preference across load and restart', () => {
    const save = initialSave()
    const drag = { ...save, settings: { ...save.settings, camera: { mode: 'drag' as const, sensitivity: 1.6 } } }
    const { raw } = encodeStoredSave({ state: drag, version: 1 })
    const loaded = sanitizeStoredSave(raw, 1)
    expect(loaded).not.toBeNull()
    expect(loaded!.settings.camera).toEqual({ mode: 'drag', sensitivity: 1.6 })
    expect(effectiveCameraSettings(loaded!.settings).mode).toBe('drag')
    const restarted = restartSave(loaded!, { name: 'Bin', preset: 1 })
    expect(restarted.settings.camera).toEqual({ mode: 'drag', sensitivity: 1.6 })
    expect(restarted.player.preset).toBe(1)
  })

  it('arms one ephemeral look-entry gesture and consumes it once', () => {
    useSession.setState(useSession.getInitialState(), true)
    expect(useSession.getState().lookEntryRequested).toBe(false)
    expect(useSession.getState().consumeLookEntry()).toBe(false)
    useSession.getState().armLookEntry()
    expect(useSession.getState().lookEntryRequested).toBe(true)
    expect(useSession.getState().consumeLookEntry()).toBe(true)
    expect(useSession.getState().lookEntryRequested).toBe(false)
    expect(useSession.getState().consumeLookEntry()).toBe(false)
    useSession.getState().armLookEntry()
    useSession.getState().resetWorld()
    expect(useSession.getState().lookEntryRequested).toBe(false)
  })
})
