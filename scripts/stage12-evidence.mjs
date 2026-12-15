/**
 * Stage 12 visual evidence capture.
 *
 * Prerequisite: a production build in `dist/` (`npm run build`). Serves it on
 * 127.0.0.1:4198 and captures actual browser output at 1280x720 and 1920x1080.
 * Seed saves only establish a valid starting zone/avatar; camera framing uses
 * real mouse drags and camera-relative movement uses real keys. All shots are
 * production-build output (no test hooks), with HUD toggled only for clean
 * character/corner inspection through the DOM.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4198
const URL = `http://127.0.0.1:${PORT}`
const OUT = 'docs/design/evidence/stage12/after'
const SIZES = [
  { width: 1280, height: 720, key: '1280x720' },
  { width: 1920, height: 1080, key: '1920x1080' },
]
const YAW_PER_PIXEL = 0.0035

function saveBase(overrides = {}) {
  return {
    version: 1,
    player: { name: 'An', preset: 0 },
    world: {
      sceneId: 'village',
      positions: { village: { x: 0, y: 0, z: 0 }, factory: { x: 0, y: 0, z: 4.4 } },
      unlockedZones: ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery'],
    },
    quest: { chapter: 'gallery' },
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 },
    progress: {
      lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
      factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack'],
    },
    rewards: {
      stars: 16,
      greenPoints: 3,
      badges: ['scholar', 'gardener', 'maker', 'artist'],
      awarded: [
        'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
        'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot',
        'badge.gardener', 'item.crayonbox', 'badge.maker', 'badge.artist',
      ],
    },
    paintings: [],
    settings: { muted: true, volume: 0, reducedMotion: true, camera: { mode: 'drag', sensitivity: 1 } },
    flags: { certificateSeen: true, creditsSeen: true, certificateAt: null },
    ...overrides,
  }
}

function villageAt(x, z, overrides = {}) {
  const base = saveBase(overrides)
  return {
    ...base,
    world: {
      ...base.world,
      positions: { ...base.world.positions, village: { x, y: 0, z } },
    },
  }
}

function avatarSave(preset, reducedMotion = true) {
  return villageAt(0, 0, {
    player: { name: 'An', preset },
    settings: { muted: true, volume: 0, reducedMotion, camera: { mode: 'drag', sensitivity: 1 } },
  })
}

const factorySave = {
  version: 1,
  player: { name: 'An', preset: 0 },
  world: {
    sceneId: 'factory',
    positions: { village: { x: 0, y: 0, z: 0 }, factory: { x: 0, y: 0, z: 1.6 } },
    unlockedZones: ['plaza', 'school', 'garden', 'factory'],
  },
  quest: { chapter: 'factory' },
  inventory: { seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
  progress: {
    lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
    factoryStepsDone: ['receive', 'wash', 'cut'],
  },
  rewards: {
    stars: 9,
    greenPoints: 3,
    badges: ['scholar', 'gardener'],
    awarded: [
      'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot', 'badge.gardener',
    ],
  },
  paintings: [],
  settings: { muted: true, volume: 0, reducedMotion: true, camera: { mode: 'drag', sensitivity: 1 } },
  flags: { certificateSeen: true, creditsSeen: true, certificateAt: null },
}

const studioSave = villageAt(-14, 10.9, {
  world: {
    sceneId: 'village',
    positions: { village: { x: -14, y: 0, z: 10.9 }, factory: { x: 0, y: 0, z: 4.4 } },
    unlockedZones: ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery'],
  },
  quest: { chapter: 'studio' },
  inventory: { seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 },
  progress: {
    lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
    factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack'],
  },
  rewards: {
    stars: 13,
    greenPoints: 3,
    badges: ['scholar', 'gardener', 'maker'],
    awarded: [
      'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot',
      'badge.gardener', 'item.crayonbox', 'badge.maker',
    ],
  },
  paintings: [],
})

function waitForServer() {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 30_000
    const attempt = () => {
      const request = http.get(URL, (response) => { response.resume(); resolve() })
      request.on('error', () => {
        if (Date.now() > deadline) reject(new Error('preview server did not start'))
        else setTimeout(attempt, 250)
      })
    }
    attempt()
  })
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const server = spawn('npm', ['run', 'preview', '--', '--outDir', 'dist', '--port', String(PORT), '--host', '127.0.0.1'], { stdio: 'ignore' })
  const browser = await chromium.launch(process.env.ECOCRAYON_CHROMIUM_CHANNEL
    ? { channel: process.env.ECOCRAYON_CHROMIUM_CHANNEL, args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] }
    : {})
  const logs = []
  let pageCount = 0
  let shotCount = 0
  const only = process.env.EVIDENCE_ONLY ? new Set(process.env.EVIDENCE_ONLY.split(',')) : null
  const want = (section) => only === null || only.has(section)

  async function withPage(save, fn, { reducedMotion = 'reduce', width = 1280, height = 720, seed = true } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion })
    const page = await context.newPage()
    page.on('console', (message) => {
      if (!['warning', 'error'].includes(message.type())) return
      const text = message.text()
      if (text.includes('ReadPixels') || text.includes('THREE.Clock')) return
      logs.push(`${message.type()}: ${text}`)
    })
    page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`))
    if (seed) {
      await page.addInitScript((value) => {
        localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
        localStorage.removeItem('ecocrayon-paintings-v1')
      }, save)
    }
    await page.goto(URL)
    if (seed) {
      await page.getByRole('button', { name: 'Tiếp tục' }).click()
      await page.waitForTimeout(1400)
    }
    pageCount += 1
    try {
      await fn(page)
    } finally {
      await context.close()
    }
  }

  async function shot(page, name, size, dir = OUT) {
    await page.setViewportSize({ width: size.width, height: size.height })
    await page.waitForTimeout(420)
    await page.screenshot({ path: `${dir}/${name}-${size.key}.png` })
    shotCount += 1
    console.log('captured', name, size.key)
  }

  async function both(page, name, dir = OUT) {
    for (const size of SIZES) await shot(page, name, size, dir)
  }

  async function dragPixels(page, dx, dy = 0) {
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    const cx = viewport.width / 2
    const cy = viewport.height / 2
    let remainingX = dx
    let remainingY = dy
    // Split large turns into in-viewport strokes; each stroke rotates the orbit
    // by its exact pixel delta, so totals remain deterministic.
    while (Math.abs(remainingX) > 0.5 || Math.abs(remainingY) > 0.5) {
      const stepX = Math.max(-340, Math.min(340, remainingX))
      const stepY = Math.max(-200, Math.min(200, remainingY))
      const steps = 20
      await page.mouse.move(cx, cy)
      await page.mouse.down()
      for (let index = 1; index <= steps; index += 1) {
        await page.mouse.move(cx + (stepX * index) / steps, cy + (stepY * index) / steps)
      }
      await page.mouse.up()
      await page.waitForTimeout(160)
      remainingX -= stepX
      remainingY -= stepY
    }
    await page.waitForTimeout(280)
  }

  // Real drag orbit; returns the new yaw.
  async function dragToYaw(page, currentYaw, targetYaw) {
    const dx = -(targetYaw - currentYaw) / YAW_PER_PIXEL
    if (Math.abs(dx) > 0.5) await dragPixels(page, dx, 0)
    return targetYaw
  }

  async function zoom(page, steps) {
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    for (let index = 0; index < Math.abs(steps); index += 1) {
      await page.mouse.move(viewport.width / 2, viewport.height / 2)
      await page.mouse.wheel(0, steps > 0 ? -120 : 120)
      await page.waitForTimeout(100)
    }
    await page.waitForTimeout(250)
  }

  async function setHud(page, visible) {
    await page.evaluate((show) => {
      document.querySelectorAll('.world-screen > *:not(.world-scene)').forEach((element) => {
        element.style.display = show ? '' : 'none'
      })
    }, visible)
  }

  async function faceTo(page, from, to) {
    return Math.atan2(to.x - from.x, to.z - from.z)
  }

  async function faceAndPrompt(page, promptIncludes, approach, face) {
    let yaw = await faceTo(page, approach, face)
    await dragToYaw(page, 0, yaw)
    // Step forward briefly; a second small push lands inside the door trigger.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await page.keyboard.down('KeyW')
      await page.waitForTimeout(180)
      await page.keyboard.up('KeyW')
      await page.waitForTimeout(350)
      const text = await page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
      if (text.includes(promptIncludes)) return yaw
    }
    throw new Error(`Prompt "${promptIncludes}" did not appear from (${approach.x},${approach.z})`)
  }

  async function drawStroke(page) {
    const canvas = page.locator('.studio-canvas')
    const box = await canvas.boundingBox()
    if (!box) throw new Error('missing studio canvas')
    await page.mouse.move(box.x + box.width * 0.24, box.y + box.height * 0.36)
    await page.mouse.down()
    for (let index = 1; index <= 16; index += 1) {
      await page.mouse.move(box.x + box.width * (0.24 + index * 0.022), box.y + box.height * (0.36 + Math.sin(index / 3) * 0.07))
    }
    await page.mouse.up()
    await page.waitForTimeout(250)
  }

  try {
    await waitForServer()

    if (want('world')) {
    // ---------- World: plaza + five landmarks + Factory interior ----------
    const landmarkViews = [
      ['village-plaza', { x: 0, z: 0 }, null],
      ['school', { x: 0, z: -9.4 }, { x: 0, z: -17 }],
      ['garden', { x: 7.3, z: -3 }, { x: 16.5, z: -3 }],
      ['factory', { x: 14, z: 7.0 }, { x: 14, z: 15 }],
      ['studio', { x: -14, z: 7.0 }, { x: -14, z: 15 }],
      ['gallery', { x: -7.8, z: -3.8 }, { x: -16.5, z: -3 }],
    ]
    for (const [name, pos, target] of landmarkViews) {
      await withPage(villageAt(pos.x, pos.z), async (page) => {
        if (target) {
          const yaw = await faceTo(page, pos, target)
          await dragToYaw(page, 0, yaw)
        }
        await both(page, name, `${OUT}/world`)
      })
    }
    await withPage(factorySave, async (page) => {
      await both(page, 'factory-interior', `${OUT}/world`)
    })

    }
    if (want('signs')) {
    // ---------- Signs: close-up and normal distance, both sizes ----------
    const signViews = [
      ['school', { x: 0, z: -9.4 }, { x: 0, z: -16.4 }, 0.16],
      ['garden', { x: 8.3, z: -3 }, { x: 12, z: -3 }, -0.2],
      ['factory', { x: 14, z: 7.0 }, { x: 14, z: 12 }, 0.18],
      ['studio', { x: -14, z: 7.0 }, { x: -14, z: 12 }, -0.18],
      ['gallery', { x: -7.8, z: -3.8 }, { x: -12.71, z: -1.1 }, 0.2],
    ]
    for (const [name, pos, target, yawOffset] of signViews) {
      await withPage(villageAt(pos.x, pos.z), async (page) => {
        let yaw = 0
        yaw = await dragToYaw(page, yaw, (await faceTo(page, pos, target)) + yawOffset)
        for (const size of SIZES) {
          await page.setViewportSize({ width: size.width, height: size.height })
          await page.waitForTimeout(300)
          // Normal gameplay distance, HUD visible.
          await setHud(page, true)
          await shot(page, `sign-${name}-normal`, size, `${OUT}/signs`)
          // Closer inspection, HUD hidden so the sign face is unobstructed.
          await setHud(page, false)
          await zoom(page, 2)
          await shot(page, `sign-${name}-close`, size, `${OUT}/signs`)
          await zoom(page, -2)
          await page.waitForTimeout(200)
        }
      })
    }

    }
    if (want('corner')) {
    // ---------- Factory corner: exact corner orbit + opposite corner ----------
    await withPage(villageAt(11.0, 8.65), async (page) => {
      await setHud(page, false)
      const target = Math.atan2(10 - 11.0, 12 - 8.65)
      const offsets = [-0.42, -0.25, -0.08, 0.08, 0.25, 0.42]
      let yaw = 0
      for (let frame = 0; frame < offsets.length; frame += 1) {
        yaw = await dragToYaw(page, yaw, target + offsets[frame])
        await both(page, `factory-corner-left-frame-${String(frame + 1).padStart(2, '0')}`, `${OUT}/factory`)
      }
      yaw = await dragToYaw(page, yaw, target + 0.2)
      await both(page, 'factory-corner-left-wide', `${OUT}/factory`)
    })
    await withPage(villageAt(19.2, 8.9), async (page) => {
      await setHud(page, false)
      const target = Math.atan2(18 - 19.2, 12 - 8.9)
      await dragToYaw(page, 0, target - 0.12)
      await both(page, 'factory-corner-right', `${OUT}/factory`)
    })

    }
    if (want('avatars')) {
    // ---------- Avatars: stills + motion sequences ----------
    // Every angle is captured at 1280x720; representative front/back close and
    // gameplay views are repeated at 1920x1080 to keep the evidence set focused.
    const avatarViews = [
      ['gameplay-back', 0, 0],
      ['gameplay-front', Math.PI, 0],
      ['gameplay-three-quarter', Math.PI - 0.7, 0],
      ['close-back', 0, 2],
      ['close-three-quarter', Math.PI - 0.7, 2],
      ['close-front', Math.PI, 2],
      ['close-profile', Math.PI / 2, 2],
      ['close-profile-other', -Math.PI / 2, 2],
    ]
    const largeAvatarViews = new Set(['gameplay-front', 'close-front', 'close-back'])
    for (const preset of [0, 1, 2]) {
      const presetName = ['leaf', 'cloud', 'sun'][preset]
      await withPage(avatarSave(preset), async (page) => {
        await setHud(page, false)
        let yaw = 0
        for (const [view, targetYaw, wheelSteps] of avatarViews) {
          yaw = await dragToYaw(page, yaw, targetYaw)
          if (wheelSteps !== 0) {
            await zoom(page, wheelSteps)
            await page.waitForTimeout(180)
          }
          await shot(page, `${presetName}-${view}`, SIZES[0], `${OUT}/characters`)
          if (largeAvatarViews.has(view)) {
            await shot(page, `${presetName}-${view}`, SIZES[1], `${OUT}/characters`)
            await page.setViewportSize({ width: 1280, height: 720 })
            await page.waitForTimeout(250)
          }
          if (wheelSteps !== 0) {
            await page.setViewportSize({ width: 1280, height: 720 })
            await zoom(page, -wheelSteps)
          }
        }
      })
      // Motion: 1280 real-key three-quarter front walk (four frames) then run
      // (two frames) at default gameplay distance so the whole body is visible;
      // representative 1920 stills above carry the second resolution.
      await withPage(avatarSave(preset, false), async (page) => {
        await setHud(page, false)
        await dragToYaw(page, 0, Math.PI - 0.55)
        await page.waitForTimeout(350)
        const dir = `${OUT}/characters/sequences/${presetName}-walk-1280x720`
        await mkdir(dir, { recursive: true })
        await page.keyboard.down('KeyS')
        for (let frame = 1; frame <= 4; frame += 1) {
          await page.waitForTimeout(140)
          await page.screenshot({ path: `${dir}/frame-${String(frame).padStart(2, '0')}.png` })
          shotCount += 1
        }
        await page.keyboard.up('KeyS')
        await page.keyboard.down('ShiftLeft')
        await page.keyboard.down('KeyS')
        for (let frame = 1; frame <= 2; frame += 1) {
          await page.waitForTimeout(140)
          await page.screenshot({ path: `${dir}/run-frame-${String(frame).padStart(2, '0')}.png` })
          shotCount += 1
        }
        await page.keyboard.up('KeyS')
        await page.keyboard.up('ShiftLeft')
      }, { reducedMotion: 'no-preference' })
    }

    }
    if (want('studio')) {
    // ---------- Studio confirmation dialog ----------
    await withPage(studioSave, async (page) => {
      const yaw = await faceAndPrompt(page, 'xưởng', { x: -14, z: 10.9 }, { x: -14, z: 12 })
      void yaw
      await page.keyboard.press('KeyE')
      await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(300)
      for (const size of SIZES) {
        await page.setViewportSize({ width: size.width, height: size.height })
        await page.waitForTimeout(300)
        await drawStroke(page)
        await shot(page, 'studio-open', size, `${OUT}/studio`)
        const clear = page.getByRole('button', { name: 'Xóa tranh' })
        await clear.click()
        const modal = page.getByRole('alertdialog')
        await modal.waitFor({ state: 'visible' })
        await page.waitForTimeout(180)
        await shot(page, 'studio-clear-dialog', size, `${OUT}/studio`)
        await page.keyboard.press('Escape')
        await modal.waitFor({ state: 'hidden' })
        await page.waitForTimeout(150)
        await shot(page, 'studio-clear-cancel', size, `${OUT}/studio`)
        await clear.click()
        await modal.waitFor({ state: 'visible' })
        await modal.getByRole('button', { name: 'Xóa hẳn' }).click()
        await modal.waitFor({ state: 'hidden' })
        await page.waitForTimeout(150)
        await shot(page, 'studio-clear-confirmed', size, `${OUT}/studio`)
      }
    })

    }
    if (want('ui')) {
    // ---------- Title and avatar setup (shared badge art) ----------
    await withPage(null, async (page) => {
      await shot(page, 'title', SIZES[0], `${OUT}/ui`)
      await page.getByRole('button', { name: 'Bắt đầu' }).click()
      await page.getByRole('heading', { name: 'Tạo nhân vật' }).waitFor()
      await shot(page, 'avatar-setup', SIZES[0], `${OUT}/ui`)
    }, { seed: false })
    }
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }

  await writeFile(`${OUT}/capture-log.json`, JSON.stringify({ pageCount, shotCount, logs }, null, 2))
  console.log(`captured ${shotCount} images across ${pageCount} page sessions; ${logs.length} console warnings/errors`)
  if (logs.length) console.log(logs.slice(0, 20).join('\n'))
}

await main()
