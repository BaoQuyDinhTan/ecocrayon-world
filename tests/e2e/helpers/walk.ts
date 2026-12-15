import { expect, type Locator, type Page } from '@playwright/test'
import { COPY } from '../../../src/game/data/copy.vi'
import type { Chapter, PanelId } from '../../../src/game/types'

/** Every code a movement helper can leave held across a scene or panel swap. */
const MOVEMENT_CODES = [
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight',
  'ShiftLeft', 'ShiftRight',
] as const

/**
 * Clear movement keys before a new walk. A scene switch or panel can swallow a
 * keyup while the app's key set is rebuilt; a stale opposing key would then
 * cancel the next walk without any collision. Dispatching keyup for keys that
 * are not held is a no-op for the app's set.
 */
export async function releaseMovementKeys(page: Page): Promise<void> {
  for (const code of MOVEMENT_CODES) await page.keyboard.up(code)
}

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
  opts: { timeout?: number; run?: boolean } = {},
): Promise<void> {
  // Software-GL runners advance the simulation slowly; this is wall-clock
  // headroom for a still-moving avatar, not a collision or gameplay timeout.
  const timeout = opts.timeout ?? 60_000
  const deadline = Date.now() + timeout
  let last: { x: number; z: number } | null = null
  let previous: { x: number; z: number } | null = null
  const keys = new Set<string>()
  await releaseMovementKeys(page)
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
        const diagnostic = await page.evaluate(() => {
          const api = window.__ECOCRAYON__
          return {
            playerYaw: api?.playerYaw() ?? null,
            cameraYaw: api?.cameraYaw() ?? null,
            focus: document.activeElement?.tagName ?? null,
          }
        })
        throw new Error(
          `walkTo timed out after ${timeout} ms toward (${target.x}, ${target.z}); ` +
          `last position (${last.x.toFixed(2)}, ${last.z.toFixed(2)}), ` +
          `playerYaw ${diagnostic.playerYaw}, cameraYaw ${diagnostic.cameraYaw}, ` +
          `focus ${diagnostic.focus}`,
        )
      }
      const desired = Math.atan2(-state.x, -state.z) // world direction to target
      const rel = Math.atan2(Math.sin(desired - state.yaw), Math.cos(desired - state.yaw))
      const sector = Math.round(rel / (Math.PI / 4)) // 0 fwd, ±1 diagonal, ±2 side, ±3 diagonal, ±4 back
      const next = new Set([
        opts.run ? 'ShiftLeft' : '',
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
 * Walk to a point and keep nudging until its interaction prompt is actually
 * shown. The final steering quadrant can leave a nearby target just outside the
 * 90° facing cone even though the avatar is in range; one-frame steps toward it
 * settle the heading without moving the avatar out of range.
 */
export async function walkToPrompt(
  page: Page,
  target: { x: number; z: number },
  prompt: string,
  opts: { timeout?: number; run?: boolean } = {},
): Promise<void> {
  await walkTo(page, target, opts)
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const text = await page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
    if (text.includes(prompt)) return
    await stepToward(page, target)
    const stepped = await page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
    if (stepped.includes(prompt)) return
    await settlePlayer(page)
  }
  const finalText = await page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
  if (finalText.includes(prompt)) return
  const diagnostic = await page.evaluate(() => {
    const api = window.__ECOCRAYON__
    if (!api) return null
    const pose = api.playerPosition()
    return {
      x: pose.x,
      z: pose.z,
      playerYaw: api.playerYaw(),
      cameraYaw: api.cameraYaw(),
      gardenAction: api.gardenAction(),
      prompt: document.querySelector('.hud-interact')?.textContent ?? '',
    }
  })
  throw new Error(
    `walkToPrompt did not show "${prompt}" near (${target.x}, ${target.z}); ` +
    `last position (${diagnostic?.x.toFixed(2)}, ${diagnostic?.z.toFixed(2)}), ` +
    `playerYaw ${diagnostic?.playerYaw.toFixed(2)}, cameraYaw ${diagnostic?.cameraYaw.toFixed(2)}, ` +
    `gardenAction ${diagnostic?.gardenAction}, prompt "${diagnostic?.prompt}"`,
  )
}

/**
 * Hold camera-relative movement toward the target until the avatar reaches the
 * interaction distance, stalls against the target collider, or reaches the
 * frame ceiling. Distance-based in simulated frames so the approach works at
 * both slow software-GL rates and fast 60 fps runs (a fixed 20-frame burst
 * covers far less ground at 60 fps).
 */
async function holdToward(page: Page, target: { x: number; z: number }, maxFrames: number): Promise<void> {
  const state = await page.evaluate(([tx, tz]: [number, number]) => {
    const api = window.__ECOCRAYON__
    if (!api) return null
    const p = api.playerPosition()
    return { x: p.x - tx, z: p.z - tz, yaw: api.cameraYaw() }
  }, [target.x, target.z] as [number, number])
  if (!state) return
  const desired = Math.atan2(-state.x, -state.z)
  const rel = Math.atan2(Math.sin(desired - state.yaw), Math.cos(desired - state.yaw))
  const sector = Math.round(rel / (Math.PI / 4))
  const keys = [
    Math.abs(sector) <= 1 ? 'KeyW' : '',
    Math.abs(sector) >= 3 ? 'KeyS' : '',
    sector === 1 || sector === 2 || sector === 3 ? 'KeyA' : '',
    sector === -1 || sector === -2 || sector === -3 ? 'KeyD' : '',
  ].filter(Boolean)
  if (keys.length === 0) return
  for (const key of keys) await page.keyboard.down(key)
  let previous = Number.POSITIVE_INFINITY
  let stalled = 0
  try {
    for (let frame = 0; frame < maxFrames; frame += 1) {
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
      const remaining = await page.evaluate(([tx, tz]: [number, number]) => {
        const p = window.__ECOCRAYON__?.playerPosition()
        return p ? Math.hypot(p.x - tx, p.z - tz) : null
      }, [target.x, target.z] as [number, number])
      if (remaining === null) break
      if (remaining < 0.42) break
      if (previous - remaining < 0.002) stalled += 1
      else stalled = 0
      previous = remaining
      if (frame >= 6 && stalled >= 8) break
    }
  } finally {
    for (const key of keys) await page.keyboard.up(key)
  }
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
}

/** One short camera-relative step toward the target to settle the heading. */
async function stepToward(page: Page, target: { x: number; z: number }): Promise<void> {
  const state = await page.evaluate(([tx, tz]: [number, number]) => {
    const api = window.__ECOCRAYON__
    if (!api) return null
    const p = api.playerPosition()
    return { x: p.x - tx, z: p.z - tz, yaw: api.cameraYaw() }
  }, [target.x, target.z] as [number, number])
  if (!state) return
  const desired = Math.atan2(-state.x, -state.z)
  const rel = Math.atan2(Math.sin(desired - state.yaw), Math.cos(desired - state.yaw))
  const sector = Math.round(rel / (Math.PI / 4))
  const keys = [
    Math.abs(sector) <= 1 ? 'KeyW' : '',
    Math.abs(sector) >= 3 ? 'KeyS' : '',
    sector === 1 || sector === 2 || sector === 3 ? 'KeyA' : '',
    sector === -1 || sector === -2 || sector === -3 ? 'KeyD' : '',
  ].filter(Boolean)
  for (const key of keys) await page.keyboard.down(key)
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
  for (const key of keys) await page.keyboard.up(key)
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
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

/**
 * Walk toward an interaction target while pressing E, then stop when the
 * caller's predicate observes the outcome. Real play holds a movement key and
 * presses E when the prompt appears; on a software-GL runner the prompt can be
 * visible for only a few frames, so the test repeats the input instead of
 * depending on a single frame-exact press. No state is written by the test.
 */
export async function walkAndInteract(
  page: Page,
  target: { x: number; z: number },
  done: () => Promise<boolean>,
  opts: { timeout?: number; stage?: { x: number; z: number }; extraKeys?: readonly string[]; press?: boolean } = {},
): Promise<void> {
  await releaseMovementKeys(page)
  await walkTo(page, opts.stage ?? target, opts)
  await settlePlayer(page)
  // Hold the actual approach for a short burst: one-frame nudges repeatedly
  // reset acceleration and can leave the avatar outside the facing cone.
  await holdToward(page, target, 140)
  const deadline = Date.now() + (opts.timeout ?? 15_000)
  const held = new Set<string>()
  try {
    for (let cycle = 0; cycle < 4 && Date.now() <= deadline; cycle += 1) {
      if (await done()) return
      const state = await page.evaluate(([tx, tz]: [number, number]) => {
        const api = window.__ECOCRAYON__
        if (!api) return null
        const p = api.playerPosition()
        return { dx: tx - p.x, dz: tz - p.z, yaw: api.cameraYaw() }
      }, [target.x, target.z] as [number, number])
      if (state === null) break
      const keys = directionKeysToward(state.dx, state.dz, state.yaw)
      for (const key of held) if (!keys.includes(key)) await page.keyboard.up(key)
      held.clear()
      for (const key of keys) {
        await page.keyboard.down(key)
        held.add(key)
      }
      if (opts.press === false) {
        for (let frame = 0; frame < 40; frame += 1) {
          if (await done()) break
          await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
        }
      } else {
        for (let press = 0; press < 3; press += 1) {
          for (const key of opts.extraKeys ?? []) await page.keyboard.press(key)
          await page.keyboard.press('KeyE')
          await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
          if (await done()) return
        }
      }
      for (const key of held) await page.keyboard.up(key)
      held.clear()
      await settlePlayer(page)
      if (await done()) return

      // Some stations complete on a timer after the press (the factory dry
      // bar). Stay put and poll before backing out; leaving would reset it.
      const waitDeadline = Date.now() + 8_000
      while (Date.now() <= waitDeadline) {
        await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
        if (await done()) return
      }

      // Back out along the approach line and try the pass again. This gives the
      // prompt another window instead of leaving the avatar pinned at a wall
      // where the facing cone has narrowed past the target.
      const backKeys = directionKeysToward(-state.dx, -state.dz, state.yaw)
      for (const key of backKeys) {
        await page.keyboard.down(key)
        held.add(key)
      }
      await page.evaluate(() => new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }))
      for (const key of held) await page.keyboard.up(key)
      held.clear()
      await settlePlayer(page)
    }
  } finally {
    for (const key of held) await page.keyboard.up(key)
  }
  if (await done()) return
  const diagnostic = await page.evaluate(() => {
    const api = window.__ECOCRAYON__
    if (!api) return null
    const p = api.playerPosition()
    return {
      x: p.x,
      z: p.z,
      yaw: api.playerYaw(),
      cameraYaw: api.cameraYaw(),
      prompt: document.querySelector('.hud-interact')?.textContent ?? '',
    }
  })
  throw new Error(
    `walkAndInteract did not complete near (${target.x}, ${target.z}); ` +
    `last position (${diagnostic?.x.toFixed(2)}, ${diagnostic?.z.toFixed(2)}), ` +
    `yaw ${diagnostic?.yaw.toFixed(2)}, cameraYaw ${diagnostic?.cameraYaw.toFixed(2)}, prompt "${diagnostic?.prompt}"`,
  )
}

/** Camera-relative movement keys toward a world-space delta. */
function directionKeysToward(dx: number, dz: number, yaw: number): string[] {
  if (Math.hypot(dx, dz) < 1e-6) return []
  const desired = Math.atan2(dx, dz)
  const rel = Math.atan2(Math.sin(desired - yaw), Math.cos(desired - yaw))
  const sector = Math.round(rel / (Math.PI / 4))
  return [
    Math.abs(sector) <= 1 ? 'KeyW' : '',
    Math.abs(sector) >= 3 ? 'KeyS' : '',
    sector === 1 || sector === 2 || sector === 3 ? 'KeyA' : '',
    sector === -1 || sector === -2 || sector === -3 ? 'KeyD' : '',
  ].filter(Boolean)
}
