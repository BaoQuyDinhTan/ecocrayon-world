/**
 * Stage 12 RC2 human-acceptance evidence capture.
 *
 * Usage: node scripts/stage12-rc2-evidence.mjs <output-directory>
 * Serves production `dist/` on 127.0.0.1:4196 (never reuses a preview server)
 * and captures the avatar setup cards, all three avatars from back/profile/
 * front/three-quarter/gameplay angles, clean landmark views and the final HUD.
 * Real mouse drag/wheel input only; HUD is hidden only for character and
 * clean-landmark framing.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4196
const URL = `http://127.0.0.1:${PORT}`
const OUT = process.argv[2] ?? 'docs/design/evidence/stage12/after/rc2'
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
    world: { ...save.world, positions: { ...save.world.positions, village: { x, y: 0, z } } },
  }
}

function avatarSave(preset) {
  return villageAt(0, 0, {
    player: { name: 'An', preset },
  })
}

function factorySave() {
  const save = villageAt(0, 0)
  return {
    ...save,
    world: { ...save.world, sceneId: 'factory', positions: { ...save.world.positions, factory: { x: 0, y: 0, z: 1.6 } } },
    quest: { chapter: 'factory' },
  }
}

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

  function track(page) {
    page.on('console', (message) => {
      if (!['warning', 'error'].includes(message.type())) return
      const text = message.text()
      if (text.includes('ReadPixels') || text.includes('THREE.Clock')) return
      logs.push(`${message.type()}: ${text}`)
    })
    page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`))
  }

  async function withPage(save, fn, options = {}) {
    const context = await browser.newContext({
      viewport: { width: options.width ?? 1280, height: options.height ?? 720 },
      reducedMotion: options.reducedMotion ?? 'reduce',
    })
    const page = await context.newPage()
    track(page)
    if (save !== null) {
      await page.addInitScript((value) => {
        localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
        localStorage.removeItem('ecocrayon-paintings-v1')
      }, save)
    }
    await page.goto(URL)
    if (save !== null) {
      await page.getByRole('button', { name: 'Tiếp tục' }).click()
      await page.locator('#world-heading').waitFor({ state: 'visible', timeout: 10_000 })
    }
    await page.waitForTimeout(1100)
    pages += 1
    try {
      await fn(page)
    } finally {
      await context.close()
    }
  }

  async function shot(page, name, dir) {
    await mkdir(`${OUT}/${dir}`, { recursive: true })
    await page.screenshot({ path: `${OUT}/${dir}/${name}.png` })
    shots += 1
    console.log('captured', dir, name)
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
      await page.waitForTimeout(120)
      rx -= sx
      ry -= sy
    }
    await page.waitForTimeout(220)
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

    // Avatar setup preview cards at both supported display sizes.
    for (const size of [{ width: 1280, height: 720, key: '1280x720' }, { width: 1920, height: 1080, key: '1920x1080' }]) {
      await withPage(null, async (page) => {
        await page.setViewportSize({ width: size.width, height: size.height })
        await page.getByRole('button', { name: 'Bắt đầu' }).click()
        await page.getByRole('heading', { name: 'Tạo nhân vật' }).waitFor()
        await page.waitForTimeout(700)
        await shot(page, `avatar-setup-${size.key}`, 'setup')
      }, size)
    }

    // All three avatars: full-body back/profile/front/three-quarter at close
    // range (one zoom step still frames the shoes), a closer portrait for
    // hair/face detail, plus normal gameplay distance.
    for (const preset of [0, 1, 2]) {
      const name = ['leaf', 'cloud', 'sun'][preset]
      await withPage(avatarSave(preset), async (page) => {
        await setHud(page, false)
        let yaw = 0
        await zoom(page, 1)
        await shot(page, `${name}-back-1280x720`, 'characters')
        yaw = await dragToYaw(page, yaw, Math.PI / 2)
        await shot(page, `${name}-profile-1280x720`, 'characters')
        yaw = await dragToYaw(page, yaw, Math.PI)
        await shot(page, `${name}-front-1280x720`, 'characters')
        yaw = await dragToYaw(page, yaw, Math.PI * 0.72)
        await shot(page, `${name}-threequarter-1280x720`, 'characters')
        await zoom(page, 2)
        await shot(page, `${name}-portrait-1280x720`, 'characters')
        await zoom(page, -3)
        yaw = await dragToYaw(page, yaw, Math.PI * 0.72)
        void yaw
        await shot(page, `${name}-gameplay-threequarter-1280x720`, 'characters')
        yaw = await dragToYaw(page, Math.PI * 0.72, Math.PI * 0.45)
        await shot(page, `${name}-gameplay-back-1280x720`, 'characters')
        void yaw
      })
    }

    // Clean landmark/environment composition (HUD hidden).
    const landmarkViews = [
      ['plaza', { x: 0, z: 0 }, null],
      ['school', { x: 0, z: -9.4 }, { x: 0, z: -17 }],
      ['garden', { x: 7.3, z: -3 }, { x: 16.5, z: -3 }],
      ['factory', { x: 14, z: 7.0 }, { x: 14, z: 15 }],
      ['studio', { x: -14, z: 7.0 }, { x: -14, z: 15 }],
      ['gallery', { x: -7.8, z: -3.8 }, { x: -16.5, z: -3 }],
    ]
    for (const [name, pos, target] of landmarkViews) {
      await withPage(villageAt(pos.x, pos.z), async (page) => {
        await setHud(page, false)
        if (target) {
          const yaw = Math.atan2(target.x - pos.x, target.z - pos.z)
          await dragToYaw(page, 0, yaw)
        }
        await shot(page, `${name}-world-1280x720`, 'world')
      })
    }

    // Final HUD at both display sizes plus the Factory process rail.
    for (const size of [{ width: 1280, height: 720, key: '1280x720' }, { width: 1920, height: 1080, key: '1920x1080' }]) {
      await withPage(villageAt(0, 0), async (page) => {
        await page.setViewportSize({ width: size.width, height: size.height })
        await page.waitForTimeout(400)
        await shot(page, `village-hud-${size.key}`, 'hud')
      }, size)
    }
    await withPage(factorySave(), async (page) => {
      await shot(page, 'factory-hud-1280x720', 'hud')
    })
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }

  await writeFile(`${OUT}/capture-log.json`, JSON.stringify({ pages, shots, logs }, null, 2))
  console.log(`captured ${shots} images across ${pages} page sessions; ${logs.length} console warnings/errors`)
  if (logs.length) console.log(logs.slice(0, 10).join('\n'))
}

await main()
