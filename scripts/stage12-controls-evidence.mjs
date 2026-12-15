/**
 * Stage 12 real-browser mouse-look evidence. Serves production `dist/` on
 * 127.0.0.1:4197 and captures the default free-look locked/idle HUD plus the
 * Settings look tab at both desktop sizes, recording actual pointer-lock state.
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4197
const URL = `http://127.0.0.1:${PORT}`
const OUT = 'docs/design/evidence/stage12/after/controls'
const SIZES = [{ width: 1280, height: 720, key: '1280x720' }, { width: 1920, height: 1080, key: '1920x1080' }]

const save = {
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
  // No camera preference: legacy/clean save resolves to free-look.
  settings: { muted: true, volume: 0, reducedMotion: true },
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
    await page.waitForTimeout(900)

    const observe = () => page.evaluate(() => ({
      pointerLock: document.pointerLockElement?.tagName ?? null,
      status: document.querySelector('.hud-camera-status')?.getAttribute('data-status') ?? null,
      statusText: document.querySelector('.hud-camera-status')?.textContent ?? '',
      controlsText: document.querySelector('.hud-controls')?.textContent ?? '',
      panel: document.querySelector('[role="dialog"]')?.getAttribute('role') ?? null,
      savedCamera: (JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}').state?.settings ?? {}).camera ?? null,
    }))

    const observed = {}
    observed.afterContinue = await observe()
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height })
      await page.waitForTimeout(350)
      await page.screenshot({ path: `${OUT}/free-look-locked-${size.key}.png` })
    }
    // Browser-native Escape unlock: no Pause, no immediate recapture.
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    observed.afterEscape = await observe()
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height })
      await page.waitForTimeout(350)
      await page.screenshot({ path: `${OUT}/free-look-idle-prompt-${size.key}.png` })
    }
    // Settings shows the implicit free-look default without writing it.
    await page.getByRole('button', { name: 'Cài đặt' }).click()
    await page.getByRole('dialog').waitFor()
    observed.settingsOpen = await observe()
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height })
      await page.waitForTimeout(350)
      await page.screenshot({ path: `${OUT}/settings-look-free-look-${size.key}.png` })
    }
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    observed.afterSettingsClose = await observe()
    await writeFile(`${OUT}/capture-log.json`, JSON.stringify({ observed, logs }, null, 2))
    console.log(JSON.stringify({ observed, logs }, null, 2))
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }
}

await main()
