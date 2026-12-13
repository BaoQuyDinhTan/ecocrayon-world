import type { Page } from '@playwright/test'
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
export async function seedSave(page: Page, save: SaveState): Promise<void> {
  const envelope = { state: save, version: 1 } as const
  await page.addInitScript((value) => {
    if (window.localStorage.getItem('ecocrayon-save') === null) {
      window.localStorage.setItem('ecocrayon-save', JSON.stringify(value))
    }
  }, envelope)
}
