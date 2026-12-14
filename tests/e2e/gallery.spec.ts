import { expect, test, type Locator, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import type { SaveState } from '../../src/game/types'
import { completedSave, galleryReadySave } from '../fixtures/saves'
import { seedPaintingImages, seedSave } from './helpers/fixtures'
import { walkAndInteract, walkTo } from './helpers/walk'

test.describe.configure({ timeout: 120_000 })

/** The standing anchor clear of the gallery building's east face. */
const GALLERY_ANCHOR = { x: -10, z: -3 }
/** The gallery door trigger on the east face. */
const GALLERY_DOOR = { x: -13, z: -1.1 }

/** A tiny generated 48×36 WebP; test data only, never a shipped asset. */
const PAINTING_IMAGE = 'data:image/webp;base64,'
  + 'UklGRnABAABXRUJQVlA4TGMBAAAvL8AIADfCoG0kR6MnV/kjuX7/k6HBNLJtJx+LRKFQmf7LSBJHHS/dex23jeRIvT4J/9unyz+eTcDdVXdXzX9MXSWJjJpIEokokUgSSkghhSRKQDAFFFCQgkSlgKgQJColA5WoQAYyUIEMRCAd6RyBcIRzOAIczu5wsIMd7PB1P7LS0Yw681N+mY+yJYsyQIPSQBVUit6z8w1ujX9r+unzqx23s+993+r/F+s67XcD17ZtKwl2d3e3wqaxJf//m+x7zMeI/jNy28YRNW3baX/h/SO5tmW7lBzrkkN4tq6jO9o3bDLWbfQL/W3yz17237k3LpjI17oTEoF4rtoZr3AVG38sW2mPlriOiS+aKbeGC1zHJpIuNQdzXMcmnCo2+jMQxIWShXpvit+crG8pSdrGUACY17ES1PVaFXDpcOXARjE2moSb+Cs8k60u427HsyMo253tQNrJPIHW3twTE00R7xMAAA=='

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

function rawSave(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('ecocrayon-save'))
}

function playerPosition(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

function expectedDate(at: number): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(at))
}

async function continueFromTitle(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()
}

/** Stage on the plaza, approach the gallery anchor, then the door prompt. */
async function enterGallery(page: Page): Promise<Locator> {
  await continueFromTitle(page)
  await expect(page.getByText(COPY['objective.gallery'])).toBeVisible()
  await walkTo(page, GALLERY_ANCHOR)
  await walkAndInteract(
    page,
    GALLERY_DOOR,
    async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
    { stage: GALLERY_ANCHOR },
  )
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName(COPY['gallery.title'])
  return dialog
}

test.describe('gallery', () => {
  test('hangs the newest painting, then opens dated achievements and certificate', async ({ page }) => {
    await seedSave(page, galleryReadySave())
    await seedPaintingImages(page, { 'painting-1': PAINTING_IMAGE, 'painting-2': PAINTING_IMAGE })
    const gallery = await enterGallery(page)

    await expect(gallery.locator('figure')).toHaveCount(3)
    const playerFrame = gallery.locator('.gallery-frame-player')
    await expect(playerFrame).toContainText(COPY['gallery.yourPainting'])
    await expect(playerFrame).toContainText('Tranh hai')
    await expect(playerFrame.locator('img')).toHaveAttribute('alt', 'Tranh hai')

    const title = gallery.getByLabel(COPY['gallery.titleLabel'])
    await expect(title).toHaveValue('Tranh hai')
    await title.fill('Khu vườn của em')
    await gallery.getByRole('button', { name: COPY['gallery.hang'] }).click()

    await expect(gallery.getByRole('status')).toHaveText(COPY['gallery.hung'])
    await expect.poll(
      async () => (await snapshot(page))?.rewards.stars ?? null,
      { message: 'expected the hang to grant the final two stars' },
    ).toBe(18)

    const hung = await snapshot(page)
    expect(hung?.rewards.badges).toContain('master')
    expect(hung?.rewards.awarded).toContain('cert.maker')
    expect(hung?.paintings.at(-1)?.title).toBe('Khu vườn của em')
    expect(hung?.quest.chapter).toBe('complete')
    const at = hung?.flags.certificateAt ?? null
    expect(Number.isFinite(at)).toBe(true)
    if (at === null) throw new Error('Expected a certificate timestamp')

    await gallery.getByRole('button', { name: COPY['gallery.viewCertificate'] }).click()
    const certificate = page.getByRole('dialog')
    await expect(certificate).toHaveAccessibleName(COPY['certificate.title'])
    await expect(certificate).toContainText(COPY['certificate.awardedTo'])
    await expect(certificate).toContainText('Bin')
    await expect(certificate.locator('time')).toHaveAttribute('datetime', new Date(at).toISOString())
    await expect(certificate.locator('time')).toHaveText(expectedDate(at))
    await expect.poll(
      async () => (await snapshot(page))?.flags.certificateSeen ?? null,
      { message: 'expected opening the certificate to mark it seen' },
    ).toBe(true)

    await certificate.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect(certificate).toBeHidden()

    await page.getByRole('button', { name: COPY['pause.title'] }).click()
    const pause = page.getByRole('dialog')
    await expect(pause).toHaveAccessibleName(COPY['pause.title'])
    await expect(pause.getByRole('button', { name: COPY['pause.resume'] })).toBeVisible()
    await pause.getByRole('button', { name: COPY['pause.achievements'] }).click()

    const achievements = page.getByRole('dialog')
    await expect(achievements).toHaveAccessibleName(COPY['achievements.title'])
    await expect(achievements.locator('li')).toHaveCount(5)
    await expect(achievements.locator('li').filter({ hasText: COPY['achievements.earned'] })).toHaveCount(5)
    await expect(achievements).toContainText('5/5')

    await achievements.getByRole('button', { name: COPY['panel.close'] }).click()
    await expect(achievements).toBeHidden()

    await page.getByRole('button', { name: COPY['pause.title'] }).click()
    const pauseAgain = page.getByRole('dialog')
    await expect(pauseAgain).toHaveAccessibleName(COPY['pause.title'])
    await pauseAgain.getByRole('button', { name: COPY['pause.certificate'] }).click()

    const reopened = page.getByRole('dialog')
    await expect(reopened).toHaveAccessibleName(COPY['certificate.title'])
    await expect(reopened.locator('time')).toHaveAttribute('datetime', new Date(at).toISOString())
    expect((await snapshot(page))?.flags.certificateAt).toBe(at)
    expect((await storedSave(page))?.state.flags.certificateAt).toBe(at)
  })

  test('practice keeps the gallery hang inert and the durable save untouched', async ({ page }) => {
    await seedSave(page, completedSave())
    await seedPaintingImages(page, { 'painting-1': PAINTING_IMAGE, 'painting-2': PAINTING_IMAGE })
    await continueFromTitle(page)
    await expect(page.getByText(COPY['objective.complete'])).toBeVisible()
    await walkAndInteract(
      page,
      GALLERY_DOOR,
      async () => page.evaluate(() => document.querySelector('[role="dialog"]') !== null),
      { stage: GALLERY_ANCHOR },
    )

    const durableBefore = await snapshot(page)
    const storedBefore = await rawSave(page)
    const poseBefore = await playerPosition(page)
    expect(durableBefore).not.toBeNull()
    expect(storedBefore).not.toBeNull()
    expect(poseBefore).not.toBeNull()

    const choice = page.getByRole('dialog')
    await expect(choice).toBeVisible()
    await expect(choice).toHaveAccessibleName(COPY['practice.title'])
    await expect(choice).toContainText(COPY['practice.description'])
    await choice.getByRole('button', { name: COPY['practice.enter'] }).click()

    const practice = page.getByRole('dialog')
    await expect(practice).toHaveAccessibleName(COPY['gallery.title'])
    await expect(practice.locator('figure')).toHaveCount(3)
    const hang = practice.getByRole('button', { name: COPY['gallery.practiceHang'] })
    await expect(hang).toBeVisible()
    await expect(hang).toHaveText(COPY['gallery.practiceHang'])
    await expect(hang).toBeDisabled()

    await practice.getByRole('button', { name: COPY['practice.exit'] }).click()
    await expect(practice).toBeHidden()
    await expect(page.getByRole('heading', { name: COPY['hud.plaza'] })).toBeVisible()

    expect(await snapshot(page)).toEqual(durableBefore)
    expect(await rawSave(page)).toBe(storedBefore)
    await expect.poll(async () => {
      const pose = await playerPosition(page)
      if (pose === null || poseBefore === null) return Number.POSITIVE_INFINITY
      return Math.hypot(pose.x - poseBefore.x, pose.z - poseBefore.z)
    }, { message: 'expected practice to restore the pre-entry door pose' }).toBeLessThan(0.75)
  })
})
