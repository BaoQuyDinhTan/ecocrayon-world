import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const PORT = 4181
const URL = `http://127.0.0.1:${PORT}`
const OUT = 'docs/design/evidence/stage10'

const save = {
  version: 1,
  player: { name: 'Bin', preset: 0 },
  world: {
    sceneId: 'village',
    positions: { village: { x: 0, y: 0, z: 0 }, factory: { x: 0, y: 0, z: 4.4 } },
    unlockedZones: ['plaza', 'school', 'garden', 'factory', 'studio', 'gallery'],
  },
  quest: { chapter: 'complete' },
  inventory: { seeds: 0, carrots: 0, crayonBoxes: 1, planted: false, waterings: 0 },
  progress: {
    lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'],
    factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour', 'pack'],
  },
  rewards: {
    stars: 18,
    greenPoints: 3,
    badges: ['scholar', 'gardener', 'maker', 'artist', 'master'],
    awarded: [
      'lesson.name.carrot', 'lesson.color.match', 'lesson.shape.carrot', 'item.seeds',
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot',
      'badge.gardener', 'item.crayonbox', 'badge.maker', 'badge.artist',
      'badge.master', 'cert.maker',
    ],
  },
  paintings: [
    { id: 'painting-1', title: 'Tranh một', createdAt: 1_700_000_000_000 },
    { id: 'painting-2', title: 'Tranh hai', createdAt: 1_700_000_000_100 },
  ],
  settings: { muted: true, volume: 0, reducedMotion: true },
  flags: { certificateSeen: true, creditsSeen: false, certificateAt: 1_700_000_000_000 },
}

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      await fetch(URL)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error('preview server did not start')
}

async function shot(page, name, width, height) {
  await page.setViewportSize({ width, height })
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  await page.screenshot({ path: `${OUT}/${name}-${width}.png`, fullPage: false })
}

const server = spawn('npm', ['run', 'preview', '--', '--outDir', 'dist', '--port', String(PORT), '--host', '127.0.0.1'], {
  stdio: 'ignore',
  detached: false,
})
try {
  await waitForServer()
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
    await page.addInitScript((value) => {
      window.localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
    }, save)
    await page.goto(URL)
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
    await page.getByRole('heading', { name: 'Quảng trường' }).waitFor()

    async function openPause() {
      await page.getByRole('button', { name: 'Tạm dừng' }).click()
      const pause = page.getByRole('dialog')
      await pause.getByRole('heading', { name: 'Tạm dừng' }).waitFor()
      return pause
    }

    let pause = await openPause()
    await shot(page, 'after-pause', 1280, 720)
    await shot(page, 'after-pause', 1920, 1080)
    await pause.getByRole('button', { name: 'Ghi công' }).click()
    const credits = page.getByRole('dialog')
    await credits.getByRole('heading', { name: 'Ghi công' }).waitFor()
    await shot(page, 'after-credits', 1280, 720)
    await shot(page, 'after-credits', 1920, 1080)
    await shot(page, 'after-credits', 640, 360)
    await credits.getByRole('button', { name: 'Đóng' }).click()

    pause = await openPause()
    await pause.getByRole('button', { name: 'Thành tích' }).click()
    const achievements = page.getByRole('dialog')
    await achievements.getByRole('heading', { name: 'Thành tích' }).waitFor()
    await shot(page, 'after-achievements', 1280, 720)
    await shot(page, 'after-achievements', 1920, 1080)
    await achievements.getByRole('button', { name: 'Đóng' }).click()

    pause = await openPause()
    await pause.getByRole('button', { name: 'Giấy chứng nhận' }).click()
    const certificate = page.getByRole('dialog')
    await certificate.getByRole('heading', { name: 'Giấy chứng nhận' }).waitFor()
    await shot(page, 'after-certificate', 1280, 720)
    await shot(page, 'after-certificate', 1920, 1080)
    await page.close()
  } finally {
    await browser.close()
  }
} finally {
  server.kill('SIGTERM')
}
