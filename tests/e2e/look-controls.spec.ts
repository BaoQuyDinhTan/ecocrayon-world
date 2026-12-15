import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { galleryReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'

test.describe.configure({ timeout: 120_000 })
test.use({ trace: 'off' })

const locked = (page: Page) => page.evaluate(() => document.pointerLockElement?.tagName === 'CANVAS')
const yaw = (page: Page) => page.evaluate(() => window.__ECOCRAYON__?.cameraYaw() ?? 0)

async function scenePoint(page: Page) {
  const box = await page.locator('canvas').boundingBox()
  if (!box) throw new Error('canvas missing')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function dragScene(page: Page, dx: number) {
  const point = await scenePoint(page)
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + dx, point.y + 12, { steps: 10 })
  await page.mouse.up()
}

test.describe('default mouse-look lifecycle', () => {
  test('captures a returning free-look player, rotates without buttons, releases on Escape and resumes only by gesture', async ({ page }) => {
    await seedSave(page, galleryReadySave(), { camera: 'preserve' })
    await page.goto('/')
    await page.getByRole('button', { name: COPY['title.continue'] }).click()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    const status = page.locator('.hud-camera-status')

    // The trusted Continue gesture attempts capture once the canvas is ready.
    await expect.poll(() => locked(page), { message: 'expected pointer lock from Continue' }).toBe(true)
    await expect(status).toHaveAttribute('data-status', 'locked')
    await expect(status).toContainText(COPY['controls.captureLocked'])
    expect(await page.evaluate(() => document.pointerLockElement?.tagName ?? null)).toBe('CANVAS')

    // Once locked, mouse motion alone changes the orbit; no button is held.
    const before = await yaw(page)
    const point = await scenePoint(page)
    await page.mouse.move(point.x, point.y)
    await page.mouse.move(point.x + 130, point.y)
    await expect.poll(async () => Math.abs((await yaw(page)) - before), {
      message: 'expected free mouse motion to turn the camera',
    }).toBeGreaterThan(0.05)

    // Escape is released by the browser, does not open Pause, and does not recapture.
    await page.keyboard.press('Escape')
    await expect.poll(() => locked(page)).toBe(false)
    await expect(status).toHaveAttribute('data-status', 'idle')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const restYaw = await yaw(page)
    await page.waitForTimeout(250)
    await page.mouse.move(point.x + 40, point.y + 20)
    await page.waitForTimeout(150)
    expect(await locked(page)).toBe(false)
    expect(Math.abs((await yaw(page)) - restYaw)).toBeLessThan(0.005)

    // An explicit scene click acquires again; drag remains available only as
    // the unlocked fallback and must not fire while capture is pending.
    await page.mouse.click(point.x, point.y)
    await expect.poll(() => locked(page)).toBe(true)
    await expect(status).toHaveAttribute('data-status', 'locked')

    // Focus loss exits capture and returns to the single-click prompt.
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await expect.poll(() => locked(page)).toBe(false)
    await expect(status).toHaveAttribute('data-status', 'idle')
    await expect(page.locator('.hud-controls')).toContainText(COPY['controls.captureIdle'])
    expect(await page.getByRole('dialog').count()).toBe(0)
  })

  test('preserves an explicitly stored drag preference across reloads and never captures', async ({ page }) => {
    const save = galleryReadySave()
    save.settings.camera = { mode: 'drag', sensitivity: 1.2 }
    await seedSave(page, save, { camera: 'preserve' })
    await page.goto('/')
    await page.getByRole('button', { name: COPY['title.continue'] }).click()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    await expect(page.locator('.hud-camera')).toHaveCount(0)
    await expect(page.locator('.hud-controls')).toContainText(COPY['controls.camera'])
    // Camera input binds inside the R3F root; wait for the first rendered frame
    // before issuing real pointer drags (no fixed sleep).
    await expect.poll(() => page.evaluate(() => window.__ECOCRAYON__?.cameraDistance() ?? 0)).toBeGreaterThan(0)

    const before = await yaw(page)
    await dragScene(page, 120)
    await expect.poll(async () => Math.abs((await yaw(page)) - before)).toBeGreaterThan(0.05)
    expect(await locked(page)).toBe(false)

    await page.reload()
    await page.getByRole('button', { name: COPY['title.continue'] }).click()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    await expect(page.locator('.hud-camera')).toHaveCount(0)
    expect(await page.evaluate(() => window.__ECOCRAYON__?.snapshot().settings.camera?.mode ?? null)).toBe('drag')
    expect(await locked(page)).toBe(false)
  })

  test('shows the unsupported prompt and keeps drag working when pointer lock is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', {
        configurable: true,
        value: undefined,
      })
    })
    await seedSave(page, galleryReadySave(), { camera: 'preserve' })
    await page.goto('/')
    await page.getByRole('button', { name: COPY['title.continue'] }).click()
    const status = page.locator('.hud-camera-status')
    await expect(status).toHaveAttribute('data-status', 'unsupported')
    await expect(status).toContainText(COPY['controls.captureUnsupported'])
    await expect(page.locator('.hud-controls .hud-drag-hint')).toBeVisible()

    const before = await yaw(page)
    await dragScene(page, 110)
    await expect.poll(async () => Math.abs((await yaw(page)) - before)).toBeGreaterThan(0.05)
    expect(await locked(page)).toBe(false)
  })

  test('captures from the trusted final tutorial button, not while tutorial buttons own input', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: COPY['title.start'] }).click()
    await page.getByLabel(COPY['avatar.name']).fill('An')
    await page.getByRole('button', { name: COPY['avatar.enter'] }).click()
    await expect(page.getByRole('button', { name: COPY['tutorial.next'] })).toBeVisible()
    expect(await locked(page)).toBe(false)

    for (let step = 0; step < 3; step += 1) {
      await page.getByRole('button', { name: COPY['tutorial.next'] }).click()
      expect(await locked(page)).toBe(false)
    }
    await page.getByRole('button', { name: COPY['tutorial.done'] }).click()
    await expect.poll(() => locked(page), { message: 'expected capture from tutorial completion' }).toBe(true)
    await expect(page.locator('.hud-camera-status')).toHaveAttribute('data-status', 'locked')
  })
})
