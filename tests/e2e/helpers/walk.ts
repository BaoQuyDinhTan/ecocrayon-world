import { expect, type Locator, type Page } from '@playwright/test'
import { COPY } from '../../../src/game/data/copy.vi'
import type { Chapter, PanelId } from '../../../src/game/types'

/**
 * Closed-loop camera-relative steering. Each tick reads the ground position and
 * camera yaw from the read-only hook, picks the W/A/S/D quadrant that points at
 * the target, and yields one animation frame. It never assumes a key or a
 * duration, and the default deadline fails with the target and last position
 * instead of hanging.
 */
export async function walkTo(
  page: Page,
  target: { x: number; z: number },
  opts: { timeout?: number } = {},
): Promise<void> {
  const timeout = opts.timeout ?? 20_000
  const deadline = Date.now() + timeout
  let last: { x: number; z: number } | null = null
  let previous: { x: number; z: number } | null = null
  const keys = new Set<string>()
  try {
    while (true) {
      const state = await page.evaluate(([tx, tz]: [number, number]) => {
        const api = window.__ECOCRAYON__
        if (!api) return null
        const p = api.playerPosition()
        return { x: p.x - tx, z: p.z - tz, yaw: api.cameraYaw() }
      }, [target.x, target.z] as [number, number])
      if (!state) throw new Error('test hook missing')
      const position = { x: state.x + target.x, z: state.z + target.z }
      const stalled = previous !== null && previous.x === position.x && previous.z === position.z
      previous = position
      last = position
      if (Math.hypot(state.x, state.z) < 0.9) break
      if (Date.now() > deadline) {
        throw new Error(
          `walkTo timed out after ${timeout} ms toward (${target.x}, ${target.z}); ` +
          `last position (${last.x.toFixed(2)}, ${last.z.toFixed(2)})`,
        )
      }
      const desired = Math.atan2(-state.x, -state.z) // world direction to target
      const rel = Math.atan2(Math.sin(desired - state.yaw), Math.cos(desired - state.yaw))
      const sector = Math.round(rel / (Math.PI / 4)) // 0 fwd, ±1 diagonal, ±2 side, ±3 diagonal, ±4 back
      const next = new Set([
        Math.abs(sector) <= 1 ? 'KeyW' : '',
        Math.abs(sector) >= 3 ? 'KeyS' : '',
        sector === 1 || sector === 2 || sector === 3 ? 'KeyA' : '',
        sector === -1 || sector === -2 || sector === -3 ? 'KeyD' : '',
      ].filter(Boolean))
      // The R3F canvas mounts its input listeners a few frames after the DOM
      // screens. If a held key produced no movement, release and replay it so
      // the press lands after the listener exists instead of being lost.
      if (stalled) {
        for (const k of keys) await page.keyboard.up(k)
        keys.clear()
      }
      for (const k of keys) if (!next.has(k)) await page.keyboard.up(k)
      for (const k of next) if (!keys.has(k)) await page.keyboard.down(k)
      keys.clear()
      for (const k of next) keys.add(k)
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
    }
  } finally {
    for (const k of keys) await page.keyboard.up(k)
  }
  await settlePlayer(page)
}

/**
 * Let the released avatar coast to a stop. Samples the read-only hook once per
 * animation frame and needs three unchanged x/z positions in a row, bounded so
 * a stuck avatar cannot hang the walk. Without this, a 1920×1080 run can press
 * E while the character is still moving between waypoints.
 */
async function settlePlayer(
  page: Page,
  timeout = 1_500,
  stableSamples = 3,
): Promise<void> {
  const deadline = Date.now() + timeout
  let last: { x: number; z: number } | null = null
  let stable = 0
  while (stable < stableSamples) {
    const position = await page.evaluate(() => new Promise<{ x: number; z: number }>((resolve) => {
      requestAnimationFrame(() => {
        const pose = window.__ECOCRAYON__?.playerPosition()
        resolve(pose ? { x: pose.x, z: pose.z } : { x: Number.NaN, z: Number.NaN })
      })
    }))
    stable = last !== null && position.x === last.x && position.z === last.z ? stable + 1 : 0
    last = position
    if (Date.now() > deadline) return
  }
}

/** Poll the read-only chapter hook until the quest reaches `chapter`. */
export async function waitForChapter(page: Page, chapter: Chapter): Promise<void> {
  await expect.poll(
    () => page.evaluate(() => window.__ECOCRAYON__?.chapter() ?? null),
    { message: `expected quest chapter ${chapter}`, timeout: 20_000 },
  ).toBe(chapter)
}

/**
 * Press E and wait for the interaction's outcome: a panel opens, or the scene
 * switches (factory). Walk-in zones need no interact press.
 */
export async function pressInteract(page: Page): Promise<void> {
  const before = await page.evaluate(() => window.__ECOCRAYON__?.snapshot().world.sceneId ?? null)
  await page.keyboard.press('KeyE')
  await expect.poll(
    () => page.evaluate((sceneId) => {
      if (document.querySelector('[role="dialog"]') !== null) return true
      const api = window.__ECOCRAYON__
      return api !== undefined && api.snapshot().world.sceneId !== sceneId
    }, before),
    { message: 'expected interact to open a panel or switch scene', timeout: 10_000 },
  ).toBe(true)
}

const PANEL_TITLES: Partial<Record<PanelId, keyof typeof COPY>> = {
  school: 'school.title',
  pause: 'pause.title',
  settings: 'settings.title',
  bag: 'bag.title',
}

/** Wait for a dialog, asserting its accessible title when one is known. */
export async function openPanel(page: Page, panel: PanelId): Promise<Locator> {
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const titleKey = PANEL_TITLES[panel]
  if (titleKey !== undefined) await expect(dialog).toHaveAccessibleName(COPY[titleKey])
  return dialog
}
