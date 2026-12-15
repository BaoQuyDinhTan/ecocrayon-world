import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import type { SaveState } from '../../src/game/types'
import { GARDEN_BED_APPROACH, GARDEN_CAN_APPROACH } from '../../src/engine/village/gardenPoints'
import { completedSave, gardenReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo, walkToPrompt } from './helpers/walk'

test.describe.configure({ timeout: 240_000 })

// The bed itself is solid from 11A.4; interactions stand at the free edge.
const BED = GARDEN_BED_APPROACH
const CAN = GARDEN_CAN_APPROACH
const GATE = { x: 12, z: -3 }

interface StoredSave {
  version: number
  state: SaveState
}

function snapshot(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
}

function storedSave(page: Page): Promise<StoredSave | null> {
  return page.evaluate(() => {
    const raw = window.localStorage.getItem('ecocrayon-save')
    return raw === null ? null : JSON.parse(raw) as StoredSave
  })
}

/** The exact persisted bytes, for byte-identical practice assertions. */
function rawSave(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('ecocrayon-save'))
}

function playerPosition(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

async function continueFromTitle(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}

test.describe('garden', () => {
  test('plants, waters, and harvests the seeded bed', async ({ page }) => {
    await seedSave(page, gardenReadySave())
    await continueFromTitle(page)

    // The direct spawn-to-bed line clips the garden gate post, so cross the
    // gate gap first and then approach the bed inside the fence.
    await walkTo(page, GATE)
    await walkTo(page, { x: 12, z: -2.2 })
    await walkTo(page, { x: 16.5, z: -2.2 })
    await walkAndInteract(
      page,
      BED,
      async () => (await snapshot(page))?.inventory.planted === true,
      { stage: { x: 16.5, z: -2.2 } },
    )
    await expect.poll(async () => {
      const state = await snapshot(page)
      return { planted: state?.inventory.planted, seeds: state?.inventory.seeds }
    }).toEqual({ planted: true, seeds: 0 })

    await walkAndInteract(
      page,
      CAN,
      async () => ((await snapshot(page))?.inventory.waterings ?? 0) === 3,
      { stage: { x: 14.5, z: -2.2 } },
    )
    await expect.poll(
      async () => (await snapshot(page))?.inventory.waterings ?? null,
      { message: 'expected three waterings' },
    ).toBe(3)

    await walkAndInteract(
      page,
      BED,
      async () => ((await snapshot(page))?.inventory.carrots ?? 0) === 1,
      { stage: { x: 16.5, z: -2.2 } },
    )
    await expect.poll(async () => (await snapshot(page))?.inventory.carrots ?? null).toBe(1)

    const state = await snapshot(page)
    expect(state?.inventory).toMatchObject({ carrots: 1, planted: false, seeds: 0, waterings: 0 })
    expect(state?.rewards).toMatchObject({ greenPoints: 3, stars: 9 })
    expect(state?.rewards.badges).toContain('gardener')
    expect(state?.quest.chapter).toBe('factory')
    expect(state?.world.unlockedZones).toContain('factory')

    const inventory = page.getByRole('list', { name: COPY['hud.inventory'] })
    await expect(inventory).toContainText(`${COPY['item.carrot']} 1`)
    const stats = page.getByLabel(COPY['hud.stats'])
    await expect(stats.locator('dd').nth(0)).toHaveText('9')
    await expect(stats.locator('dd').nth(1)).toHaveText('3')
    await expect(page.getByText(COPY['objective.factory'])).toBeVisible()

    await expect.poll(
      async () => (await storedSave(page))?.state.quest.chapter ?? null,
      { message: 'expected the persisted save to reach the factory chapter' },
    ).toBe('factory')
    const persisted = await storedSave(page)
    expect(persisted?.state.inventory).toMatchObject({
      carrots: 1,
      planted: false,
      seeds: 0,
      waterings: 0,
    })
    expect(persisted?.state.rewards).toMatchObject({ greenPoints: 3, stars: 9 })
    expect(persisted?.state.rewards.badges).toContain('gardener')
    expect(persisted?.state.world.unlockedZones).toContain('factory')
  })

  test('leaves the durable save and the gate pose untouched after practice', async ({ page }) => {
    await seedSave(page, completedSave())
    await continueFromTitle(page)

    await walkAndInteract(
      page,
      GATE,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: { x: 9.8, z: -3 } },
    )
    // The practice return pose is captured at the open choice dialog.
    const durableBefore = await snapshot(page)
    const storedBefore = await rawSave(page)
    expect(storedBefore).not.toBeNull()
    const poseBefore = await playerPosition(page)
    expect(poseBefore).not.toBeNull()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleName(COPY['practice.title'])
    // The minimap is an SVG <g data-zone>; the prompt wrapper is a <div>.
    const practicePrompt = page.locator('div[data-zone="garden"]')
    await expect(practicePrompt).toHaveCount(1)
    await expect(practicePrompt).toContainText(COPY['practice.description'])
    await dialog.getByRole('button', { name: COPY['practice.enter'] }).click()

    const exit = page.getByRole('button', { name: COPY['practice.exit'] })
    await expect(exit).toBeVisible()

    // Cross the gate at its centre before turning into the open north lane.
    await walkTo(page, { x: 13.2, z: -3 })
    await walkTo(page, { x: 16.5, z: -2.2 })
    await walkToPrompt(page, BED, COPY['prompt.garden.plant'])
    await page.keyboard.press('KeyE')
    await expect(page.getByText(COPY['prompt.garden.water'])).toBeVisible()

    await exit.click()
    await expect(exit).toBeHidden()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    if (durableBefore === null) throw new Error('Expected a durable snapshot')
    const objectiveKey = `objective.${durableBefore.quest.chapter}` as const
    await expect(page.getByText(COPY[objectiveKey])).toBeVisible()

    expect(await snapshot(page)).toEqual(durableBefore)
    expect(await rawSave(page)).toBe(storedBefore)

    const pose = await playerPosition(page)
    expect(pose).not.toBeNull()
    expect(Math.hypot(pose!.x - poseBefore!.x, pose!.z - poseBefore!.z)).toBeLessThan(0.75)
    expect(Math.hypot(pose!.x - BED.x, pose!.z - BED.z)).toBeGreaterThan(3)
  })
})
