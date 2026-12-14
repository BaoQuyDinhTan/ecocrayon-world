import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { COPY, DEV_PANEL_COPY } from '../../src/game/data/copy.vi'
import { initialSave } from '../../src/game/initial'
import { seedSave } from './helpers/fixtures'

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

test('production build excludes the collision debug overlay and ignores its flag', async ({ page }) => {
  const assets = join(process.cwd(), 'dist', 'assets')
  const scripts = readdirSync(assets).filter((file) => file.endsWith('.js'))
  const source = scripts.map((file) => readFileSync(join(assets, file), 'utf8')).join('\n')
  expect(source).not.toContain('collision-debug')
  expect(source).not.toContain('collisionDebug')

  await seedSave(page, { ...initialSave(), player: { name: 'Bin', preset: 0 } })
  await page.goto('/?collisionDebug=1')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.locator('#world-heading')).toBeVisible()
  await expect(page.locator('.collision-debug-legend')).toHaveCount(0)
  await expect(page.locator('[data-collision-debug]')).toHaveCount(0)
})
