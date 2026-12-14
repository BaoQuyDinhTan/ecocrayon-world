import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_STEPS } from '../../src/game/data/factoryProcess'
import { FACTORY_STATIONS, type FactoryStationPoint } from '../../src/game/factory'
import { FACTORY_STEP_ORDER } from '../../src/game/invariants'
import type { FactoryStepId, SaveState } from '../../src/game/types'
import { factoryReadySave, packedFactorySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkAndInteract } from './helpers/walk'

// The factory run is the longest committed segment: eight station walks plus
// the real two-second dry bar. On the software-GL host the negative-input test
// takes ~126–132 s (measured on both base 7c5fa00 and the Stage 11 branch; both
// exceeded the old 120 s ceiling while reaching the final 6/8 assertion).
// 150 s leaves margin without adding gameplay waits or changing assertions.
test.describe.configure({ timeout: 150_000 })

/** The village door trigger on the factory's north face. */
const FACTORY_DOOR = { x: 14, z: 12 }
/**
 * The factory anchor sits on the tree-cleared plaza path. Walking straight from
 * the plaza spawn to the door line crosses a tree collider, so stage here first.
 */
const FACTORY_APPROACH = { x: 14, z: 9.5 }

/**
 * Stand staging point. The camera is fixed looking north inside the factory,
 * so holding W from the clear column drives the avatar into the stand's south
 * face and leaves the 90° interaction cone pointing at the station. Waiting for
 * the prompt itself avoids the old final-quadrant drift when the walk stopped
 * early within its tolerance.
 */
const STATION_STAGE_Z = -1.2

const STATION_PROMPT = Object.fromEntries(
  FACTORY_STEPS.map((step) => [step.id, COPY[step.stationKey]]),
) as Record<FactoryStepId, string>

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

/** Wait for one rendered frame plus the next input/frame pass. */
function nextFrame(page: Page): Promise<void> {
  return page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
}

async function continueFromTitle(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}


async function enterFactoryFromVillage(page: Page): Promise<void> {
  await walkAndInteract(
    page,
    FACTORY_DOOR,
    async () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().world.sceneId === 'factory'),
    { stage: FACTORY_APPROACH },
  )
  await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
  await expect.poll(
    () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().world.sceneId ?? null),
    { message: 'expected the factory scene to become active' },
  ).toBe('factory')
}

function station(id: FactoryStepId): FactoryStationPoint {
  const point = FACTORY_STATIONS.find((candidate) => candidate.id === id)
  if (point === undefined) throw new Error(`missing station ${id}`)
  return point
}

/** Walk to a clear column south of the stand, then face it from the south. */
function promptVisible(page: Page, prompt: string): Promise<boolean> {
  return page.evaluate((expected) => (document.querySelector('.hud-interact')?.textContent ?? '').includes(expected), prompt)
}

/** Walk to a station and stop once the expected proximity prompt is shown. */
async function walkToStation(page: Page, point: FactoryStationPoint, prompt: string): Promise<void> {
  await walkAndInteract(
    page,
    { x: point.x, z: point.z },
    () => promptVisible(page, prompt),
    { stage: { x: point.x, z: STATION_STAGE_Z }, press: false },
  )
}

function factoryProgress(page: Page) {
  return page.getByLabel(COPY['factory.progress.label']).locator('.hud-factory-count')
}

async function expectQuestStep(page: Page, completed: number): Promise<void> {
  await expect.poll(
    () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().progress.factoryStepsDone ?? null),
    { message: `expected ${completed} completed factory steps`, timeout: 10_000 },
  ).toEqual(FACTORY_STEP_ORDER.slice(0, completed))
  await expect(factoryProgress(page)).toHaveText(`${completed}/8 ${COPY['factory.progress.unit']}`)
}

async function expectPracticeStep(page: Page, completed: number): Promise<void> {
  await expect(factoryProgress(page)).toHaveText(`${completed}/8 ${COPY['factory.progress.unit']}`)
}

/** Walk up to the current station and complete it with real E input. */
async function completeCurrentStation(
  page: Page,
  id: FactoryStepId,
  completed: number,
): Promise<void> {
  const point = station(id)
  await walkAndInteract(
    page,
    { x: point.x, z: point.z },
    async () => ((await snapshot(page))?.progress.factoryStepsDone.length ?? -1) === completed,
    {
      stage: { x: point.x, z: STATION_STAGE_Z },
      extraKeys: id === 'mix' ? ['Digit1'] : [],
    },
  )
  await expectQuestStep(page, completed)
}

async function walkToLockedStation(page: Page, id: FactoryStepId): Promise<void> {
  await walkToStation(page, station(id), COPY['factory.station.locked'])
}

test.describe('factory', () => {
  test('completes the eight-station quest and hands off to the studio', async ({ page }) => {
    await seedSave(page, factoryReadySave())
    await continueFromTitle(page)

    const ready = await snapshot(page)
    expect(ready?.quest.chapter).toBe('factory')
    expect(ready?.inventory.carrots).toBe(1)
    expect(ready?.rewards.stars).toBe(9)
    expect(ready?.progress.factoryStepsDone).toEqual([])

    await enterFactoryFromVillage(page)

    await completeCurrentStation(page, 'receive', 1)
    expect((await snapshot(page))?.inventory.carrots).toBe(0)
    await completeCurrentStation(page, 'wash', 2)
    await completeCurrentStation(page, 'cut', 3)

    // Dry is a real two-second bar: E starts it, repeats cannot complete it.
    await walkAndInteract(
      page,
      { x: station('dry').x, z: station('dry').z },
      () => promptVisible(page, COPY['factory.progress.drying']),
      { stage: { x: station('dry').x, z: STATION_STAGE_Z } },
    )
    await expect(page.getByText(COPY['factory.progress.drying'])).toBeVisible()
    for (let press = 0; press < 5; press += 1) await page.keyboard.press('KeyE')
    await expectQuestStep(page, 3)
    await expectQuestStep(page, 4)

    await completeCurrentStation(page, 'grind', 5)

    // Mix consumes an E press as a no-op until a wax colour is chosen.
    await walkAndInteract(
      page,
      { x: station('mix').x, z: station('mix').z },
      () => promptVisible(page, COPY['factory.mix.choose']),
      { stage: { x: station('mix').x, z: STATION_STAGE_Z } },
    )
    await expectQuestStep(page, 5)
    await page.keyboard.press('Digit1')
    await expect(page.getByText(COPY['factory.action.mixReady'])).toBeVisible()
    await page.keyboard.press('KeyE')
    await expectQuestStep(page, 6)

    await completeCurrentStation(page, 'pour', 7)
    await completeCurrentStation(page, 'pack', 8)

    const final = await snapshot(page)
    expect(final?.inventory).toMatchObject({ carrots: 0, crayonBoxes: 1 })
    expect(final?.rewards).toMatchObject({ stars: 13 })
    expect(final?.rewards.badges).toContain('maker')
    expect(final?.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
    expect(final?.quest.chapter).toBe('studio')
    expect(final?.world.unlockedZones).toContain('studio')

    await expect(page.getByText(COPY['objective.studio'])).toBeVisible()
    const inventory = page.getByRole('list', { name: COPY['hud.inventory'] })
    await expect(inventory).toContainText(`${COPY['item.crayonbox']} 1`)
    const stats = page.getByLabel(COPY['hud.stats'])
    await expect(stats.locator('dd').nth(0)).toHaveText('13')
    await expect(stats.locator('dd').nth(1)).toHaveText('3')
    await expect(factoryProgress(page)).toHaveText(`8/8 ${COPY['factory.progress.unit']}`)

    await expect.poll(
      async () => (await storedSave(page))?.state.quest.chapter ?? null,
      { message: 'expected the persisted save to reach the studio chapter' },
    ).toBe('studio')
    expect((await storedSave(page))?.state).toEqual(final)
  })

  test('rejects incomplete, wrong, repeated, and uncoloured station input', async ({ page }) => {
    await seedSave(page, factoryReadySave())
    await continueFromTitle(page)
    await enterFactoryFromVillage(page)

    // Cut and pack are future steps before receive: neither may advance.
    await walkToLockedStation(page, 'cut')
    await page.keyboard.press('KeyE')
    await nextFrame(page)
    await expectQuestStep(page, 0)

    await walkToLockedStation(page, 'pack')
    await page.keyboard.press('KeyE')
    await nextFrame(page)
    await expectQuestStep(page, 0)

    // Receive consumes the carrot once; a repeated press is the same save.
    await completeCurrentStation(page, 'receive', 1)
    await page.keyboard.press('KeyE')
    await nextFrame(page)
    await expectQuestStep(page, 1)
    const received = await snapshot(page)
    expect(received?.inventory.carrots).toBe(0)
    expect(received?.rewards.awarded.filter((id) => id === 'item.carrot')).toHaveLength(1)

    await completeCurrentStation(page, 'wash', 2)
    await completeCurrentStation(page, 'cut', 3)

    // Mashing E during the bar never skips dry before its timer completes.
    await walkAndInteract(
      page,
      { x: station('dry').x, z: station('dry').z },
      () => promptVisible(page, COPY['factory.progress.drying']),
      { stage: { x: station('dry').x, z: STATION_STAGE_Z } },
    )
    await expect(page.getByText(COPY['factory.progress.drying'])).toBeVisible()
    for (let press = 0; press < 5; press += 1) await page.keyboard.press('KeyE')
    await expectQuestStep(page, 3)
    await expectQuestStep(page, 4)

    await completeCurrentStation(page, 'grind', 5)

    // Mix without a colour consumes the edge but never advances the prefix.
    await walkAndInteract(
      page,
      { x: station('mix').x, z: station('mix').z },
      () => promptVisible(page, COPY['factory.mix.choose']),
      { stage: { x: station('mix').x, z: STATION_STAGE_Z } },
    )
    await expectQuestStep(page, 5)
    await page.keyboard.press('Digit1')
    await expect(page.getByText(COPY['factory.action.mixReady'])).toBeVisible()
    await page.keyboard.press('KeyE')
    await expectQuestStep(page, 6)
  })

  test('restores the persisted factory step prefix after a reload', async ({ page }) => {
    await seedSave(page, factoryReadySave())
    await continueFromTitle(page)
    await enterFactoryFromVillage(page)

    await completeCurrentStation(page, 'receive', 1)
    await completeCurrentStation(page, 'wash', 2)
    await completeCurrentStation(page, 'cut', 3)

    const persistedBefore = await rawSave(page)
    expect(persistedBefore).not.toBeNull()

    await page.reload()
    await page.getByRole('button', { name: COPY['title.continue'] }).click()

    await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
    await expect.poll(
      () => page.evaluate(() => window.__ECOCRAYON__?.snapshot().world.sceneId ?? null),
      { message: 'expected the reloaded save to stay in the factory scene' },
    ).toBe('factory')
    await expectQuestStep(page, 3)
    expect(await rawSave(page)).toBe(persistedBefore)

    await expect.poll(async () => {
      const pose = await playerPosition(page)
      return pose === null ? Number.POSITIVE_INFINITY : Math.hypot(pose.x, pose.z - 4.4)
    }, { message: 'expected the avatar at the saved factory spawn' }).toBeLessThan(0.75)

    // Continue the retained prefix through the remaining stations. The dry
    // step waits for the bar in the helper instead of asserting its short-lived
    // prompt after a reload, where the first frame can be slower.
    await completeCurrentStation(page, 'dry', 4)

    await completeCurrentStation(page, 'grind', 5)
    await walkAndInteract(
      page,
      { x: station('mix').x, z: station('mix').z },
      () => promptVisible(page, COPY['factory.mix.choose']),
      { stage: { x: station('mix').x, z: STATION_STAGE_Z } },
    )
    await page.keyboard.press('Digit1')
    await page.keyboard.press('KeyE')
    await expectQuestStep(page, 6)
    await completeCurrentStation(page, 'pour', 7)
    await completeCurrentStation(page, 'pack', 8)

    const final = await snapshot(page)
    expect(final?.rewards.stars).toBe(13)
    expect(final?.inventory.crayonBoxes).toBe(1)
    expect(final?.quest.chapter).toBe('studio')
    expect(final?.world.unlockedZones).toContain('studio')
  })

  test('replays the factory in practice and restores the durable door pose', async ({ page }) => {
    await seedSave(page, packedFactorySave())
    await continueFromTitle(page)

    await walkAndInteract(
      page,
      FACTORY_DOOR,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: FACTORY_APPROACH },
    )
    const durableBefore = await snapshot(page)
    const storedBefore = await rawSave(page)
    const poseBefore = await playerPosition(page)
    expect(durableBefore?.quest.chapter).toBe('studio')
    expect(durableBefore?.inventory.crayonBoxes).toBe(1)
    expect(durableBefore?.rewards.stars).toBe(13)
    expect(storedBefore).not.toBeNull()
    expect(poseBefore).not.toBeNull()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleName(COPY['practice.title'])
    await expect(dialog).toContainText(COPY['practice.description'])
    await dialog.getByRole('button', { name: COPY['practice.enter'] }).click()

    await expect(page.getByRole('heading', { name: COPY['hud.factory'] })).toBeVisible()
    const exit = page.getByRole('button', { name: COPY['practice.exit'] })
    await expect(exit).toBeVisible()
    // The practice clone starts its own fresh prefix even though the durable
    // save already holds all eight steps.
    await expectPracticeStep(page, 0)
    const stats = page.getByLabel(COPY['hud.stats'])
    await expect(stats.locator('dd').nth(0)).toHaveText('13')

    async function completePractice(id: FactoryStepId, completed: number): Promise<void> {
      const point = station(id)
      await walkAndInteract(
        page,
        { x: point.x, z: point.z },
        async () => {
          const text = await page.evaluate(() => document.querySelector('.hud-factory-count')?.textContent ?? '')
          return text === `${completed}/8 ${COPY['factory.progress.unit']}`
        },
        {
          stage: { x: point.x, z: STATION_STAGE_Z },
          extraKeys: id === 'mix' ? ['Digit1'] : [],
        },
      )
      await expectPracticeStep(page, completed)
    }

    await completePractice('receive', 1)
    await completePractice('wash', 2)
    await completePractice('cut', 3)

    // Dry still runs its real two-second bar in practice.
    await walkAndInteract(
      page,
      { x: station('dry').x, z: station('dry').z },
      () => promptVisible(page, COPY['factory.progress.drying']),
      { stage: { x: station('dry').x, z: STATION_STAGE_Z } },
    )
    await expect(page.getByText(COPY['factory.progress.drying'])).toBeVisible()
    await expectPracticeStep(page, 3)
    await expectPracticeStep(page, 4)

    await completePractice('grind', 5)
    await completePractice('mix', 6)
    await completePractice('pour', 7)
    await completePractice('pack', 8)

    // Replay never grants a second box/star/badge; the active HUD still reads
    // the durable ledger while the practice clone holds all eight steps.
    await expect(stats.locator('dd').nth(0)).toHaveText('13')
    const inventory = page.getByRole('list', { name: COPY['hud.inventory'] })
    await expect(inventory).toContainText(`${COPY['item.crayonbox']} 1`)

    await exit.click()
    await expect(exit).toBeHidden()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    await expect(page.getByText(COPY['objective.studio'])).toBeVisible()

    expect(await snapshot(page)).toEqual(durableBefore)
    expect(await rawSave(page)).toBe(storedBefore)

    const pose = await playerPosition(page)
    expect(pose).not.toBeNull()
    expect(Math.hypot(pose!.x - poseBefore!.x, pose!.z - poseBefore!.z)).toBeLessThan(0.75)
    expect(Math.hypot(pose!.x - 0, pose!.z - 4.4)).toBeGreaterThan(3)
  })
})
