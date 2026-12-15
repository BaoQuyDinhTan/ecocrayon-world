/**
 * Full-body motion evidence for the three Stage 12 avatars. Serves production
 * `dist/` on 127.0.0.1:4195; normal motion, default gameplay camera distance,
 * HUD hidden, real keyboard movement at a three-quarter front angle.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4195
const URL = `http://127.0.0.1:${PORT}`
const OUT = process.argv[2] ?? 'docs/design/evidence/stage12/after/characters/sequences'
const YAW_PER_PIXEL = 0.0035

function saveFor(preset) {
  return {
    version: 1,
    player: { name: 'An', preset },
    world: {
      sceneId: 'village',
      positions: { village: { x: 2, y: 0, z: -3 }, factory: { x: 0, y: 0, z: 4.4 } },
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
    settings: { muted: true, volume: 0, reducedMotion: false, camera: { mode: 'drag', sensitivity: 1 } },
    flags: { certificateSeen: true, creditsSeen: true, certificateAt: null },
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
  let frames = 0
  try {
    await waitForServer()
    for (const preset of [0, 1, 2]) {
      const name = ['leaf', 'cloud', 'sun'][preset]
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' })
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
      }, saveFor(preset))
      await page.goto(URL)
      await page.getByRole('button', { name: 'Tiếp tục' }).click()
      await page.getByRole('heading', { name: 'Quảng trường' }).waitFor()
      await page.waitForTimeout(1500)
      await page.evaluate(() => {
        document.querySelectorAll('.world-screen > *:not(.world-scene)').forEach((element) => { element.style.display = 'none' })
      })
      // Face the camera from a three-quarter front angle at default distance.
      const targetYaw = Math.PI - 0.55
      let remaining = -targetYaw / YAW_PER_PIXEL
      while (Math.abs(remaining) > 0.5) {
        const step = Math.max(-340, Math.min(340, remaining))
        await page.mouse.move(640, 360)
        await page.mouse.down()
        for (let index = 1; index <= 20; index += 1) await page.mouse.move(640 + (step * index) / 20, 360)
        await page.mouse.up()
        await page.waitForTimeout(160)
        remaining -= step
      }
      await page.waitForTimeout(400)
      const dir = `${OUT}/${name}-walk-1280x720`
      await mkdir(dir, { recursive: true })
      await page.keyboard.down('KeyS')
      for (let frame = 1; frame <= 4; frame += 1) {
        await page.waitForTimeout(150)
        await page.screenshot({ path: `${dir}/frame-${String(frame).padStart(2, '0')}.png` })
        frames += 1
      }
      await page.keyboard.up('KeyS')
      await page.keyboard.down('ShiftLeft')
      await page.keyboard.down('KeyS')
      for (let frame = 1; frame <= 2; frame += 1) {
        await page.waitForTimeout(150)
        await page.screenshot({ path: `${dir}/run-frame-${String(frame).padStart(2, '0')}.png` })
        frames += 1
      }
      await page.keyboard.up('KeyS')
      await page.keyboard.up('ShiftLeft')
      await context.close()
      console.log('captured motion for', name)
    }
    await writeFile(`${OUT}/motion-capture-log.json`, JSON.stringify({ frames, logs }, null, 2))
    console.log('motion capture complete;', frames, 'frames;', logs.length, 'console warnings/errors')
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }
}

await main()
