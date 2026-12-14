import { expect, test, type Page } from '@playwright/test'
import { advance } from '../../src/game/advance'
import { COPY } from '../../src/game/data/copy.vi'
import { FACTORY_SPAWN } from '../../src/game/factory'
import { initialSave } from '../../src/game/initial'
import type { SaveState } from '../../src/game/types'
import { enterZone } from '../../src/game/world'
import { distanceToCollider, PLAYER_RADIUS } from '../../src/engine/collision/colliders'
import { FACTORY_MODEL, modelForScene, VILLAGE_MODEL } from '../../src/engine/collision/worldModels'
import { GARDEN_BED, GARDEN_CAN } from '../../src/engine/village/gardenPoints'
import { VILLAGE_DOORS } from '../../src/engine/village/doors'
import { ZONE_ANCHORS } from '../../src/engine/worldLayout'
import {
  completedSave,
  factoryReadySave,
  galleryReadySave,
  gardenReadySave,
  studioReadySave,
} from '../fixtures/saves'
import { seedSave } from './helpers/fixtures'
import { walkTo, walkToPrompt } from './helpers/walk'
import {
  captureEvidence,
  CONTACT_EPSILON,
  driveToward,
  nextFrame,
  orbitCameraBy,
  startContactRecorder,
  stopContactRecorder,
  type ContactRecorder,
} from './helpers/collision'

test.describe.configure({ timeout: 120_000 })
// These specs use screenshots as evidence; trace capture can race the
// software-GL context teardown on this host.
test.use({ trace: 'off' })

const CONTACT_MIN = PLAYER_RADIUS - CONTACT_EPSILON
/** Contact proof is a touch, not a body-length gap. */
const CONTACT_MAX = PLAYER_RADIUS + 0.08
/** South fence rail of the garden. */
const GARDEN_SOUTH_FENCE_ID = 'village.garden.fence.2'
const GARDEN_GATE = { x: 12, z: -3 }
const FACTORY_APPROACH = ZONE_ANCHORS.factory
const FACTORY_CRATE = { x: 11.3, z: 11.45 }
const FACTORY_CRATE_STAGE = { x: 9.8, z: 10.7 }
const STUDIO_BENCH = { x: -12.1, z: 11.55 }
const STUDIO_PLANT = { x: -11.05, z: 11.2 }
const GALLERY_BENCH = { x: -11.7, z: -5.45 }
const GALLERY_PLANTER = { x: -12.1, z: -3.3 }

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
    throw new Error(
      `missing prompt "${text}" at ${JSON.stringify(diagnostic)}`,
      { cause: error },
    )
  }
}

function entity(model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL, id: string) {
  const solid = model.solids.find((entry) => entry.id === id)
  if (!solid) throw new Error(`missing solid ${id}`)
  return solid
}

function distanceTo(model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL, id: string, point: { x: number; z: number }): number {
  return distanceToCollider(point, entity(model, id).shape)
}

/** The body must touch the named solid without entering its radius. */
function expectContact(
  model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL,
  id: string,
  pose: { x: number; z: number },
): void {
  const distance = distanceTo(model, id, pose)
  const where = `at (${pose.x.toFixed(3)}, ${pose.z.toFixed(3)}), distance ${distance.toFixed(3)}`
  expect(distance, `expected body contact with ${id} ${where}`).toBeGreaterThanOrEqual(CONTACT_MIN)
  expect(distance, `expected body contact with ${id} ${where}`).toBeLessThanOrEqual(CONTACT_MAX)
}

/** Every sampled frame must keep the full 0.4 m body radius outside solids. */
function expectNoPenetration(recorder: ContactRecorder): void {
  expect(recorder.frames).toBeGreaterThan(10)
  expect(recorder.violations).toEqual([])
  expect(recorder.minDistance, `closest solid ${recorder.minSolidId ?? 'none'}`)
    .toBeGreaterThanOrEqual(CONTACT_MIN)
}

function expectSaveGroundY(save: SaveState | null, scene: 'village' | 'factory'): void {
  expect(save).not.toBeNull()
  expect(save!.world.positions[scene].y).toBe(0)
}

async function storedSave(page: Page): Promise<SaveState | null> {
  return page.evaluate(() => {
    const raw = window.localStorage.getItem('ecocrayon-save')
    if (raw === null) return null
    return (JSON.parse(raw) as { state: SaveState }).state
  })
}

/** Only the tutorial is done: the garden gate bar is still a real solid. */
function tutorialDoneSave(): SaveState {
  const base: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  return advance(base, { type: 'TUTORIAL_DONE' })
}

/** A valid current save already inside the factory, staged via the real reducer. */
function factoryStagedSave(): SaveState {
  return enterZone(factoryReadySave(), 'factory', FACTORY_APPROACH, FACTORY_SPAWN)
}

/**
 * Segment staging: keep the fixture's valid save and move only the saved
 * village ground pose to a clear approach. The spec still reaches the contact
 * with real keyboard movement; no hook mutates state.
 */
function villageStagedSave(save: SaveState, point: { x: number; z: number }): SaveState {
  return {
    ...save,
    world: {
      ...save.world,
      positions: {
        ...save.world.positions,
        village: { x: point.x, y: 0, z: point.z },
      },
    },
  }
}

test.describe('collision', () => {
  test('locked garden gate stops a sprint without letting the body through', async ({ page }) => {
    await seedSave(page, tutorialDoneSave())
    await continueFromTitle(page)

    const locked = modelForScene('village', false)
    await startContactRecorder(page, locked.solids)
    await walkTo(page, { x: 9.5, z: -3 })
    const drive = await driveToward(page, { x: 13, z: -3 }, { run: true, stopOnStall: 6 })

    expect(drive.keys).toContain('ShiftLeft')
    expect(drive.end.x).toBeLessThan(11.46)
    expect(Math.abs(drive.end.z + 3)).toBeLessThan(0.75)
    await expectPrompt(page, COPY['prompt.locked.garden'])
    expect((await page.evaluate(() => window.__ECOCRAYON__?.snapshot().world.sceneId))).toBe('village')

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('garden can, bed and fence keep a sprinting diagonal body outside', async ({ page }) => {
    await seedSave(page, gardenReadySave())
    await continueFromTitle(page)

    await startContactRecorder(page, VILLAGE_MODEL.solids)

    // Fence first: approach the open garden from the plaza side.
    await walkTo(page, { x: 14, z: 3.5 })
    const fence = await driveToward(page, { x: 14, z: -2 }, { run: true, stopOnStall: 6 })
    expect(fence.keys.filter((key) => key.startsWith('Key'))).toHaveLength(1)
    expectContact(VILLAGE_MODEL, GARDEN_SOUTH_FENCE_ID, fence.end)

    // The published gate approach and prompt are reachable by real walking.
    await walkTo(page, { x: 8.3, z: -3 })
    await walkTo(page, GARDEN_GATE)
    await expectPrompt(page, COPY['prompt.garden'])
    await walkTo(page, { x: 14.5, z: -2.4 })

    // Watering can: diagonal sprint into its authored circular solid.
    const can = await driveToward(page, GARDEN_CAN, { run: true, stopOnStall: 6 })
    expect(can.keys).toContain('ShiftLeft')
    expect(can.keys.filter((key) => key.startsWith('Key')).length).toBeGreaterThanOrEqual(2)
    expectContact(VILLAGE_MODEL, 'village.garden.can', can.end)
    // The can is south of the default camera; face it for the evidence shot.
    await orbitCameraBy(page, Math.PI)
    await captureEvidence(page, 'E04-garden-watering-can')
    await orbitCameraBy(page, -Math.PI)

    // Working bed: its trim/post footprint is the collider, not the soil mesh.
    await walkTo(page, { x: 15.3, z: -2.2 })
    const bed = await driveToward(page, GARDEN_BED, { run: true, stopOnStall: 6 })
    expectContact(VILLAGE_MODEL, 'village.garden.bed.0', bed.end)

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('factory exterior crate stops a sprint contact', async ({ page }) => {
    const staged = factoryReadySave()
    staged.world.positions.village = { x: FACTORY_CRATE_STAGE.x, y: 0, z: FACTORY_CRATE_STAGE.z }
    await seedSave(page, staged)
    await continueFromTitle(page)
    // A short closed-loop move lets the R3F input listeners attach before the
    // contact drive; the segment starts at the free west-side staging point.
    await walkTo(page, { x: FACTORY_CRATE_STAGE.x, z: FACTORY_CRATE_STAGE.z - 1.1 })
    await startContactRecorder(page, VILLAGE_MODEL.solids)
    const crate = await driveToward(page, FACTORY_CRATE, { run: true, stopOnStall: 6 })
    expect(crate.keys).toContain('ShiftLeft')
    expectContact(VILLAGE_MODEL, 'village.factory.crate.0', crate.end)
    await captureEvidence(page, 'E05-factory-crate')

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('factory walls, corner, station and doorway stop stay outside the body', async ({ page }) => {
    await seedSave(page, factoryStagedSave())
    await continueFromTitle(page, COPY['hud.factory'])
    await startContactRecorder(page, FACTORY_MODEL.solids)

    // Clear of the interior storage props, sprint straight into each side wall.
    await walkTo(page, { x: 0, z: 0 })
    const east = await driveToward(page, { x: 9, z: 0 }, { run: true, stopOnStall: 6 })
    expect(east.keys).toContain('ShiftLeft')
    expectContact(FACTORY_MODEL, 'factory.wall.east', east.end)
    await captureEvidence(page, 'E09-factory-wall')

    // South doorway: the closed door leaf is the reachable stop.
    const door = await driveToward(page, { x: 0, z: 8 }, { run: true, stopOnStall: 6 })
    expectContact(FACTORY_MODEL, 'factory.door', door.end)
    // The door leaf can nudge the body sideways by a few centimetres; two
    // real frames toward the leaf centre restore the 90° prompt cone.
    await driveToward(page, { x: 0, z: 8 }, { maxFrames: 2, stopWithin: 0 })
    await expectPrompt(page, COPY['prompt.factory.exit'])

    const west = await driveToward(page, { x: -9, z: 0 }, { run: true, stopOnStall: 6 })
    expect(west.keys).toContain('ShiftLeft')
    expect(west.end.x).toBeCloseTo(-6.45, 1)
    expectContact(FACTORY_MODEL, 'factory.wall.west', west.end)
    expect(distanceTo(FACTORY_MODEL, 'factory.station.receive', west.end)).toBeGreaterThanOrEqual(CONTACT_MIN)

    // A station stand is solid and still offers its current-step prompt.
    await walkTo(page, { x: -3.4, z: -0.5 })
    const station = await driveToward(page, { x: -5.6, z: -3.4 }, { run: true, stopOnStall: 6 })
    expectContact(FACTORY_MODEL, 'factory.station.receive', station.end)
    await expectPrompt(page, COPY['factory.station.receive'])

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('studio bench stops a sprinting diagonal body', async ({ page }) => {
    await seedSave(page, villageStagedSave(studioReadySave(), { x: -13.2, z: 10.2 }))
    await continueFromTitle(page)
    await nextFrame(page)
    await startContactRecorder(page, VILLAGE_MODEL.solids)

    const bench = await driveToward(page, STUDIO_BENCH, { run: true, stopOnStall: 6 })
    expect(bench.keys.filter((key) => key.startsWith('Key')).length).toBeGreaterThanOrEqual(2)
    expectContact(VILLAGE_MODEL, 'village.studio.bench', bench.end)
    await captureEvidence(page, 'E10-studio-bench')

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('studio planter stops a sprint from its clear east side', async ({ page }) => {
    await seedSave(page, villageStagedSave(studioReadySave(), { x: -9.4, z: 11.2 }))
    await continueFromTitle(page)
    await nextFrame(page)
    await startContactRecorder(page, VILLAGE_MODEL.solids)

    const plant = await driveToward(page, STUDIO_PLANT, { run: true, stopOnStall: 6 })
    expectContact(VILLAGE_MODEL, 'village.studio.plant', plant.end)

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('gallery bench stops a sprint contact', async ({ page }) => {
    await seedSave(page, galleryReadySave())
    await continueFromTitle(page)
    await startContactRecorder(page, VILLAGE_MODEL.solids)

    await walkTo(page, VILLAGE_DOORS.gallery.approach)
    await walkToPrompt(page, VILLAGE_DOORS.gallery.trigger, COPY['prompt.gallery'])

    await walkTo(page, { x: -10.2, z: -4.4 })
    const bench = await driveToward(page, GALLERY_BENCH, { run: true, stopOnStall: 6 })
    expectContact(VILLAGE_MODEL, 'village.gallery.bench', bench.end)
    await captureEvidence(page, 'E12-gallery-bench')

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('gallery bench corner and planter keep the body outside', async ({ page }) => {
    await seedSave(page, villageStagedSave(galleryReadySave(), { x: -10.2, z: -7.6 }))
    await continueFromTitle(page)
    await nextFrame(page)
    await startContactRecorder(page, VILLAGE_MODEL.solids)

    // A true box corner: approach the south-east corner from outside both faces.
    const corner = await driveToward(page, { x: -12.1, z: -6 }, { run: true, stopOnStall: 8 })
    const benchSolid = entity(VILLAGE_MODEL, 'village.gallery.bench')
    if (benchSolid.shape.kind !== 'box') throw new Error('bench must be a box')
    const outsideX = Math.abs(corner.end.x - benchSolid.shape.x) - benchSolid.shape.hw
    const outsideZ = Math.abs(corner.end.z - benchSolid.shape.z) - benchSolid.shape.hd
    expect(outsideX).toBeGreaterThan(0.05)
    expect(outsideZ).toBeGreaterThan(0.05)
    expectContact(VILLAGE_MODEL, 'village.gallery.bench', corner.end)

    // Clear the bench eastward, then approach the planter from the open east.
    await walkTo(page, { x: -9.5, z: -6.5 })
    await walkTo(page, { x: -9.5, z: -3.2 })
    const planter = await driveToward(page, GALLERY_PLANTER, { run: true, stopOnStall: 6 })
    expectContact(VILLAGE_MODEL, 'village.gallery.planter', planter.end)

    await stopContactRecorder(page).then(expectNoPenetration)
  })

  test('published village routes reach every door approach and prompt', async ({ page }) => {
    test.setTimeout(240_000)
    await seedSave(page, completedSave())
    await continueFromTitle(page)
    await nextFrame(page)

    const routes = [
      { zone: 'school', points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.school] },
      { zone: 'factory', points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.factory] },
      { zone: 'studio', points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.studio] },
      { zone: 'gallery', points: [ZONE_ANCHORS.plaza, ZONE_ANCHORS.gallery] },
    ] as const

    const doorPrompts = {
      school: COPY['prompt.school'],
      factory: COPY['prompt.factory'],
      studio: COPY['prompt.studio'],
      gallery: COPY['prompt.gallery'],
    } as const

    for (const [index, route] of routes.entries()) {
      // Each route starts at the plaza spawn. Reloading restores that staging
      // point without mutating state or teleporting through a hook.
      if (index > 0) await continueFromTitle(page)
      for (const point of route.points) await walkTo(page, point)
      await walkTo(page, VILLAGE_DOORS[route.zone].approach)
      await walkToPrompt(page, VILLAGE_DOORS[route.zone].trigger, doorPrompts[route.zone])
    }

    // Garden route: plaza → anchor → gate (prompt) → bed approach. The
    // published gate-to-bed corridor passes the solid watering can, so real
    // navigation uses the same clear midpoint as the garden spec.
    await continueFromTitle(page)
    await walkTo(page, ZONE_ANCHORS.plaza)
    await walkTo(page, ZONE_ANCHORS.garden)
    await driveToward(page, VILLAGE_DOORS.garden.approach, { maxFrames: 30, stopWithin: 0.35 })
    await expectPrompt(page, COPY['prompt.garden'])
    await walkTo(page, GARDEN_GATE)
    await walkTo(page, { x: 13, z: -2.4 })
    await walkTo(page, { x: 15.5, z: -2.2 })
    await walkTo(page, { x: 16.4, z: -2.2 })
    await walkTo(page, { x: GARDEN_BED.x - 1.91, z: GARDEN_BED.z })
    const pose = await page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
    expect(pose).not.toBeNull()
    expect(Math.hypot(pose!.x - GARDEN_BED.x, pose!.z - GARDEN_BED.z)).toBeGreaterThan(1)
    expectSaveGroundY(await storedSave(page), 'village')
  })
})
