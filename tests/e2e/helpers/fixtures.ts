import type { Page } from '@playwright/test'
import { PAINTING_KEY } from '../../../src/game/paintings'
import type { SaveState } from '../../../src/game/types'

/**
 * Seed a valid current-version save before the app boots. The envelope is the
 * exact `{ state, version: 1 }` shape the Zustand adapter validates. Segment
 * specs may use this; the full-journey spec never does.
 *
 * The init script runs again on every navigation, including reloads. Seed only
 * when the key is absent so a recovery test observes the save the app persisted
 * after its real interactions instead of the original fixture.
 */
export async function seedSave(
  page: Page,
  save: SaveState,
  options: { camera?: 'drag' | 'preserve' } = {},
): Promise<SaveState> {
  // Legacy drag-based navigation helpers opt into drag explicitly so they do
  // not exercise the free-look default. Tests that verify the default or the
  // pointer-lock lifecycle pass `preserve` to keep the save's real settings.
  const camera = options.camera ?? 'drag'
  const seeded = camera === 'preserve'
    ? save
    : {
        ...save,
        settings: {
          ...save.settings,
          camera: { mode: camera, sensitivity: save.settings.camera?.sensitivity ?? 1 },
        },
      }
  const envelope = { state: seeded, version: 1 } as const
  await page.addInitScript((value) => {
    if (window.localStorage.getItem('ecocrayon-save') === null) {
      window.localStorage.setItem('ecocrayon-save', JSON.stringify(value))
    }
  }, envelope)
  return seeded
}

/**
 * Seed the companion painting-image map before the app boots. Gallery fixtures
 * keep metadata ids stable; an image is optional for logic but makes the
 * player's frame render a real picture in browser assertions.
 */
export async function seedPaintingImages(page: Page, images: Record<string, string>): Promise<void> {
  await page.addInitScript(({ key, value }) => {
    if (window.localStorage.getItem(key) === null) {
      window.localStorage.setItem(key, JSON.stringify(value))
    }
  }, { key: PAINTING_KEY, value: images })
}
