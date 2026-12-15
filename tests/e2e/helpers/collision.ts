import type { Page } from '@playwright/test'
import type { SolidVolume } from '../../../src/engine/collision/modelTypes'
import { releaseMovementKeys } from './walk'
import { PLAYER_RADIUS } from '../../../src/engine/collision/colliders'
import { PLAYER_HEIGHT } from '../../../src/engine/collision/surfaces'
import { BODY_FOOT_EPSILON } from '../../../src/engine/player/stepPlayer'

/**
 * Frame-accurate collision probes for the Stage 11 browser regressions.
 *
 * The recorder runs inside the page on `requestAnimationFrame` so it observes
 * every rendered frame, independent of Playwright round-trip timing. It uses
 * the read-only `playerPosition` hook and the imported `WorldModel` solids —
 * the same data the player collides against. `driveToward` produces real
 * keyboard input; nothing here mutates game state.
 */

/** Floating-point slack; the resolver targets the exact radius. */
export const CONTACT_EPSILON = 0.005



/** Shared pure distance oracle used by the parity test below. */
export function distanceToSerializedSolid(
  point: { x: number; z: number },
  shape: { kind: 'box'; x: number; z: number; hw: number; hd: number } | { kind: 'circle'; x: number; z: number; r: number },
): number {
  if (shape.kind === 'box') {
    const dx = Math.max(Math.abs(point.x - shape.x) - shape.hw, 0)
    const dz = Math.max(Math.abs(point.z - shape.z) - shape.hd, 0)
    return Math.hypot(dx, dz)
  }
  return Math.max(0, Math.hypot(point.x - shape.x, point.z - shape.z) - shape.r)
}

export interface FrameSample {
  x: number
  y: number
  z: number
}

export interface ContactViolation extends FrameSample {
  id: string
  distance: number
}

export interface ContactRecorder {
  frames: number
  minDistance: number
  minSolidId: string | null
  minAt: FrameSample | null
  violations: ContactViolation[]
  samples: FrameSample[]
}

interface RecorderHolder {
  stop: () => ContactRecorder
}

/** One resolver frame plus the browser paint that follows it. */
export async function nextFrame(page: Page): Promise<void> {
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
}

/**
 * Start sampling every animation frame. `solids` must be the movement
 * authority for the active scene (VILLAGE_MODEL or FACTORY_MODEL). A solid is
 * only checked while its vertical span overlaps the avatar body, matching the
 * filter in `stepPlayer`; otherwise overhead awnings would be false positives.
 */
export async function startContactRecorder(
  page: Page,
  solids: readonly SolidVolume[],
): Promise<void> {
  const serialized = solids.map(({ id, shape, bottom, top }) => ({ id, shape, bottom, top }))
  await page.evaluate(({ serialized, radius, height, footEpsilon }) => {
    const api = window.__ECOCRAYON__
    if (!api) throw new Error('test hook missing')

    const result = {
      frames: 0,
      minDistance: Number.POSITIVE_INFINITY,
      minSolidId: null as string | null,
      minAt: null as FrameSample | null,
      violations: [] as ContactViolation[],
      samples: [] as FrameSample[],
    }
    let running = true

    function distanceToSolid(
      x: number,
      z: number,
      solid: { shape: { kind: 'box'; x: number; z: number; hw: number; hd: number } | { kind: 'circle'; x: number; z: number; r: number } },
    ): number {
      if (solid.shape.kind === 'box') {
        const dx = Math.max(Math.abs(x - solid.shape.x) - solid.shape.hw, 0)
        const dz = Math.max(Math.abs(z - solid.shape.z) - solid.shape.hd, 0)
        return Math.hypot(dx, dz)
      }
      return Math.max(0, Math.hypot(x - solid.shape.x, z - solid.shape.z) - solid.shape.r)
    }

    const tick = () => {
      if (!running) return
      const pose = api.playerPosition()
      if (!Number.isFinite(pose.x) || !Number.isFinite(pose.y) || !Number.isFinite(pose.z)) {
        requestAnimationFrame(tick)
        return
      }
      const sample = { x: pose.x, y: pose.y, z: pose.z }
      result.samples.push(sample)
      result.frames += 1

      for (const solid of serialized) {
        if (solid.top <= sample.y + footEpsilon || solid.bottom >= sample.y + height) continue
        const distance = distanceToSolid(sample.x, sample.z, solid)
        if (distance < result.minDistance) {
          result.minDistance = distance
          result.minSolidId = solid.id
          result.minAt = sample
        }
        if (distance < radius - 0.005 && result.violations.length < 20) {
          result.violations.push({ id: solid.id, distance, ...sample })
        }
      }
      requestAnimationFrame(tick)
    }

    ;(window as unknown as { __ECOCRAYON_CONTACT__?: RecorderHolder }).__ECOCRAYON_CONTACT__ = {
      stop: () => {
        running = false
        return result
      },
    }
    requestAnimationFrame(tick)
  }, {
    serialized,
    radius: PLAYER_RADIUS,
    height: PLAYER_HEIGHT,
    footEpsilon: BODY_FOOT_EPSILON,
  })
  await nextFrame(page)
}

/** Stop the recorder and return its per-frame evidence. */
export async function stopContactRecorder(page: Page): Promise<ContactRecorder> {
  return page.evaluate(() => {
    const holder = (window as unknown as { __ECOCRAYON_CONTACT__?: RecorderHolder }).__ECOCRAYON_CONTACT__
    if (!holder) throw new Error('contact recorder was not started')
    return holder.stop()
  })
}

export interface DriveOptions {
  /** Hold Shift for the whole drive. */
  run?: boolean
  /** Hard frame budget, so a blocked target cannot hang the test. */
  maxFrames?: number
  /** Stop early when the centre is this close to the target. */
  stopWithin?: number
  /**
   * Stop after this many consecutive unchanged positions once the avatar has
   * moved. A blocked contact drive would otherwise burn its whole budget.
   */
  stopOnStall?: number
}

export interface DriveResult {
  frames: number
  keys: string[]
  start: FrameSample
  end: FrameSample
}

/** Camera-relative movement keys toward a world-space delta (yaw 0 = +Z). */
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

function sampleFromPose(pose: { x: number; y: number; z: number }): FrameSample {
  return { x: pose.x, y: pose.y, z: pose.z }
}

/**
 * Drive toward a world target with real held keys. The steering quadrant is
 * recomputed every frame from the camera yaw, exactly like `walkTo`, so a
 * diagonal approach is a real two-key input. `run` adds Shift. The frame
 * budget makes contact tests deterministic even when the target is unreachable
 * (a solid stands in the way).
 */
export async function driveToward(
  page: Page,
  target: { x: number; z: number },
  options: DriveOptions = {},
): Promise<DriveResult> {
  const maxFrames = options.maxFrames ?? 90
  const stopWithin = options.stopWithin ?? 0.15
  const stopOnStall = options.stopOnStall ?? 0
  const held = new Set<string>()
  const used = new Set<string>()
  let frames = 0
  let previous: FrameSample | null = null
  let start: FrameSample | null = null
  let end: FrameSample | null = null
  let moved = false
  let still = 0

  await releaseMovementKeys(page)
  // The world screen's heading and Continue button can appear before the R3F
  // canvas has rendered its first frame and published the hydrated player
  // pose. cameraState starts at (0, 0, 0) and is published from the pivot
  // height (> 0) on the first CameraRig frame, even when an obstruction pulls
  // the arm to zero distance at a door, so use its Y as the readiness signal.
  await page.waitForFunction(() => (window.__ECOCRAYON__?.cameraPosition().y ?? 0) > 0)
  try {
    while (frames < maxFrames) {
      const state = await page.evaluate(([tx, tz]: [number, number]) => {
        const api = window.__ECOCRAYON__
        if (!api) return null
        const pose = api.playerPosition()
        return {
          x: pose.x,
          y: pose.y,
          z: pose.z,
          yaw: api.cameraYaw(),
          dx: tx - pose.x,
          dz: tz - pose.z,
        }
      }, [target.x, target.z] as [number, number])
      if (state === null) throw new Error('test hook missing')

      const current = sampleFromPose(state)
      start ??= current
      end = current
      if (Math.hypot(state.dx, state.dz) <= stopWithin) break

      const next = new Set(directionKeysToward(state.dx, state.dz, state.yaw))
      if (options.run) next.add('ShiftLeft')
      const unchanged = previous !== null && previous.x === current.x && previous.z === current.z
      if (previous !== null && !unchanged) moved = true
      previous = current
      if (moved && unchanged) {
        still += 1
        if (stopOnStall > 0 && still >= stopOnStall) break
      } else if (!unchanged) {
        still = 0
      }
      // The R3F canvas can attach its listeners a few frames after the world
      // screen mounts; replay a stalled press like `walkTo` does.
      const stalled = unchanged && !moved
      if (stalled) {
        for (const key of held) await page.keyboard.up(key)
        held.clear()
      }
      for (const key of held) if (!next.has(key)) await page.keyboard.up(key)
      for (const key of next) if (!held.has(key)) await page.keyboard.down(key)
      held.clear()
      for (const key of next) {
        held.add(key)
        used.add(key)
      }
      frames += 1
      await nextFrame(page)
    }
  } finally {
    for (const key of held) await page.keyboard.up(key)
  }
  await nextFrame(page)

  const final = await page.evaluate(() => window.__ECOCRAYON__?.playerPosition() ?? null)
  if (final === null) throw new Error('test hook missing')
  end = sampleFromPose(final)
  start ??= end
  return { frames, keys: [...used], start, end }
}

/**
 * Take two real movement frames toward a target purely to settle the heading,
 * without travelling far enough to leave a prompt's reach. Useful for a
 * walk-through gate whose trigger point is itself reachable.
 */
export async function faceToward(page: Page, target: { x: number; z: number }): Promise<void> {
  await driveToward(page, target, { maxFrames: 2, stopWithin: 0 })
}

/** Hold a fixed key set for a number of rendered frames. */
export async function holdKeys(page: Page, keys: readonly string[], frames: number): Promise<void> {
  for (const key of keys) await page.keyboard.down(key)
  try {
    for (let frame = 0; frame < frames; frame += 1) await nextFrame(page)
  } finally {
    for (const key of keys) await page.keyboard.up(key)
  }
  await nextFrame(page)
}

/**
 * Rotate the third-person camera with a real mouse drag on the canvas. The
 * camera's drag sensitivity is 0.0035 rad/px; dragging is UI input, not game
 * state. Used only so an evidence shot faces the subject the avatar approached
 * from behind.
 */
export async function orbitCameraBy(page: Page, yawDelta: number): Promise<void> {
  const pixels = -yawDelta / 0.0035
  const startX = pixels < 0 ? 1100 : 200
  await page.mouse.move(startX, 400)
  await page.mouse.down()
  await page.mouse.move(startX + pixels, 400, { steps: 12 })
  await page.mouse.up()
  await nextFrame(page)
}

/**
 * Capture the Stage 11 after-evidence for one scene point. No-op unless
 * `CAPTURE_EVIDENCE=1`, so normal regression runs never write documentation
 * artifacts. The caller must have reached the pose with real movement.
 */
export async function captureEvidence(page: Page, name: string): Promise<void> {
  if (process.env.CAPTURE_EVIDENCE !== '1') return
  const initial = page.viewportSize()
  for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height })
    await nextFrame(page)
    await page.screenshot({
      path: `docs/design/evidence/stage11/after/${name}-${width}x${height}.png`,
    })
  }
  if (initial !== null) await page.setViewportSize(initial)
  await nextFrame(page)
}
