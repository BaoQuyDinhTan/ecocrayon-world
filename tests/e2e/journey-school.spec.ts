import { expect, test, type Locator, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { openPanel, pressInteract, waitForChapter, walkTo } from './helpers/walk'

/** The school door trigger sits on the south face of the building. */
const SCHOOL_DOOR = { x: 0, z: -14.5 }

/** Activate a control through the keyboard only: focus, then Enter. */
async function pressEnterOn(page: Page, target: Locator): Promise<void> {
  await target.focus()
  await page.keyboard.press('Enter')
}

test.describe('first loop', () => {
  test('clean save reaches the garden unlock through the school', async ({ page }) => {
    // This spec deliberately starts from an empty browser context: no seeded
    // save, no teleport, no direct state mutation.
    await page.goto('/')

    await expect(page.getByRole('heading', { name: COPY['title.name'] })).toBeVisible()
    await page.getByRole('button', { name: COPY['title.start'] }).click()

    await page.getByLabel(COPY['avatar.name']).fill('Bin')
    await page.getByRole('button', { name: COPY['avatar.enter'] }).click()

    // Tutorial: four Enter activations on the focused guide button.
    for (let step = 0; step < 3; step += 1) {
      await page.getByRole('button', { name: COPY['tutorial.next'] }).press('Enter')
    }
    await page.getByRole('button', { name: COPY['tutorial.done'] }).press('Enter')

    await waitForChapter(page, 'school')

    await walkTo(page, SCHOOL_DOOR)
    await pressInteract(page)
    const dialog = await openPanel(page, 'school')
    await expect(dialog).toHaveAccessibleName(COPY['school.title'])

    // Lesson 1 — name, keyboard choice; at 1280 each target is at least 64 px tall.
    const nameLesson = dialog.locator('[data-lesson="name.carrot"]')
    for (const choice of await nameLesson.locator('.word-choice').all()) {
      const box = await choice.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(64)
    }
    await pressEnterOn(page, nameLesson.getByRole('button', { name: COPY['lesson.name.carrot'] }))
    await expect(nameLesson).toHaveAttribute('data-done', 'true')
    await expect(nameLesson.getByRole('button', { name: COPY['lesson.name.carrot'] })
      .locator('[data-icon="check"]')).toHaveCount(1)

    // Lesson 2 — direct colour click, wrong-colour retry, then correct orange.
    await pressEnterOn(page, dialog.getByRole('button', { name: COPY['school.next'] }))
    const colourLesson = dialog.locator('[data-lesson="color.match"]')
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('H3')
    for (const choice of await colourLesson.locator('.colour-target').all()) {
      const box = await choice.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(64)
    }
    await pressEnterOn(page, colourLesson.getByRole('button', { name: COPY['lesson.color.purple'] }))
    await expect(colourLesson).toHaveAttribute('data-done', 'false')
    await expect(dialog.getByRole('status').filter({ hasText: COPY['school.feedback.retry'] })).toBeVisible()
    await expect(colourLesson.getByRole('button', { name: COPY['lesson.color.purple'] }))
      .toHaveAttribute('aria-pressed', 'false')
    await pressEnterOn(page, colourLesson.getByRole('button', { name: COPY['lesson.color.orange'] }))
    await expect(colourLesson).toHaveAttribute('data-done', 'true')
    await pressEnterOn(page, dialog.getByRole('button', { name: COPY['school.next'] }))

    // Lesson 3 — large silhouette targets (>=160 px), keyboard choice; accessible name only.
    const shapeLesson = dialog.locator('[data-lesson="shape.carrot"]')
    for (const choice of await shapeLesson.locator('.silhouette-choice').all()) {
      const box = await choice.boundingBox()
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(160)
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(160)
    }
    await expect(shapeLesson.locator('.silhouette-choice').first()).toHaveText('')
    await pressEnterOn(page, shapeLesson.getByRole('button', { name: COPY['lesson.shape.carrot'] }))
    await expect(shapeLesson).toHaveAttribute('data-done', 'true')
    await expect(shapeLesson.getByRole('button', { name: COPY['lesson.shape.carrot'] }))
      .toHaveClass(/correct/)

    await waitForChapter(page, 'garden')
    await pressEnterOn(page, dialog.getByRole('button', { name: COPY['school.finish'] }))
    const complete = dialog.locator('.school-complete')
    await expect(complete).toBeVisible()
    await expect(complete).toBeFocused()

    // Close the panel with the keyboard.
    const close = dialog.getByRole('button', { name: COPY['panel.close'] })
    await pressEnterOn(page, close)
    await expect(dialog).toBeHidden()

    const inventory = page.getByRole('list', { name: COPY['hud.inventory'] })
    await expect(inventory).toContainText(`${COPY['item.seeds']} 1`)
    await expect(page.getByText(COPY['objective.garden'])).toBeVisible()

    // Read-only hook cross-checks the same hand-off.
    const snapshot = await page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
    expect(snapshot?.inventory.seeds).toBe(1)
    expect(snapshot?.quest.chapter).toBe('garden')
    expect(snapshot?.world.unlockedZones).toContain('garden')
    expect(snapshot?.rewards.stars).toBe(6)
  })
})
