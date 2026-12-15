import { expect, test, type Locator, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { PAINTING_KEY } from '../../src/game/paintings'
import type { PaintingMeta, SaveState } from '../../src/game/types'
import { studioReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo } from './helpers/walk'

// The studio segment includes a village walk from spawn to the north-west
// door plus real canvas drawing; the software-GL host needs more than the
// default 30 s per test without adding any gameplay waits.
test.describe.configure({ timeout: 120_000 })

/** The tree-cleared standing anchor in front of the studio door. */
const STUDIO_ANCHOR = { x: -14, z: 9.5 }
/**
 * A cardinal staging point on the plaza's north side. The diagonal spawn-to-
 * anchor line lets the quadrant steering drift west into the tree at
 * (−11.17, 3.26); staging north and then west keeps both legs clear.
 */
const PLAZA_NORTH = { x: 0, z: 9 }
/** The studio door trigger on the building's south face. */
const STUDIO_DOOR = { x: -14, z: 12 }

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

/** The exact persisted main-save bytes, for byte-identical assertions. */
function rawSave(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('ecocrayon-save'))
}

/** The exact persisted painting-key bytes, for byte-identical assertions. */
function rawPaintings(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), PAINTING_KEY)
}

async function paintingMap(page: Page): Promise<Record<string, string>> {
  const raw = await rawPaintings(page)
  return raw === null ? {} : JSON.parse(raw) as Record<string, string>
}

function playerPosition(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

function canvasOf(dialog: Locator): Locator {
  return dialog.getByLabel(COPY['studio.canvas'])
}

function saveButtonOf(dialog: Locator): Locator {
  return dialog.getByRole('button', { name: COPY['studio.save'] })
}

/** Drag one real pointer stroke across the rendered canvas. */
async function dragOn(
  page: Page,
  canvas: Locator,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  // Selecting a tool can scroll the tall panel card; keep the real pointer on
  // the canvas instead of on the exposed backdrop.
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  if (box === null) throw new Error('studio canvas has no bounding box')
  await page.mouse.move(box.x + box.width * from.x, box.y + box.height * from.y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * to.x, box.y + box.height * to.y, { steps: 8 })
  await page.mouse.up()
}

async function continueFromTitle(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}

/**
 * Seed the studio-ready replay, continue at the title, stage on the plaza's
 * north side, approach the cleared anchor, then walk the last two metres until
 * the studio prompt is shown.
 */
async function enterStudio(page: Page): Promise<Locator> {
  await continueFromTitle(page)
  await expect(page.getByText(COPY['objective.studio'])).toBeVisible()
  await walkTo(page, PLAZA_NORTH)
  await walkAndInteract(
    page,
    STUDIO_DOOR,
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage: STUDIO_ANCHOR },
  )
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName(COPY['studio.title'])
  return dialog
}

/** Draw one stroke and commit it through the real Save control. */
async function drawAndSave(page: Page, dialog: Locator): Promise<void> {
  const save = saveButtonOf(dialog)
  await expect(save).toBeDisabled()
  await dragOn(page, canvasOf(dialog), { x: 0.2, y: 0.3 }, { x: 0.65, y: 0.6 })
  await expect(save).toBeEnabled()
  await save.click()
  await expect(dialog.getByRole('status')).toHaveText(COPY['studio.saved'])
}

function firstPainting(state: SaveState | null): PaintingMeta {
  const painting = state?.paintings[0]
  if (painting === undefined) throw new Error('expected one saved painting')
  return painting
}

test.describe('studio', () => {
  test('mouse draw saves one painting and unlocks the gallery', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const save = saveButtonOf(dialog)

    const ready = await snapshot(page)
    expect(ready?.quest.chapter).toBe('studio')
    expect(ready?.world.unlockedZones).toContain('studio')
    expect(ready?.rewards.stars).toBe(13)

    await expect(save).toBeDisabled()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.empty'])
    await expect(canvasOf(dialog)).toBeVisible()

    await dragOn(page, canvasOf(dialog), { x: 0.22, y: 0.25 }, { x: 0.62, y: 0.55 })
    // Drawing owns the pointer; free-look must never capture it inside Studio.
    expect(await page.evaluate(() => document.pointerLockElement)).toBeNull()
    await expect(save).toBeEnabled()
    await save.click()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.saved'])

    await expect.poll(
      async () => (await snapshot(page))?.quest.chapter ?? null,
      { message: 'expected one painting to move the chapter to the gallery' },
    ).toBe('gallery')

    const state = await snapshot(page)
    expect(state?.world.unlockedZones).toContain('gallery')
    expect(state?.rewards.badges).toContain('artist')
    expect(state?.rewards.stars).toBe(16)
    expect(state?.paintings).toHaveLength(1)
    const painting = firstPainting(state)
    expect(painting.title).toBe(COPY['studio.paintingTitle'])
    expect(Number.isFinite(painting.createdAt)).toBe(true)

    const images = await paintingMap(page)
    expect(Object.keys(images)).toEqual([painting.id])
    expect(images[painting.id]).toMatch(/^data:image\/webp;/)
    expect(await rawSave(page)).not.toContain('data:image')

    await expect.poll(
      async () => (await storedSave(page))?.state.paintings.length ?? -1,
      { message: 'expected the painting metadata in the persisted save' },
    ).toBe(1)
    expect((await storedSave(page))?.state).toEqual(state)

    await expect(page.getByText(COPY['objective.gallery'])).toBeVisible()
    // The unchanged sketch has already been exported, so Save is inert again.
    await expect(save).toBeDisabled()

    await dialog.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect(dialog).toBeHidden()
    await page.getByRole('button', { name: COPY['bag.title'] }).click()
    const bag = page.getByRole('dialog')
    await expect(bag).toHaveAccessibleName(COPY['bag.title'])
    await expect(bag).toContainText(COPY['badge.artist'])
    await expect(bag).toContainText(COPY['studio.paintingTitle'])
  })

  test('draws and saves with the keyboard only', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)

    await expect(dialog.getByText(COPY['studio.keyboardHelp'])).toBeVisible()
    const canvas = canvasOf(dialog)
    await canvas.focus()
    await expect(canvas).toBeFocused()

    // Ten arrow moves paired with ten Space stamps; no pointer touches the
    // canvas at any point in this test.
    for (let stamp = 0; stamp < 10; stamp += 1) {
      await page.keyboard.press(stamp % 2 === 0 ? 'ArrowRight' : 'ArrowDown')
      await page.keyboard.press('Space')
    }

    const save = saveButtonOf(dialog)
    await expect(save).toBeEnabled()
    await save.focus()
    await expect(save).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.saved'])

    const state = await snapshot(page)
    expect(state?.paintings).toHaveLength(1)
    expect(state?.rewards.badges).toContain('artist')
    expect(state?.quest.chapter).toBe('gallery')
    expect(state?.world.unlockedZones).toContain('gallery')
  })

  test('selects colour, brush, eraser, undo and clear through the real controls', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const save = saveButtonOf(dialog)
    const canvas = canvasOf(dialog)

    const carrot = dialog.getByRole('button', { name: COPY['studio.colour.carrot'] })
    await carrot.click()
    await expect(carrot).toHaveAttribute('aria-pressed', 'true')

    const large = dialog.getByRole('button', { name: COPY['studio.brush.large'] })
    await large.click()
    await expect(large).toHaveAttribute('aria-pressed', 'true')

    await dragOn(page, canvas, { x: 0.2, y: 0.25 }, { x: 0.45, y: 0.5 })
    await expect(save).toBeEnabled()

    const eraser = dialog.getByRole('button', { name: COPY['studio.eraser'] })
    await eraser.click()
    await expect(eraser).toHaveAttribute('aria-pressed', 'true')
    await dragOn(page, canvas, { x: 0.3, y: 0.35 }, { x: 0.5, y: 0.55 })
    await expect(save).toBeEnabled()

    const undo = dialog.getByRole('button', { name: COPY['studio.undo'] })
    await expect(undo).toBeEnabled()
    await undo.click()
    await expect(save).toBeEnabled()

    const clear = dialog.getByRole('button', { name: COPY['studio.clear'] })
    await clear.click()
    await expect(dialog.getByText(COPY['studio.clearConfirm'])).toBeVisible()
    await dialog.getByRole('button', { name: COPY['studio.clearCancel'] }).click()
    await expect(save).toBeEnabled()
    await clear.click()
    await dialog.getByRole('button', { name: COPY['studio.clearYes'] }).click()
    await expect(save).toBeDisabled()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.empty'])

    // The canvas stays usable after clear: a fresh ink stroke re-enables Save.
    // The eraser is still the selected tool, so pick a real colour first;
    // paper-coloured marks are intentionally inert.
    await dialog.getByRole('button', { name: COPY['studio.colour.leaf'] }).click()
    await dragOn(page, canvas, { x: 0.55, y: 0.45 }, { x: 0.8, y: 0.7 })
    await expect(save).toBeEnabled()
  })

  test('disables save for eraser-only marks without progress', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const save = saveButtonOf(dialog)
    const canvas = canvasOf(dialog)

    await dialog.getByRole('button', { name: COPY['studio.eraser'] }).click()
    await dragOn(page, canvas, { x: 0.25, y: 0.3 }, { x: 0.7, y: 0.6 })
    await expect(save).toBeDisabled()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.empty'])

    const state = await snapshot(page)
    expect(state?.paintings).toEqual([])
    expect(state?.quest.chapter).toBe('studio')
    expect(state?.rewards.stars).toBe(13)
    expect(state?.rewards.badges).not.toContain('artist')
    expect(await rawPaintings(page)).toBeNull()

    // Only a real colour re-enables Save, proving the eraser mark was inert.
    await dialog.getByRole('button', { name: COPY['studio.colour.leaf'] }).click()
    await dragOn(page, canvas, { x: 0.55, y: 0.45 }, { x: 0.8, y: 0.7 })
    await expect(save).toBeEnabled()
  })

  test('rejects a drawing fully covered by the eraser', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const save = saveButtonOf(dialog)
    const canvas = canvasOf(dialog)

    await dialog.getByRole('button', { name: COPY['studio.brush.small'] }).click()
    await dialog.getByRole('button', { name: COPY['studio.colour.ink'] }).click()
    await dragOn(page, canvas, { x: 0.4, y: 0.4 }, { x: 0.6, y: 0.6 })
    await expect(save).toBeEnabled()

    // The eraser is wider than the ink and covers it end to end, so the
    // exported raster is all paper even though the ink stroke remains.
    await dialog.getByRole('button', { name: COPY['studio.brush.large'] }).click()
    await dialog.getByRole('button', { name: COPY['studio.eraser'] }).click()
    await dragOn(page, canvas, { x: 0.3, y: 0.3 }, { x: 0.7, y: 0.7 })
    await expect(save).toBeEnabled()
    await save.click()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.empty'])

    const state = await snapshot(page)
    expect(state?.paintings).toEqual([])
    expect(state?.quest.chapter).toBe('studio')
    expect(state?.rewards.stars).toBe(13)
    expect(state?.rewards.badges).not.toContain('artist')
    expect(await rawPaintings(page)).toBeNull()
    expect(await rawSave(page)).not.toContain('data:image')
  })

  test('keeps practice drawing isolated from the durable save and painting key', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    await drawAndSave(page, dialog)

    const durableBefore = await snapshot(page)
    const storedBefore = await rawSave(page)
    const paintingsBefore = await rawPaintings(page)
    const poseBefore = await playerPosition(page)
    expect(durableBefore?.quest.chapter).toBe('gallery')
    expect(durableBefore?.paintings).toHaveLength(1)
    expect(storedBefore).not.toBeNull()
    expect(paintingsBefore).not.toBeNull()
    expect(poseBefore).not.toBeNull()

    await dialog.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect(dialog).toBeHidden()
    await expect(page.getByText(COPY['prompt.studio'])).toBeVisible()

    // The studio is complete now, so the same door offers normal entry or
    // an isolated practice replay.
    await page.keyboard.press('KeyE')
    const choice = page.getByRole('dialog')
    await expect(choice).toBeVisible()
    await expect(choice).toHaveAccessibleName(COPY['practice.title'])
    await expect(choice).toContainText(COPY['practice.description'])
    await choice.getByRole('button', { name: COPY['practice.enter'] }).click()

    const practice = page.getByRole('dialog')
    await expect(practice).toHaveAccessibleName(COPY['practice.header'])
    const practiceSave = practice.getByRole('button', { name: COPY['studio.practiceSave'] })
    await expect(practiceSave).toHaveText(COPY['studio.practiceSave'])
    await expect(practiceSave).toBeDisabled()

    // Drawing is allowed in practice even though its save path is closed.
    await dragOn(page, canvasOf(practice), { x: 0.3, y: 0.3 }, { x: 0.7, y: 0.65 })
    await expect(practiceSave).toBeDisabled()

    await practice.getByRole('button', { name: COPY['practice.exit'] }).click()
    await expect(practice).toBeHidden()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
    await expect(page.getByText(COPY['objective.gallery'])).toBeVisible()

    expect(await snapshot(page)).toEqual(durableBefore)
    expect(await rawSave(page)).toBe(storedBefore)
    expect(await rawPaintings(page)).toBe(paintingsBefore)

    await expect.poll(async () => {
      const pose = await playerPosition(page)
      return pose === null ? Number.POSITIVE_INFINITY : Math.hypot(
        pose.x - poseBefore!.x,
        pose.z - poseBefore!.z,
      )
    }, { message: 'expected practice to restore the door pose' }).toBeLessThan(0.75)
  })

  test('restores the painting metadata and image after a reload', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    await drawAndSave(page, dialog)

    const saved = await snapshot(page)
    const painting = firstPainting(saved)
    const imageBefore = await paintingMap(page)
    expect(imageBefore[painting.id]).toMatch(/^data:image\/webp;/)

    await page.reload()
    await page.getByRole('button', { name: COPY['title.continue'] }).click()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()

    const reloaded = await snapshot(page)
    expect(reloaded?.quest.chapter).toBe('gallery')
    expect(reloaded?.paintings).toEqual(saved?.paintings)
    expect((await paintingMap(page))[painting.id]).toBe(imageBefore[painting.id])
    expect(await rawSave(page)).not.toContain('data:image')

    await page.getByRole('button', { name: COPY['bag.title'] }).click()
    const bag = page.getByRole('dialog')
    await expect(bag).toHaveAccessibleName(COPY['bag.title'])
    const paintingsSection = bag.locator('section').filter({ hasText: COPY['bag.paintings'] })
    await expect(paintingsSection.getByRole('listitem')).toHaveCount(1)
    await expect(paintingsSection).toContainText(COPY['studio.paintingTitle'])
  })

  test('reports a painting storage failure without partial progress', async ({ page }) => {
    await seedSave(page, studioReadySave())
    // Fail only the companion image write; the main save must still work so
    // the test proves the failure path rather than a dead browser storage.
    await page.addInitScript((key) => {
      const original = Storage.prototype.setItem
      Storage.prototype.setItem = function (name: string, value: string): void {
        if (name === key) throw new DOMException('Quota exceeded', 'QuotaExceededError')
        original.call(this, name, value)
      }
    }, PAINTING_KEY)

    const dialog = await enterStudio(page)
    const before = await snapshot(page)
    const rawBefore = await rawSave(page)
    const save = saveButtonOf(dialog)

    await dragOn(page, canvasOf(dialog), { x: 0.25, y: 0.3 }, { x: 0.7, y: 0.6 })
    await expect(save).toBeEnabled()
    await save.click()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.storageError'])

    const state = await snapshot(page)
    expect(state).toEqual(before)
    expect(state?.paintings).toEqual([])
    expect(state?.rewards.badges).not.toContain('artist')
    expect(state?.rewards.stars).toBe(13)
    expect(state?.quest.chapter).toBe('studio')
    expect(await rawSave(page)).toBe(rawBefore)
    expect(await rawPaintings(page)).toBeNull()
    // The sketch is still there, so the failed save can be retried.
    await expect(save).toBeEnabled()
  })

  test('fits the approved canvas, rail and footer at 1280x720 and 1920x1080', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const canvas = canvasOf(dialog)
    const save = saveButtonOf(dialog)
    const rail = dialog.locator('.studio-rail')

    for (const [width, height, minWidth, minHeight, railWidth] of [
      [1280, 720, 640, 427, 19 * 16],
      [1920, 1080, 900, 600, 19 * 16],
    ] as const) {
      await page.setViewportSize({ width, height })
      await expect.poll(async () => {
        const box = await canvas.boundingBox()
        return box === null ? 0 : Math.round(box.width)
      }).toBeGreaterThanOrEqual(minWidth)

      const box = await canvas.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.width).toBeGreaterThanOrEqual(minWidth)
      expect(box!.height).toBeGreaterThanOrEqual(minHeight)
      if (width === 1920) expect(box!.width).toBeCloseTo(900, 0)

      const railBox = await rail.boundingBox()
      expect(railBox).not.toBeNull()
      expect(Math.abs(railBox!.width - railWidth)).toBeLessThanOrEqual(2)

      const fontSizes = await dialog.evaluate((element) => {
        const size = (selector: string) => {
          const node = element.querySelector(selector)
          return node ? Number.parseFloat(getComputedStyle(node).fontSize) : 0
        }
        return {
          group: size('.studio-tool-group h3'),
          swatch: size('.studio-swatch-name'),
          brush: size('.studio-brush'),
          action: size('.studio-actions button'),
          hint: size('.studio-hint'),
          status: size('.studio-status'),
        }
      })
      expect(fontSizes.group).toBeGreaterThanOrEqual(12.5)
      expect(fontSizes.swatch).toBeGreaterThanOrEqual(11.5)
      expect(fontSizes.brush).toBeGreaterThanOrEqual(12)
      expect(fontSizes.action).toBeGreaterThanOrEqual(13)
      expect(fontSizes.hint).toBeGreaterThanOrEqual(14)
      expect(fontSizes.status).toBeGreaterThanOrEqual(15)

      const saveBox = await save.boundingBox()
      expect(saveBox).not.toBeNull()
      expect(saveBox!.y).toBeGreaterThanOrEqual(0)
      expect(saveBox!.y + saveBox!.height).toBeLessThanOrEqual(height + 0.5)

      const panel = await dialog.boundingBox()
      expect(panel).not.toBeNull()
      expect(panel!.y).toBeGreaterThanOrEqual(0)
      expect(panel!.y + panel!.height).toBeLessThanOrEqual(height + 0.5)
      expect(await dialog.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true)
    }
  })

  test('maps pointer drawing at 1920x1080', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const save = saveButtonOf(dialog)
    const canvas = canvasOf(dialog)

    const strokes = [
      { from: { x: 0.12, y: 0.2 }, to: { x: 0.3, y: 0.38 } },
      { from: { x: 0.45, y: 0.45 }, to: { x: 0.6, y: 0.28 } },
      { from: { x: 0.7, y: 0.62 }, to: { x: 0.86, y: 0.8 } },
    ] as const
    for (const stroke of strokes) await dragOn(page, canvas, stroke.from, stroke.to)

    await expect(save).toBeEnabled()
    await save.click()
    await expect(dialog.getByRole('status')).toHaveText(COPY['studio.saved'])

    const state = await snapshot(page)
    expect(state?.paintings).toHaveLength(1)
    expect(state?.quest.chapter).toBe('gallery')
    expect(state?.world.unlockedZones).toContain('gallery')
    expect(state?.rewards.stars).toBe(16)
    const painting = firstPainting(state)
    expect((await paintingMap(page))[painting.id]).toMatch(/^data:image\/webp;/)
  })
})

test.describe('studio clear confirmation', () => {
  test('stays viewport-fixed, blocks background input and preserves focus and sketch', async ({ page }) => {
    await seedSave(page, studioReadySave())
    const dialog = await enterStudio(page)
    const canvas = canvasOf(dialog)
    const save = saveButtonOf(dialog)

    const rects = () => page.evaluate(() => {
      const pick = (selector: string) => {
        const element = document.querySelector(selector)
        if (!element) return null
        const rect = element.getBoundingClientRect()
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
      }
      const card = document.querySelector('.studio-card')
      return {
        heading: pick('.studio-card > h2'),
        canvas: pick('.studio-canvas'),
        rail: pick('.studio-rail'),
        footer: pick('.studio-footer'),
        scrollTop: card?.scrollTop ?? -1,
        scrollHeight: card?.scrollHeight ?? -1,
        clientHeight: card?.clientHeight ?? -1,
      }
    })

    // Desktop targets, an intermediate laptop size, and a 640x360 CSS-pixel
    // viewport equivalent to 200% browser zoom at 1280x720.
    for (const size of [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 640, height: 360 },
      { width: 1920, height: 1080 },
    ] as const) {
      await page.setViewportSize(size)
      await dragOn(page, canvas, { x: 0.24, y: 0.3 }, { x: 0.6, y: 0.55 })
      await expect(save).toBeEnabled()
      const clear = dialog.getByRole('button', { name: COPY['studio.clear'] })
      // At the 200%-zoom-equivalent 640x360 viewport the Studio scrolls to a
      // tool; bring the trigger into view first so the measured change is the
      // dialog opening itself, not Playwright's own pre-click scrolling.
      await clear.scrollIntoViewIfNeeded()
      await page.waitForTimeout(120)
      const before = await rects()
      const pixels = await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL())
      await clear.click()

      const modal = page.getByRole('alertdialog')
      await expect(modal).toBeVisible()
      await expect(modal).toHaveAccessibleName(COPY['studio.clearConfirm'])
      await expect(modal).toContainText(COPY['studio.clearDescription'])
      const focusInside = await modal.evaluate((element) => element.contains(document.activeElement))
      expect(focusInside).toBe(true)
      expect(await modal.getByRole('button', { name: COPY['studio.clearCancel'] }).evaluate(
        (element) => element === document.activeElement,
      )).toBe(true)

      expect(await rects()).toEqual(before)
      const box = await modal.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.y).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(size.width)
      expect(box!.y + box!.height).toBeLessThanOrEqual(size.height)

      // A real click on the visible scrim outside the centered card must not
      // reach the inert canvas/tools, and focus must stay on the safe action.
      await page.mouse.click(12, 12)
      await expect(modal).toBeVisible()
      expect(await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL())).toBe(pixels)
      expect(await modal.getByRole('button', { name: COPY['studio.clearCancel'] }).evaluate(
        (element) => element === document.activeElement,
      )).toBe(true)

      // Escape cancels without closing the Studio, restoring the trigger focus.
      await page.keyboard.press('Escape')
      await expect(modal).toBeHidden()
      await expect(dialog).toBeVisible()
      await expect(clear).toBeFocused()
      await expect(save).toBeEnabled()

      await clear.click()
      const cancel = page.getByRole('alertdialog').getByRole('button', { name: COPY['studio.clearCancel'] })
      await expect(cancel).toBeFocused()
      await cancel.click()
      await expect(page.getByRole('alertdialog')).toBeHidden()
      await expect(save).toBeEnabled()

      await clear.click()
      const confirm = page.getByRole('alertdialog').getByRole('button', { name: COPY['studio.clearYes'] })
      await confirm.click()
      await expect(page.getByRole('alertdialog')).toBeHidden()
      await expect(save).toBeDisabled()
      await expect(dialog.getByRole('status')).toHaveText(COPY['studio.empty'])
      await expect(clear).toBeFocused()
    }
  })
})
