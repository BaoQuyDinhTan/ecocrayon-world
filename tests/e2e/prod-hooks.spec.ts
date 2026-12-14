import { expect, test } from '@playwright/test'
import { DEV_PANEL_COPY } from '../../src/game/data/copy.vi'

test('production build exposes no test hooks or dev panel', async ({ page }) => {
  await page.goto('/')
  expect(await page.evaluate(() => typeof window.__ECOCRAYON__)).toBe('undefined')
  await page.keyboard.press('Control+Shift+KeyD')
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  await expect(page.locator('.dev-panel')).toHaveCount(0)
  await expect(page.getByText(DEV_PANEL_COPY['dev.title'])).toHaveCount(0)
})
