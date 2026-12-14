import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_SPAWN } from '../../src/game/factory'
import { enterZone } from '../../src/game/world'
import { sceneCameraKeepInside } from '../../src/engine/camera/cameraBlockers'
import { pointInVolume, CAMERA_RADIUS } from '../../src/engine/camera/cameraVolume'
import { ZONE_ANCHORS } from '../../src/engine/worldLayout'
import { factoryReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { collectConsoleErrors } from './helpers/console'
import { walkTo } from './helpers/walk'

test.describe.configure({ timeout: 300_000 })
test.use({ trace: 'off' })

const consoleErrors: string[] = []
test.beforeEach(({ page }) => {
  consoleErrors.length = 0
  collectConsoleErrors(page, consoleErrors)
})
test.afterEach(() => expect(consoleErrors).toEqual([]))

function stagedFactory() {
  return enterZone(factoryReadySave(), 'factory', ZONE_ANCHORS.factory, FACTORY_SPAWN)
}

async function continueFactory(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
}

async function dragOrbit(page: Page, dx: number, dy: number) {
  const box = await page.locator('canvas').boundingBox()
  if (!box) throw new Error('canvas missing')
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + dx, cy + dy, { steps: 12 })
  await page.mouse.up()
}

async function expectInsideRoom(page: Page) {
  const pose = await page.evaluate(() => window.__ECOCRAYON__?.cameraPosition() ?? null)
  expect(pose).not.toBeNull()
  const room = sceneCameraKeepInside('factory')
  expect(room).not.toBeNull()
  expect(pointInVolume(pose!, room!, CAMERA_RADIUS - 1e-3), JSON.stringify({ pose, room })).toBe(true)
  const distance = await page.evaluate(() => window.__ECOCRAYON__?.cameraDistance() ?? NaN)
  expect(Number.isFinite(distance)).toBe(true)
  expect(distance).toBeLessThanOrEqual(6.001)
}

test.describe('camera enclosure', () => {
  test('stays inside the factory through a continuous 360-degree orbit', async ({ page }) => {
    await seedSave(page, stagedFactory())
    await continueFactory(page)
    await expect.poll(() => page.evaluate(() => window.__ECOCRAYON__?.cameraDistance() ?? 0), {
      message: 'expected the camera rig to publish its first frame',
    }).toBeGreaterThan(0)
    await expectInsideRoom(page)

    for (let quarter = 0; quarter < 4; quarter += 1) {
      await dragOrbit(page, 470, 0)
      await expectInsideRoom(page)
    }
    await dragOrbit(page, 0, -220)
    await expectInsideRoom(page)
    await dragOrbit(page, 0, 420)
    await expectInsideRoom(page)
  })

  test('stays inside at representative interior positions and both pitch extremes', async ({ page }) => {
    await seedSave(page, stagedFactory())
    await continueFactory(page)

    for (const point of [{ x: 0, z: 2 }, { x: 5, z: 0 }, { x: -5, z: 0 }, { x: 0, z: -2 }]) {
      await walkTo(page, point)
      await expectInsideRoom(page)
      await dragOrbit(page, 420, 0)
      await expectInsideRoom(page)
      await dragOrbit(page, 0, -260)
      await expectInsideRoom(page)
      await dragOrbit(page, 0, 520)
      await expectInsideRoom(page)
    }
  })
})
