/**
 * Clean unobstructed orbit around the reported Factory blue-barrel corner.
 * Serves production `dist/` on 127.0.0.1:4196. Player stands east of the corner
 * so the corner stays left of the avatar for the whole real-drag sequence.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4196
const URL = `http://127.0.0.1:${PORT}`
const OUT = 'docs/design/evidence/stage12/after/factory'
const SIZES = [{ width: 1280, height: 720, key: '1280x720' }, { width: 1920, height: 1080, key: '1920x1080' }]
const YAW_PER_PIXEL = 0.0035

const save = {
  version: 1,
  player: { name: 'An', preset: 0 },
  world: {
    sceneId: 'village',
    positions: { village: { x: 19.8, y: 0, z: 8.8 }, factory: { x: 0, y: 0, z: 4.4 } },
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
  try {
    await waitForServer()
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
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
    }, save)
    await page.goto(URL)
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
    await page.getByRole('heading', { name: 'Quảng trường' }).waitFor()
    await page.waitForTimeout(1400)
    await page.evaluate(() => {
      document.querySelectorAll('.world-screen > *:not(.world-scene)').forEach((element) => { element.style.display = 'none' })
    })

    async function dragPixels(dx, dy = 0) {
      const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
      const cx = viewport.width / 2
      const cy = viewport.height / 2
      let remainingX = dx
      let remainingY = dy
      while (Math.abs(remainingX) > 0.5 || Math.abs(remainingY) > 0.5) {
        const stepX = Math.max(-340, Math.min(340, remainingX))
        const stepY = Math.max(-200, Math.min(200, remainingY))
        await page.mouse.move(cx, cy)
        await page.mouse.down()
        for (let index = 1; index <= 20; index += 1) {
          await page.mouse.move(cx + (stepX * index) / 20, cy + (stepY * index) / 20)
        }
        await page.mouse.up()
        await page.waitForTimeout(160)
        remainingX -= stepX
        remainingY -= stepY
      }
      await page.waitForTimeout(280)
    }

    async function dragToYaw(currentYaw, targetYaw) {
      const dx = -(targetYaw - currentYaw) / YAW_PER_PIXEL
      if (Math.abs(dx) > 1) await dragPixels(dx, 0)
      return targetYaw
    }

    async function captureBoth(name) {
      for (const size of SIZES) {
        await page.setViewportSize({ width: size.width, height: size.height })
        await page.waitForTimeout(420)
        await page.screenshot({ path: `${OUT}/${name}-${size.key}.png` })
        console.log('captured', name, size.key)
      }
    }

    let yaw = 0
    // Orbit on the open side of the corner, keeping the corner ~15-29 degrees
    // left of the avatar and both perpendicular faces unobstructed.
    const yaws = [0.25, 0.15, 0.05, -0.05, -0.15, -0.25]
    for (let frame = 0; frame < yaws.length; frame += 1) {
      yaw = await dragToYaw(yaw, yaws[frame])
      await captureBoth(`factory-corner-reported-frame-${String(frame + 1).padStart(2, '0')}`)
    }
    yaw = await dragToYaw(yaw, 0.06)
    void yaw
    await captureBoth('factory-corner-reported-wide')
    await writeFile(`${OUT}/corner-capture-log.json`, JSON.stringify({ yaws, logs }, null, 2))
    console.log('corner capture complete;', logs.length, 'console warnings/errors')
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }
}

await main()
