import { expect, test, type Page } from '@playwright/test'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_SPAWN } from '../../src/game/factory'
import type { SaveState } from '../../src/game/types'
import { enterZone } from '../../src/game/world'
import { distanceToCollider, PLAYER_RADIUS } from '../../src/engine/collision/colliders'
import { FACTORY_MODEL, FACTORY_THRESHOLD, VILLAGE_MODEL } from '../../src/engine/collision/worldModels'
import { VILLAGE_DOORS } from '../../src/engine/village/doors'
import { ZONE_ANCHORS } from '../../src/engine/worldLayout'
import { factoryReadySave, galleryReadySave, gardenReadySave } from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { collectConsoleErrors } from './helpers/console'
import { walkTo } from './helpers/walk'
import {
  captureEvidence,
  CONTACT_EPSILON,
  driveToward,
  orbitCameraBy,
  startContactRecorder,
  stopContactRecorder,
  type ContactRecorder,
} from './helpers/collision'

test.describe.configure({ timeout: 180_000 })
test.use({ trace: 'off' })

const consoleErrors: string[] = []
test.beforeEach(({ page }) => {
  consoleErrors.length = 0
  collectConsoleErrors(page, consoleErrors)
})
test.afterEach(() => {
  expect(consoleErrors).toEqual([])
})

const CONTACT_MIN = PLAYER_RADIUS - CONTACT_EPSILON
const SCHOOL_STEP = VILLAGE_DOORS.school
const FACTORY_STEP = VILLAGE_DOORS.factory
const GALLERY_STEP = VILLAGE_DOORS.gallery
const SCHOOL_RISER = SCHOOL_STEP.step.riserHeight
const FACTORY_RISER = FACTORY_STEP.step.riserHeight
const GALLERY_RISER = GALLERY_STEP.step.riserHeight
const FACTORY_APPROACH = ZONE_ANCHORS.factory

async function continueFromTitle(
  page: Page,
  heading: string = COPY['hud.plaza'],
): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: COPY['title.continue'] }).click()
  await expect(page.getByRole('heading', { name: heading })).toBeVisible()
}

function promptText(page: Page): Promise<string> {
  return page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
}

async function expectPrompt(page: Page, text: string): Promise<void> {
  try {
    await expect.poll(() => promptText(page), {
      message: `expected interaction prompt "${text}"`,
    }).toContain(text)
  } catch (error) {
    const diagnostic = await page.evaluate(() => {
      const api = window.__ECOCRAYON__
      return {
        pose: api?.playerPosition() ?? null,
        playerYaw: api?.playerYaw() ?? null,
        cameraYaw: api?.cameraYaw() ?? null,
        prompt: document.querySelector('.hud-interact')?.textContent ?? '',
      }
    })
    throw new Error(`missing prompt "${text}" at ${JSON.stringify(diagnostic)}`, { cause: error })
  }
}

function playerPosition(page: Page) {
  return page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
}

function snapshot(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => window.__ECOCRAYON__?.snapshot() ?? null)
}

async function storedSave(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => {
    const raw = window.localStorage.getItem('ecocrayon-save')
    if (raw === null) return null
    return (JSON.parse(raw) as { state: SaveState }).state
  })
}

function entity(model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL, id: string) {
  const solid = model.solids.find((entry) => entry.id === id)
  if (!solid) throw new Error(`missing solid ${id}`)
  return solid
}

function distanceTo(model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL, id: string, point: { x: number; z: number }): number {
  return distanceToCollider(point, entity(model, id).shape)
}

/** A valid current save already inside the factory, staged via the real reducer. */
function factoryStagedSave(): SaveState {
  return enterZone(factoryReadySave(), 'factory', FACTORY_APPROACH, FACTORY_SPAWN)
}

/** A stable sample value or null when the recorder saw none. */
function ySample(recorder: ContactRecorder, target: number, tolerance = 1e-3): number | null {
  const hit = recorder.samples.find((sample) => Math.abs(sample.y - target) <= tolerance)
  return hit?.y ?? null
}

function expectRisers(recorder: ContactRecorder, riser: number): void {
  expect(ySample(recorder, riser)).not.toBeNull()
  expect(ySample(recorder, riser * 2)).not.toBeNull()
  const lower = recorder.samples.findIndex((sample) => Math.abs(sample.y - riser) <= 1e-3)
  const upper = recorder.samples.findIndex((sample) => Math.abs(sample.y - riser * 2) <= 1e-3)
  expect(lower).toBeGreaterThanOrEqual(0)
  expect(upper).toBeGreaterThan(lower)
}

function expectNoPenetration(recorder: ContactRecorder): void {
  expect(recorder.frames).toBeGreaterThan(10)
  expect(recorder.violations).toEqual([])
  expect(recorder.minDistance, `closest solid ${recorder.minSolidId ?? 'none'}`)
    .toBeGreaterThanOrEqual(CONTACT_MIN)
}

function expectGroundY(save: SaveState | null, scene: 'village' | 'factory'): void {
  expect(save).not.toBeNull()
  expect(save!.world.positions[scene].y).toBe(0)
}

test.describe('step traversal', () => {
  test('school door stack lifts both risers and settles to the flat ground', async ({ page }) => {
    await seedSave(page, gardenReadySave())
    await continueFromTitle(page)

    await walkTo(page, { x: 0, z: -12.4 })
    const before = await playerPosition(page)
    expect(before?.y).toBe(0)

    await startContactRecorder(page, VILLAGE_MODEL.solids)
    await driveToward(page, { x: 0, z: -15.5 }, { maxFrames: 75, stopOnStall: 8 })
    const up = await playerPosition(page)
    expect(up).not.toBeNull()
    expect(up!.y).toBeCloseTo(SCHOOL_RISER * 2, 2)
    // The door leaf protrudes from the wall, so the body stops on the upper
    // landing but never reaches the wall face.
    expect(up!.z).toBeGreaterThan(-14.1)
    expect(distanceTo(VILLAGE_MODEL, 'village.school.door', up!)).toBeGreaterThanOrEqual(CONTACT_MIN)
    await expectPrompt(page, COPY['prompt.school'])
    // The school sits behind the default camera at the spawn; face it for the
    // evidence shot with a real mouse drag, then restore the camera.
    await orbitCameraBy(page, Math.PI)
    await captureEvidence(page, 'E02-school-door-step')
    await orbitCameraBy(page, -Math.PI)

    await driveToward(page, { x: 0, z: -11.8 }, { maxFrames: 75, stopOnStall: 8 })
    const down = await playerPosition(page)
    expect(down).not.toBeNull()
    expect(down!.y).toBe(0)
    expect(down!.z).toBeGreaterThan(-13.1)

    const recorder = await stopContactRecorder(page)
    expectNoPenetration(recorder)
    expectRisers(recorder, SCHOOL_RISER)
    expect(recorder.samples.at(-1)?.y).toBe(0)

    expect((await snapshot(page))?.world.positions.village.y).toBe(0)
    expectGroundY(await storedSave(page), 'village')
  })

  test('factory door stack lifts both risers and keeps saved ground y', async ({ page }) => {
    const staged = factoryReadySave()
    staged.world.positions.village = { x: FACTORY_APPROACH.x, y: 0, z: FACTORY_APPROACH.z }
    await seedSave(page, staged)
    await continueFromTitle(page)
    await startContactRecorder(page, VILLAGE_MODEL.solids)

    await driveToward(page, { x: FACTORY_STEP.face.x, z: FACTORY_STEP.face.z + 1 }, { maxFrames: 75, stopOnStall: 8 })
    const factoryUp = await playerPosition(page)
    expect(factoryUp).not.toBeNull()
    expect(factoryUp!.y).toBeCloseTo(FACTORY_RISER * 2, 2)
    expect(factoryUp!.z).toBeGreaterThan(FACTORY_STEP.face.z - 0.6)
    await expectPrompt(page, COPY['prompt.factory'])

    await driveToward(page, { x: FACTORY_STEP.face.x, z: FACTORY_STEP.face.z - 2.2 }, { maxFrames: 75, stopOnStall: 8 })
    expect((await playerPosition(page))?.y).toBe(0)

    const recorder = await stopContactRecorder(page)
    expectNoPenetration(recorder)
    expectRisers(recorder, FACTORY_RISER)
    expect(recorder.samples.at(-1)?.y).toBe(0)
    expect((await snapshot(page))?.world.positions.village.y).toBe(0)
    expectGroundY(await storedSave(page), 'village')
  })

  test('gallery door stack lifts both risers and keeps saved ground y', async ({ page }) => {
    await seedSave(page, galleryReadySave())
    await continueFromTitle(page)

    await walkTo(page, ZONE_ANCHORS.plaza)
    await walkTo(page, ZONE_ANCHORS.gallery)
    await walkTo(page, { x: GALLERY_STEP.face.x + 1.8, z: GALLERY_STEP.face.z })
    await startContactRecorder(page, VILLAGE_MODEL.solids)
    await driveToward(page, { x: GALLERY_STEP.face.x - 1.5, z: GALLERY_STEP.face.z }, { maxFrames: 75, stopOnStall: 8 })
    const galleryUp = await playerPosition(page)
    expect(galleryUp).not.toBeNull()
    expect(galleryUp!.y).toBeCloseTo(GALLERY_RISER * 2, 2)
    expect(galleryUp!.x).toBeGreaterThan(GALLERY_STEP.face.x - 0.6)
    await expectPrompt(page, COPY['prompt.gallery'])

    await driveToward(page, { x: GALLERY_STEP.face.x + 1.8, z: GALLERY_STEP.face.z }, { maxFrames: 75, stopOnStall: 8 })
    expect((await playerPosition(page))?.y).toBe(0)

    const recorder = await stopContactRecorder(page)
    expectNoPenetration(recorder)
    expectRisers(recorder, GALLERY_RISER)
    expect(recorder.samples.at(-1)?.y).toBe(0)
    expect((await snapshot(page))?.world.positions.village.y).toBe(0)
    expectGroundY(await storedSave(page), 'village')
  })

  test('factory threshold lifts its authored height, the doorway stop stays reachable, and y settles', async ({ page }) => {
    await seedSave(page, factoryStagedSave())
    await continueFromTitle(page, COPY['hud.factory'])

    // Walk well clear of the threshold first so the lift is observed from ground.
    await walkTo(page, { x: 0, z: 2 })
    expect((await playerPosition(page))?.y).toBe(0)
    await startContactRecorder(page, FACTORY_MODEL.solids)

    await driveToward(page, { x: 0, z: 8 }, { maxFrames: 75, stopOnStall: 8 })
    const threshold = await playerPosition(page)
    expect(threshold).not.toBeNull()
    expect(threshold!.y).toBeCloseTo(FACTORY_THRESHOLD.top, 3)
    expect(threshold!.z).toBeLessThan(4.5)
    expect(distanceTo(FACTORY_MODEL, 'factory.door', threshold!)).toBeGreaterThanOrEqual(CONTACT_MIN)
    await expectPrompt(page, COPY['prompt.factory.exit'])

    await driveToward(page, { x: 0, z: 0.5 }, { maxFrames: 75, stopOnStall: 8 })
    expect((await playerPosition(page))?.y).toBe(0)

    const recorder = await stopContactRecorder(page)
    expectNoPenetration(recorder)
    expect(recorder.samples.every((sample) => sample.y <= FACTORY_THRESHOLD.top + 1e-3)).toBe(true)
    expect(ySample(recorder, FACTORY_THRESHOLD.top)).not.toBeNull()
    expect(recorder.samples.at(-1)?.y).toBe(0)

    expect((await snapshot(page))?.world.positions.factory.y).toBe(0)
    expectGroundY(await storedSave(page), 'factory')
  })
})
