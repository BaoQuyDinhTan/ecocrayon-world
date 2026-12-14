import { expect, test, type Locator, type Page } from '@playwright/test'
import { GARDEN_BED_APPROACH, GARDEN_CAN_APPROACH } from '../../src/engine/village/gardenPoints'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_STATIONS, type FactoryStationPoint } from '../../src/game/factory'
import { FACTORY_STEP_ORDER } from '../../src/game/invariants'
import type { FactoryStepId } from '../../src/game/types'
import { openPanel, waitForChapter, walkAndInteract, walkTo } from './helpers/walk'

test.describe.configure({ timeout: 1_200_000 })

const SCHOOL_DOOR = { x: 0, z: -14.5 }
const GARDEN_GATE = { x: 12, z: -3 }
const BED = GARDEN_BED_APPROACH
const CAN = GARDEN_CAN_APPROACH
const FACTORY_APPROACH = { x: 14, z: 9.5 }
const FACTORY_DOOR = { x: 14, z: 12 }
const STUDIO_APPROACH = { x: -14, z: 9.5 }
const STUDIO_DOOR = { x: -14, z: 12 }
const GALLERY_APPROACH = { x: -10, z: -3 }
const GALLERY_DOOR = { x: -13, z: -1.1 }


function snapshot(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
}

async function pressEnterOn(page: Page, target: Locator): Promise<void> {
  await target.focus()
  await page.keyboard.press('Enter')
}

async function completeStep(page: Page, id: FactoryStepId, completed: number): Promise<void> {
  const point = FACTORY_STATIONS.find((station) => station.id === id) as FactoryStationPoint
  await walkAndInteract(
    page,
    { x: point.x, z: point.z },
    async () => ((await snapshot(page))?.progress.factoryStepsDone.length ?? -1) === completed,
    {
      stage: { x: point.x, z: -1.2 },
      extraKeys: id === 'mix' ? ['Digit1'] : [],
    },
  )
  await expect.poll(
    async () => (await snapshot(page))?.progress.factoryStepsDone.length ?? -1,
    { message: `expected ${completed} factory steps` },
  ).toBe(completed)
}

async function fastWalk(page: Page, target: { x: number; z: number }, opts: { timeout?: number } = {}): Promise<void> {
  await walkTo(page, target, { ...opts, run: true })
}

test.describe('full journey', () => {
  test('clean save completes school through certificate and credits', async ({ page }) => {
    const consoleErrors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text())
    })

    // Title → avatar → tutorial.
    await page.goto('/')
    await expect(page.getByRole('heading', { name: COPY['title.name'] })).toBeVisible()
    const start = page.getByRole('button', { name: COPY['title.start'] })
    await start.focus()
    await page.keyboard.press('Enter')
    await page.getByLabel(COPY['avatar.name']).fill('Bin')
    const enter = page.getByRole('button', { name: COPY['avatar.enter'] })
    await enter.focus()
    await page.keyboard.press('Enter')
    for (let step = 0; step < 3; step += 1) {
      await page.getByRole('button', { name: COPY['tutorial.next'] }).press('Enter')
    }
    await page.getByRole('button', { name: COPY['tutorial.done'] }).press('Enter')
    await waitForChapter(page, 'school')

    // School: three keyboard lessons.
    await walkAndInteract(
      page,
      SCHOOL_DOOR,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: { x: 0, z: -13 } },
    )
    const school = await openPanel(page, 'school')
    const nameLesson = school.locator('[data-lesson="name.carrot"]')
    await pressEnterOn(page, nameLesson.getByRole('button', { name: COPY['lesson.name.carrot'] }))
    await expect(nameLesson).toHaveAttribute('data-done', 'true')

    await pressEnterOn(page, school.getByRole('button', { name: COPY['school.next'] }))
    const colourLesson = school.locator('[data-lesson="color.match"]')
    await pressEnterOn(page, colourLesson.getByRole('button', { name: COPY['lesson.color.orange'] }))
    await expect(colourLesson).toHaveAttribute('data-done', 'true')
    await pressEnterOn(page, school.getByRole('button', { name: COPY['school.next'] }))

    const shapeLesson = school.locator('[data-lesson="shape.carrot"]')
    await pressEnterOn(page, shapeLesson.getByRole('button', { name: COPY['lesson.shape.carrot'] }))
    await expect(shapeLesson).toHaveAttribute('data-done', 'true')
    await waitForChapter(page, 'garden')
    await pressEnterOn(page, school.getByRole('button', { name: COPY['school.finish'] }))
    await expect(school.getByText(COPY['school.complete.title'])).toBeVisible()
    await pressEnterOn(page, school.getByRole('button', { name: COPY['panel.close'] }))
    await expect(school).toBeHidden()
    let state = await snapshot(page)
    expect(state?.inventory.seeds).toBe(1)
    expect(state?.rewards.stars).toBe(6)
    expect(state?.world.unlockedZones).toContain('garden')

    // Garden: plant, water three times, harvest.
    await fastWalk(page, { x: 0, z: 0 })
    await fastWalk(page, GARDEN_GATE)
    await fastWalk(page, { x: 12, z: -2.2 })
    await fastWalk(page, { x: 16.5, z: -2.2 })
    await walkAndInteract(
      page,
      BED,
      async () => (await snapshot(page))?.inventory.planted === true,
      { stage: { x: 16.5, z: -2.2 } },
    )
    await expect.poll(async () => (await snapshot(page))?.inventory.planted ?? null).toBe(true)
    await walkAndInteract(
      page,
      CAN,
      async () => ((await snapshot(page))?.inventory.waterings ?? 0) === 3,
      { stage: { x: 14.5, z: -2.2 } },
    )
    await expect.poll(async () => (await snapshot(page))?.inventory.waterings ?? null).toBe(3)
    await walkAndInteract(
      page,
      BED,
      async () => ((await snapshot(page))?.inventory.carrots ?? 0) === 1,
      { stage: { x: 16.5, z: -2.2 } },
    )
    await expect.poll(async () => (await snapshot(page))?.inventory.carrots ?? null).toBe(1)
    state = await snapshot(page)
    expect(state?.rewards.greenPoints).toBe(3)
    expect(state?.rewards.stars).toBe(9)
    expect(state?.world.unlockedZones).toContain('factory')

    // Factory: eight stations in order. Leave by the clear north dogleg.
    await fastWalk(page, { x: 15, z: -2.6 })
    await fastWalk(page, { x: 13, z: -2.6 })
    await fastWalk(page, GARDEN_GATE)
    await fastWalk(page, { x: 9.8, z: -3 })
    await fastWalk(page, { x: 0, z: 0 })
    await walkAndInteract(
      page,
      FACTORY_DOOR,
      async () => (await snapshot(page))?.world.sceneId === 'factory',
      { stage: FACTORY_APPROACH },
    )
    await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
    for (const [index, step] of FACTORY_STEP_ORDER.entries()) {
      await completeStep(page, step, index + 1)
    }
    state = await snapshot(page)
    expect(state?.inventory.crayonBoxes).toBe(1)
    expect(state?.rewards.stars).toBe(13)
    expect(state?.rewards.badges).toContain('maker')
    expect(state?.quest.chapter).toBe('studio')
    expect(state?.world.unlockedZones).toContain('studio')

    await walkAndInteract(
      page,
      { x: 0, z: 5 },
      async () => (await snapshot(page))?.world.sceneId === 'village',
      { stage: { x: 0, z: 3.8 } },
    )
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    await expect.poll(async () => (await snapshot(page))?.world.sceneId ?? null).toBe('village')

    // Studio: keyboard stamp and save.
    await fastWalk(page, { x: 0, z: 0 })
    await walkAndInteract(
      page,
      STUDIO_DOOR,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: STUDIO_APPROACH },
    )
    const studio = await openPanel(page, 'studio')
    const canvas = studio.getByLabel(COPY['studio.canvas'])
    await canvas.focus()
    for (let stamp = 0; stamp < 6; stamp += 1) {
      await page.keyboard.press('Space')
      await page.keyboard.press('ArrowRight')
    }
    await studio.getByRole('button', { name: COPY['studio.save'] }).click()
    await expect(studio.getByRole('status')).toHaveText(COPY['studio.saved'])
    await waitForChapter(page, 'gallery')
    await studio.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect(studio).toBeHidden()
    state = await snapshot(page)
    expect(state?.paintings).toHaveLength(1)
    expect(state?.rewards.badges).toContain('artist')
    expect(state?.rewards.stars).toBe(16)

    // Gallery: title, hang, certificate.
    await fastWalk(page, { x: 0, z: 0 })
    await walkAndInteract(
      page,
      GALLERY_DOOR,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: GALLERY_APPROACH },
    )
    const gallery = await openPanel(page, 'gallery')
    await gallery.getByLabel(COPY['gallery.titleLabel']).fill('Khu vườn của em')
    await gallery.getByRole('button', { name: COPY['gallery.hang'] }).click()
    await expect.poll(async () => (await snapshot(page))?.rewards.stars ?? null).toBe(18)
    state = await snapshot(page)
    expect(state?.rewards.badges).toContain('master')
    expect(state?.quest.chapter).toBe('complete')
    expect(state?.flags.certificateAt).not.toBeNull()
    await gallery.getByRole('button', { name: COPY['gallery.viewCertificate'] }).click()
    const certificate = page.getByRole('dialog')
    await expect(certificate).toHaveAccessibleName(COPY['certificate.title'])
    await expect(certificate).toContainText('Bin')
    await certificate.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect.poll(async () => (await snapshot(page))?.flags.certificateSeen ?? null).toBe(true)

    // Credits from pause, first view only.
    await page.getByRole('button', { name: COPY['pause.title'] }).click()
    await page.getByRole('button', { name: COPY['pause.credits'] }).click()
    const credits = page.getByRole('dialog')
    await expect(credits).toHaveAccessibleName(COPY['credits.title'])
    await expect(credits).toContainText('generated.player')
    await expect.poll(async () => (await snapshot(page))?.flags.creditsSeen ?? null).toBe(true)
    await credits.getByRole('button', { name: COPY['credits.close'] }).click()

    expect(consoleErrors).toEqual([])
  })
})
