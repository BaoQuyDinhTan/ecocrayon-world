import { expect, test, type Page } from '@playwright/test'
import { GARDEN_BED_APPROACH, GARDEN_CAN_APPROACH } from '../../src/engine/village/gardenPoints'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_STATIONS } from '../../src/game/factory'
import { FACTORY_STEP_ORDER } from '../../src/game/invariants'
import { PAINTING_KEY } from '../../src/game/paintings'
import type { SaveState } from '../../src/game/types'
import { completedSave, factoryReadySave, gardenReadySave } from '../fixtures/saves'
import { seedPaintingImages, seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo, walkToPrompt } from './helpers/walk'

test.describe.configure({ timeout: 120_000 })

const TINY_WEBP = 'data:image/webp;base64,'
  + 'UklGRnABAABXRUJQVlA4TGMBAAAvL8AIADfCoG0kR6MnV/kjuX7/k6HBNLJtJx+LRKFQmf7LSBJHHS/dex23jeRIvT4J/9unyz+eTcDdVXdXzX9MXSWJjJpIEokokUgSSkghhSRKQDAFFFCQgkSlgKgQJColA5WoQAYyUIEMRCAd6RyBcIRzOAIczu5wsIMd7PB1P7LS0Yw681N+mY+yJYsyQIPSQBVUit6z8w1ujX9r+unzqx23s+993+r/F+s67XcD17ZtKwl2d3e3wqaxJf//m+x7zMeI/jNy28YRNW3baX/h/SO5tmW7lBzrkkN4tq6jO9o3bDLWbfQL/W3yz17237k3LpjI17oTEoF4rtoZr3AVG38sW2mPlriOiS+aKbeGC1zHJpIuNQdzXMcmnCo2+jMQxIWShXpvit+crG8pSdrGUACY17ES1PVaFXDpcOXARjE2moSb+Cs8k60u427HsyMo253tQNrJPIHW3twTE00R7xMAAA=='

function snapshot(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
}

function rawSave(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('ecocrayon-save'))
}

function rawPaintings(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), PAINTING_KEY)
}

function pose(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

async function continueFromTitle(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}

test('reload mid-garden keeps planted, watering and saved position', async ({ page }) => {
  const save = gardenReadySave()
  save.world.positions.village = { x: 12, y: 0, z: -3 }
  await seedSave(page, save)
  await continueFromTitle(page)
  await walkToPrompt(page, { x: 12, z: -3 }, COPY['prompt.garden'])
  // Cross the gate and use the open north lane; the straight line to the bed
  // cuts the watering-can solid and gets stuck on its clearance ring.
  await walkTo(page, { x: 12, z: -2.2 })
  await walkTo(page, { x: 16.5, z: -2.2 })
  await walkAndInteract(
    page,
    GARDEN_BED_APPROACH,
    async () => (await snapshot(page))?.inventory.planted === true,
    { stage: { x: 16.5, z: -2.2 } },
  )
  await walkAndInteract(
    page,
    GARDEN_CAN_APPROACH,
    async () => ((await snapshot(page))?.inventory.waterings ?? 0) === 2,
    { stage: { x: 14.5, z: -2.2 } },
  )
  await expect.poll(async () => (await snapshot(page))?.inventory.waterings ?? null).toBe(2)

  await page.reload()
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect.poll(async () => (await snapshot(page))?.inventory.waterings ?? null).toBe(2)
  const state = await snapshot(page)
  expect(state?.inventory.planted).toBe(true)
  expect(state?.inventory.seeds).toBe(0)
  await expect.poll(async () => {
    const current = await pose(page)
    return current === null ? Number.POSITIVE_INFINITY : Math.hypot(current.x - 12, current.z + 3)
  }, { message: 'expected the saved village position to restore' }).toBeLessThan(0.75)
})

test('reload mid-factory keeps the step prefix and factory scene', async ({ page }) => {
  await seedSave(page, factoryReadySave())
  await continueFromTitle(page)
  await walkAndInteract(
    page,
    { x: 14, z: 12 },
    async () => (await snapshot(page))?.world.sceneId === 'factory',
    { stage: { x: 14, z: 9.5 } },
  )
  await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()

  for (const [index, step] of FACTORY_STEP_ORDER.slice(0, 2).entries()) {
    const point = FACTORY_STATIONS.find((station) => station.id === step)!
    await walkAndInteract(
      page,
      { x: point.x, z: point.z },
      async () => ((await snapshot(page))?.progress.factoryStepsDone.length ?? -1) === index + 1,
      { stage: { x: point.x, z: -1.2 } },
    )
  }
  await expect.poll(async () => (await snapshot(page))?.progress.factoryStepsDone.length ?? null).toBe(2)
  const stored = await rawSave(page)
  expect(stored).not.toBeNull()

  await page.reload()
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
  await expect.poll(async () => (await snapshot(page))?.progress.factoryStepsDone ?? null)
    .toEqual(FACTORY_STEP_ORDER.slice(0, 2))
  expect(await rawSave(page)).toBe(stored)
})

test('painting metadata survives reload while image data stays in the companion key', async ({ page }) => {
  const durable = completedSave()
  await seedSave(page, durable)
  await seedPaintingImages(page, { 'painting-1': TINY_WEBP, 'painting-2': TINY_WEBP })
  await continueFromTitle(page)

  const before = await snapshot(page)
  expect(before?.paintings).toHaveLength(2)
  expect(await rawSave(page)).not.toContain('data:image')
  const imagesBefore = JSON.parse(await rawPaintings(page) ?? '{}') as Record<string, string>
  expect(Object.keys(imagesBefore).sort()).toEqual(['painting-1', 'painting-2'])

  await page.reload()
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect.poll(async () => (await snapshot(page))?.paintings.length ?? -1).toBe(2)
  expect((await snapshot(page))?.paintings).toEqual(before?.paintings)
  expect(await rawSave(page)).not.toContain('data:image')
  const imagesAfter = JSON.parse(await rawPaintings(page) ?? '{}') as Record<string, string>
  expect(Object.keys(imagesAfter).sort()).toEqual(['painting-1', 'painting-2'])
  expect(imagesAfter['painting-1']).toMatch(/^data:image\/webp;/)
})

test('reset routes through avatar choice, preserves the save when backed out, then clears both keys', async ({ page }) => {
  const durable = completedSave()
  await seedSave(page, durable)
  await seedPaintingImages(page, { 'painting-1': TINY_WEBP, 'painting-2': TINY_WEBP })
  await continueFromTitle(page)
  expect(await rawPaintings(page)).not.toBeNull()
  const savedBefore = await rawSave(page)
  const paintingsBefore = await rawPaintings(page)

  await page.getByRole('button', { name: COPY['settings.title'] }).click()
  const settings = page.getByRole('dialog')
  await settings.getByRole('tab', { name: COPY['settings.tabGame'] }).click()
  await settings.getByRole('button', { name: COPY['settings.reset'] }).click()
  await expect(settings.getByRole('status')).toHaveText(COPY['settings.resetQuestion'])
  await settings.getByRole('button', { name: COPY['settings.confirm'] }).click()

  // Confirmation stages avatar reselection without clearing the existing save.
  await expect(page.getByRole('heading', { name: COPY['avatar.heading'] })).toBeVisible()
  await expect(page.getByLabel(COPY['avatar.name'])).toHaveValue('Bin')
  expect(await rawSave(page)).toBe(savedBefore)
  expect(await rawPaintings(page)).toBe(paintingsBefore)

  await page.getByRole('button', { name: COPY['avatar.back'] }).click()
  await expect(page.getByRole('button', { name: COPY['title.continue'] })).toBeVisible()
  expect(await rawSave(page)).toBe(savedBefore)
  expect(await rawPaintings(page)).toBe(paintingsBefore)

  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByText(COPY['objective.complete'])).toBeVisible()
  await page.getByRole('button', { name: COPY['settings.title'] }).click()
  const settingsAgain = page.getByRole('dialog')
  await settingsAgain.getByRole('tab', { name: COPY['settings.tabGame'] }).click()
  await settingsAgain.getByRole('button', { name: COPY['settings.reset'] }).click()
  await settingsAgain.getByRole('button', { name: COPY['settings.confirm'] }).click()

  await expect(page.getByRole('heading', { name: COPY['avatar.heading'] })).toBeVisible()
  await page.getByLabel(COPY['avatar.name']).fill('Lan')
  await page.getByRole('button', { name: COPY['avatar.enter'] }).click()

  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
  await expect.poll(async () => (await snapshot(page))?.quest.chapter ?? null).toBe('intro')
  const state = await snapshot(page)
  expect(state?.player).toEqual({ name: 'Lan', preset: 0 })
  expect(state?.paintings).toEqual([])
  expect(state?.world.unlockedZones).toEqual(['plaza', 'school'])
  expect(state?.inventory).toEqual({ seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 })
  expect(await rawPaintings(page)).toBeNull()
})

test('New Game from the title allows reselecting the profile and resets progress', async ({ page }) => {
  const durable = completedSave()
  await seedSave(page, durable)
  await seedPaintingImages(page, { 'painting-1': TINY_WEBP, 'painting-2': TINY_WEBP })
  await page.goto('/')
  const savedBefore = await rawSave(page)

  await expect(page.getByRole('button', { name: COPY['title.continue'] })).toBeVisible()
  await page.getByRole('button', { name: COPY['title.newGame'] }).click()
  await expect(page.getByRole('heading', { name: COPY['avatar.heading'] })).toBeVisible()
  await expect(page.getByLabel(COPY['avatar.name'])).toHaveValue('Bin')
  await page.getByRole('button', { name: COPY['avatar.back'] }).click()
  await expect(page.getByRole('button', { name: COPY['title.continue'] })).toBeVisible()
  expect(await rawSave(page)).toBe(savedBefore)

  await page.getByRole('button', { name: COPY['title.newGame'] }).click()
  await page.getByLabel(COPY['avatar.name']).fill('Minh')
  await page.getByRole('button', { name: COPY['avatar.enter'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
  await expect(page.getByText('Minh')).toBeVisible()
  const state = await snapshot(page)
  expect(state?.player).toEqual({ name: 'Minh', preset: 0 })
  expect(state?.quest.chapter).toBe('intro')
  expect(state?.paintings).toEqual([])
  expect(await rawPaintings(page)).toBeNull()

  await page.reload()
  await expect(page.getByRole('button', { name: COPY['title.continue'] })).toBeVisible()
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByText('Minh')).toBeVisible()
})
