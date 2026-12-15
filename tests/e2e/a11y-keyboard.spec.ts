import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { studioReadySave, gardenReadySave, galleryReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo } from './helpers/walk'

test.describe.configure({ timeout: 180_000 })

async function boot(page: Page, save: ReturnType<typeof studioReadySave>) {
  await seedSave(page, save)
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}

async function focusIsInside(page: Page, dialogSelector = '[role="dialog"]') {
  return page.evaluate((selector) => {
    const dialog = document.querySelector<HTMLElement>(selector)
    return dialog !== null && dialog.contains(document.activeElement)
  }, dialogSelector)
}

async function focusedOutline(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement
    if (!(element instanceof HTMLElement)) return null
    const style = getComputedStyle(element)
    return { style: style.outlineStyle, width: style.outlineWidth }
  })
}

test('keyboard-only school keeps focus trapped and live objective', async ({ page }) => {
  await boot(page, gardenReadySave())
  await expect(page.locator('.hud-objective')).toHaveAttribute('aria-live', 'polite')

  await walkAndInteract(
    page,
    { x: 0, z: -14.5 },
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage: { x: 0, z: -13 } },
  )
  const choice = page.getByRole('dialog')
  await expect(choice).toHaveAccessibleName(COPY['practice.title'])
  await expect(choice.getByRole('button', { name: COPY['practice.normal'] })).toBeVisible()
  await choice.getByRole('button', { name: COPY['practice.normal'] }).press('Enter')

  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName(COPY['school.title'])
  const outline = await focusedOutline(page)
  expect(outline?.style).not.toBe('none')
  expect(outline?.width).toBe('3px')

  for (let press = 0; press < 8; press += 1) {
    await page.keyboard.press('Tab')
    expect(await focusIsInside(page)).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
})

test('keyboard-only studio stamps and saves', async ({ page }) => {
  await boot(page, studioReadySave())
  await walkTo(page, { x: 0, z: 0 })
  await walkAndInteract(
    page,
    { x: -14, z: 12 },
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage: { x: -14, z: 9.5 } },
  )
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName(COPY['studio.title'])
  const canvas = dialog.getByLabel(COPY['studio.canvas'])
  await canvas.focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  const save = dialog.getByRole('button', { name: COPY['studio.save'] })
  await expect(save).toBeEnabled()
  await save.press('Enter')
  await expect(dialog.getByRole('status')).toHaveText(COPY['studio.saved'])
  await expect.poll(async () => page.evaluate(() => window.__ECOCRAYON__?.chapter() ?? null)).toBe('gallery')
})

test('keyboard-only gallery hangs and opens the certificate', async ({ page }) => {
  await boot(page, galleryReadySave())
  await walkAndInteract(
    page,
    { x: -13, z: -1.1 },
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage: { x: -10, z: -3 } },
  )
  const gallery = page.getByRole('dialog')
  await expect(gallery).toHaveAccessibleName(COPY['gallery.title'])
  const title = gallery.getByLabel(COPY['gallery.titleLabel'])
  await title.focus()
  await title.fill('Khu vườn của em')
  await gallery.getByRole('button', { name: COPY['gallery.hang'] }).press('Enter')
  await expect.poll(async () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().rewards.stars ?? null)).toBe(18)
  const certificate = gallery.getByRole('button', { name: COPY['gallery.viewCertificate'] })
  await certificate.press('Enter')
  const cert = page.getByRole('dialog')
  await expect(cert).toHaveAccessibleName(COPY['certificate.title'])
  await expect(cert.locator('time')).toBeVisible()
  await cert.getByRole('button', { name: COPY['panel.close'] }).press('Enter')
  await expect.poll(async () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().flags.certificateSeen ?? null)).toBe(true)
})

test('every visible button has a text or aria label', async ({ page }) => {
  await boot(page, galleryReadySave())
  await page.getByRole('button', { name: COPY['pause.title'] }).click()
  const pause = page.getByRole('dialog')
  await pause.getByRole('button', { name: COPY['pause.achievements'] }).click()
  const dialog = page.getByRole('dialog')
  const unnamed = await dialog.evaluate((element) => Array.from(element.querySelectorAll('button'))
    .filter((button) => (button.textContent?.trim() ?? '') === '' && (button.getAttribute('aria-label') ?? '') === '')
    .map((button) => button.outerHTML))
  expect(unnamed).toEqual([])
})
