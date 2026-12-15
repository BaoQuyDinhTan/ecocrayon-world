/**
 * Stage 12 final-build evidence refresh.
 *
 * Captures representative high-value views from the FINAL production `dist/`
 * build after the triangle-budget LOD/shadow pass, into
 * `docs/design/evidence/stage12/after/final/`. Earlier `after/` stills remain
 * preserved and are identified in the README as pre-LOD historical evidence.
 * Serves 127.0.0.1:4194; real mouse drag/keyboard/pointer input only, HUD hidden
 * only for clean character/close sign/corner framing.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4194
const URL = `http://127.0.0.1:${PORT}`
const OUT = 'docs/design/evidence/stage12/after/final'
const SIZES = [{ width: 1280, height: 720, key: '1280x720' }, { width: 1920, height: 1080, key: '1920x1080' }]
const YAW_PER_PIXEL = 0.0035

function base(overrides = {}) {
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
      stars: 16, greenPoints: 3, badges: ['scholar', 'gardener', 'maker', 'artist'],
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
  const save = base(overrides)
  return {
    ...save,
    player: { name: 'An', preset: 0, ...(overrides.player ?? {}) },
    world: { ...save.world, positions: { ...save.world.positions, village: { x, y: 0, z } } },
  }
}

function avatarSave(preset) {
  return villageAt(0, 0, {
    player: { name: 'An', preset },
    settings: { muted: true, volume: 0, reducedMotion: true, camera: { mode: 'drag', sensitivity: 1 } },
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
    stars: 9, greenPoints: 3, badges: ['scholar', 'gardener'],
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
  quest: { chapter: 'studio' },
  inventory: { seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 },
  rewards: {
    stars: 13, greenPoints: 3, badges: ['scholar', 'gardener', 'maker'],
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
  let pages = 0
  let shots = 0

  async function withPage(save, fn, options = {}) {
    const context = await browser.newContext({
      viewport: { width: options.width ?? 1280, height: options.height ?? 720 },
      reducedMotion: options.reducedMotion ?? 'reduce',
    })
    const page = await context.newPage()
    page.on('console', (message) => {
      if (!['warning', 'error'].includes(message.type())) return
      const text = message.text()
      if (text.includes('ReadPixels') || text.includes('THREE.Clock')) return
      logs.push(`${message.type()}: ${text}`)
    })
    page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`))
    await page.addInitScript((value) => {
      localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
      localStorage.removeItem('ecocrayon-paintings-v1')
    }, save)
    await page.goto(URL)
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
    await page.waitForTimeout(1000)
    pages += 1
    try {
      await fn(page)
    } finally {
      await context.close()
    }
  }

  async function shot(page, name, size, dir) {
    await page.setViewportSize({ width: size.width, height: size.height })
    await page.waitForTimeout(300)
    await mkdir(`${OUT}/${dir}`, { recursive: true })
    await page.screenshot({ path: `${OUT}/${dir}/${name}-${size.key}.png` })
    shots += 1
    console.log('captured', dir, name, size.key)
  }

  async function both(page, name, dir) {
    for (const size of SIZES) await shot(page, name, size, dir)
  }

  async function dragPixels(page, dx, dy = 0) {
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    const cx = viewport.width / 2
    const cy = viewport.height / 2
    let rx = dx
    let ry = dy
    while (Math.abs(rx) > 0.5 || Math.abs(ry) > 0.5) {
      const sx = Math.max(-340, Math.min(340, rx))
      const sy = Math.max(-200, Math.min(200, ry))
      await page.mouse.move(cx, cy)
      await page.mouse.down()
      for (let i = 1; i <= 18; i += 1) await page.mouse.move(cx + (sx * i) / 18, cy + (sy * i) / 18)
      await page.mouse.up()
      await page.waitForTimeout(140)
      rx -= sx
      ry -= sy
    }
    await page.waitForTimeout(260)
  }

  async function dragToYaw(page, current, target) {
    const dx = -(target - current) / YAW_PER_PIXEL
    if (Math.abs(dx) > 0.5) await dragPixels(page, dx, 0)
    return target
  }

  async function zoom(page, steps) {
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    for (let i = 0; i < Math.abs(steps); i += 1) {
      await page.mouse.move(viewport.width / 2, viewport.height / 2)
      await page.mouse.wheel(0, steps > 0 ? -120 : 120)
      await page.waitForTimeout(90)
    }
    await page.waitForTimeout(240)
  }

  async function setHud(page, visible) {
    await page.evaluate((show) => {
      document.querySelectorAll('.world-screen > *:not(.world-scene)').forEach((element) => {
        element.style.display = show ? '' : 'none'
      })
    }, visible)
  }

  try {
    await waitForServer()

    // World composition + Factory interior.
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
          const yaw = Math.atan2(target.x - pos.x, target.z - pos.z)
          await dragToYaw(page, 0, yaw)
        }
        await both(page, name, 'world')
      })
    }
    await withPage(factorySave, async (page) => {
      await both(page, 'factory-interior', 'world')
    })

    // Final avatars: normal gameplay distance front/back both sizes; close
    // front/back both sizes plus one close profile at 1280.
    for (const preset of [0, 1, 2]) {
      const name = ['leaf', 'cloud', 'sun'][preset]
      await withPage(avatarSave(preset), async (page) => {
        await setHud(page, false)
        let yaw = 0
        await both(page, `${name}-gameplay-back`, 'characters')
        await page.setViewportSize({ width: 1280, height: 720 })
        yaw = await dragToYaw(page, yaw, Math.PI)
        await both(page, `${name}-gameplay-front`, 'characters')
        await page.setViewportSize({ width: 1280, height: 720 })
        await zoom(page, 3)
        await page.waitForTimeout(200)
        await both(page, `${name}-close-front`, 'characters')
        await page.setViewportSize({ width: 1280, height: 720 })
        yaw = await dragToYaw(page, yaw, 0)
        await both(page, `${name}-close-back`, 'characters')
        await page.setViewportSize({ width: 1280, height: 720 })
        yaw = await dragToYaw(page, yaw, Math.PI / 2)
        await shot(page, `${name}-close-profile`, SIZES[0], 'characters')
      })
    }

    // Final signboards: all five close-up 1280, plus representative 1920 and
    // normal-distance 1280 views.
    const signViews = [
      ['school', { x: 0, z: -9.4 }, { x: 0, z: -16.4 }, 0.16],
      ['garden', { x: 8.3, z: -3 }, { x: 12, z: -3 }, -0.2],
      ['factory', { x: 14, z: 7.0 }, { x: 14, z: 12 }, 0.18],
      ['studio', { x: -14, z: 7.0 }, { x: -14, z: 12 }, -0.18],
      ['gallery', { x: -7.8, z: -3.8 }, { x: -12.71, z: -1.1 }, 0.2],
    ]
    for (const [name, pos, target, offset] of signViews) {
      await withPage(villageAt(pos.x, pos.z), async (page) => {
        const yawTarget = Math.atan2(target.x - pos.x, target.z - pos.z) + offset
        await dragToYaw(page, 0, yawTarget)
        await setHud(page, false)
        await zoom(page, 2)
        await shot(page, `sign-${name}-close`, SIZES[0], 'signs')
        if (name === 'school' || name === 'garden') await shot(page, `sign-${name}-close`, SIZES[1], 'signs')
        await page.setViewportSize({ width: 1280, height: 720 })
        await zoom(page, -2)
        await setHud(page, true)
        if (name === 'school' || name === 'garden') await shot(page, `sign-${name}-normal`, SIZES[0], 'signs')
      })
    }

    // Final Factory reported corner (same unobstructed east-side vantage as the
    // dedicated corner script).
    await withPage(villageAt(19.8, 8.8), async (page) => {
      await setHud(page, false)
      await dragToYaw(page, 0, 0.08)
      await both(page, 'factory-corner-reported-wide', 'factory')
      await page.setViewportSize({ width: 1280, height: 720 })
      await dragToYaw(page, 0.08, -0.05)
      await shot(page, 'factory-corner-reported-frame', SIZES[0], 'factory')
    })

    // Final Studio confirmation layout (paper dialog over unchanged Studio).
    await withPage(studioSave, async (page) => {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        await page.keyboard.down('KeyW')
        await page.waitForTimeout(160)
        await page.keyboard.up('KeyW')
        await page.waitForTimeout(280)
        const text = await page.evaluate(() => document.querySelector('.hud-interact')?.textContent ?? '')
        if (text.includes('xưởng')) break
      }
      await page.keyboard.press('KeyE')
      await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 5000 })
      await page.waitForTimeout(250)
      const canvas = page.locator('.studio-canvas')
      const box = await canvas.boundingBox()
      if (!box) throw new Error('studio canvas missing')
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.38)
      await page.mouse.down()
      for (let i = 1; i <= 14; i += 1) {
        await page.mouse.move(box.x + box.width * (0.25 + i * 0.025), box.y + box.height * (0.38 + Math.sin(i / 3) * 0.06))
      }
      await page.mouse.up()
      await page.getByRole('button', { name: 'Xóa tranh' }).click()
      await page.getByRole('alertdialog').waitFor({ state: 'visible' })
      await page.waitForTimeout(180)
      await both(page, 'studio-clear-dialog', 'studio')
    })
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }

  await writeFile(`${OUT}/capture-log.json`, JSON.stringify({ pages, shots, logs }, null, 2))
  console.log(`final evidence captured: ${shots} images across ${pages} page sessions; ${logs.length} console warnings/errors`)
  if (logs.length) console.log(logs.slice(0, 10).join('\n'))
}

await main()
