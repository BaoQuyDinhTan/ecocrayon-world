import { expect, test, type Page } from '@playwright/test'
import { GARDEN_BED_APPROACH, GARDEN_CAN_APPROACH } from '../../src/engine/village/gardenPoints'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_STATIONS, type FactoryStationPoint } from '../../src/game/factory'
import { FACTORY_STEP_ORDER } from '../../src/game/invariants'
import type { SaveState } from '../../src/game/types'
import { completedSave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo, walkToPrompt } from './helpers/walk'

test.describe.configure({ timeout: 240_000 })

const SCHOOL_DOOR = { x: 0, z: -14.5 }
const GARDEN_GATE = { x: 12, z: -3 }
const BED = GARDEN_BED_APPROACH
const CAN = GARDEN_CAN_APPROACH
const FACTORY_APPROACH = { x: 14, z: 9.5 }
const FACTORY_DOOR = { x: 14, z: 12 }


function snapshot(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
}

function rawSave(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('ecocrayon-save'))
}

function pose(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

async function boot(page: Page): Promise<SaveState> {
  const durable = completedSave()
  const seeded = await seedSave(page, durable)
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
  return seeded
}

async function enterPractice(
  page: Page,
  target: { x: number; z: number },
  stage: { x: number; z: number },
): Promise<{ x: number; z: number }> {
  await walkAndInteract(
    page,
    target,
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage },
  )
  // The practice return pose is captured at the open choice dialog, not at the
  // approach staging point.
  const entry = (await pose(page)) ?? { x: 0, z: 0 }
  const choice = page.getByRole('dialog')
  await expect(choice).toHaveAccessibleName(COPY['practice.title'])
  await choice.getByRole('button', { name: COPY['practice.enter'] }).click()
  return entry
}

async function expectDurable(page: Page, durable: SaveState, before: string, beforePose: { x: number; z: number } | null) {
  expect(await snapshot(page)).toEqual(durable)
  expect(await rawSave(page)).toBe(before)
  if (beforePose !== null) {
    await expect.poll(async () => {
      const after = await pose(page)
      return after === null ? Number.POSITIVE_INFINITY : Math.hypot(after.x - beforePose.x, after.z - beforePose.z)
    }).toBeLessThan(0.75)
  }
}

test.describe('revisit and practice isolation', () => {
  test('replays school, garden and factory without touching completion', async ({ page }) => {
    const durable = await boot(page)
    const before = await rawSave(page)
    expect(before).not.toBeNull()

    // School practice.
    const schoolPose = await enterPractice(page, SCHOOL_DOOR, { x: 0, z: -12.4 })
    const school = page.getByRole('dialog')
    await expect(school).toHaveAccessibleName(COPY['practice.header'])
    const lesson = school.locator('[data-lesson="name.carrot"]')
    await lesson.getByRole('button', { name: COPY['lesson.name.carrot'] }).click()
    await expect(lesson).toHaveAttribute('data-done', 'true')
    await expect(page.getByRole('heading', { name: COPY['practice.header'] })).toBeVisible()
    await school.getByRole('button', { name: COPY['practice.exit'] }).click()
    await expect(school).toBeHidden()
    await expectDurable(page, durable, before as string, schoolPose)

    // Garden practice.
    const gardenPose = await enterPractice(page, GARDEN_GATE, { x: 9.8, z: -3 })
    await expect(page.getByRole('button', { name: COPY['practice.exit'] })).toBeVisible()
    // Step into the open north lane before heading east; the straight
    // gate-to-bed line grazes the watering-can solid.
    await walkTo(page, { x: 13.2, z: -2.8 })
    await walkTo(page, { x: 16.5, z: -2.2 })
    await walkToPrompt(page, BED, COPY['prompt.garden.plant'])
    await page.keyboard.press('KeyE')
    // Finish inside the can's point-blank radius so the action cannot depend on
    // a frame-perfect facing cone in practice mode.
    await walkAndInteract(
      page,
      { x: 13.9, z: -3.1 },
      () => page.evaluate(() => window.__ECOCRAYON__?.gardenAction() === 'water'),
      { stage: { x: 14.5, z: -2.4 }, press: false },
    )
    for (let i = 0; i < 3; i += 1) {
      await page.keyboard.press('KeyE')
      // The interact edge is consumed once per frame; let the simulation
      // register each distinct watering before pressing E again.
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
    }
    await walkTo(page, { x: 14.5, z: -2.2 })
    await walkTo(page, { x: 16.5, z: -2.2 })
    await walkToPrompt(page, BED, COPY['prompt.garden.harvest'])
    await page.keyboard.press('KeyE')
    await page.getByRole('button', { name: COPY['practice.exit'] }).click()
    await expectDurable(page, durable, before as string, gardenPose)

    // Factory practice, full eight-station replay. Return to the plaza by the
    // walkway; the straight gate-to-factory line clips the garden south fence.
    await walkTo(page, { x: 9.8, z: -3 })
    await walkTo(page, { x: 0, z: 0 })
    const factoryPose = await enterPractice(page, FACTORY_DOOR, FACTORY_APPROACH)
    await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
    for (const [index, step] of FACTORY_STEP_ORDER.entries()) {
      const point = FACTORY_STATIONS.find((station) => station.id === step) as FactoryStationPoint
      await walkAndInteract(
        page,
        { x: point.x, z: point.z },
        async () => {
          const text = await page.evaluate(() => document.querySelector('.hud-factory-count')?.textContent ?? '')
          return text === `${index + 1}/8 ${COPY['factory.progress.unit']}`
        },
        {
          stage: { x: point.x, z: -1.2 },
          extraKeys: step === 'mix' ? ['Digit1'] : [],
        },
      )
    }
    await page.getByRole('button', { name: COPY['practice.exit'] }).click()
    await expectDurable(page, durable, before as string, factoryPose)
  })
})
