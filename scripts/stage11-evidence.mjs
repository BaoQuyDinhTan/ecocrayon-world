/**
 * Stage 11 visual evidence capture.
 *
 * Prerequisite: a production build in `dist/` (run `npm run build` first).
 * Serves the build on 127.0.0.1:4199 and captures the post-fix acceptance set
 * at 1280x720 and 1920x1080 plus representative camera frame sequences.
 * Segment saves stage only the starting zone/state; interaction, drawing and
 * camera movement use real keyboard/mouse input. No test hooks are used.
 */
import { spawn } from 'node:child_process'
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import http from 'node:http'
import { chromium } from 'playwright'

const PORT = 4199
const URL = `http://127.0.0.1:${PORT}`
const AFTER = 'docs/design/evidence/stage11/after'
const SEQUENCES = `${AFTER}/sequences`
const LANDMARKS = `${AFTER}/landmarks`
const PLAYER = `${AFTER}/player`
const POSTRC = `${AFTER}/postrc`
const POSTRC_CHARACTER = `${POSTRC}/character`
const POSTRC_SEQUENCES = `${POSTRC}/sequences`

const base = {
  version: 1,
  player: { name: 'Bin', preset: 0 },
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
  paintings: [
    { id: 'painting-1', title: 'Tranh một', createdAt: 1_700_000_000_000 },
    { id: 'painting-2', title: 'Tranh hai', createdAt: 1_700_000_000_100 },
  ],
  settings: { muted: true, volume: 0, reducedMotion: true },
  flags: { certificateSeen: true, creditsSeen: true, certificateAt: null },
}

const completed = {
  ...base,
  quest: { chapter: 'complete' },
  rewards: {
    stars: 18,
    greenPoints: 3,
    badges: ['scholar', 'gardener', 'maker', 'artist', 'master'],
    awarded: [...base.rewards.awarded, 'badge.master', 'cert.maker'],
  },
  flags: { certificateSeen: true, creditsSeen: true, certificateAt: 1_700_000_000_000 },
}

const studioStart = {
  ...base,
  quest: { chapter: 'studio' },
  rewards: {
    stars: 13,
    greenPoints: 3,
    badges: ['scholar', 'gardener', 'maker'],
    awarded: base.rewards.awarded.filter((id) => id !== 'badge.artist'),
  },
  paintings: [],
}

const schoolStart = {
  ...base,
  quest: { chapter: 'school' },
  progress: { lessonsDone: [], factoryStepsDone: [] },
  world: {
    ...base.world,
    unlockedZones: ['plaza', 'school'],
    positions: { ...base.world.positions, village: { x: 0, y: 0, z: -13.4 } },
  },
  rewards: { stars: 0, greenPoints: 0, badges: [], awarded: [] },
  inventory: { seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
  paintings: [],
}

const factoryStage3 = {
  version: 1,
  player: { name: 'Bin', preset: 0 },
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
      'badge.scholar', 'gp.water.1', 'gp.water.2', 'gp.water.3', 'item.carrot',
      'badge.gardener',
    ],
  },
  paintings: [],
  settings: { muted: true, volume: 0, reducedMotion: true },
  flags: { certificateSeen: true, creditsSeen: true, certificateAt: null },
}

let paintingImage = 'data:image/webp;base64,'

function withVillage(save, x, z) {
  return {
    ...save,
    world: {
      ...save.world,
      positions: { ...save.world.positions, village: { x, y: 0, z } },
    },
  }
}

/** Door face centres and free approach spots from `src/engine/village/doors.ts`. */
const DOORS = {
  school: { approach: { x: 0, z: -13.4 }, face: { x: 0, z: -14.5 }, prompt: 'Vào lớp học' },
  garden: { approach: { x: 10.85, z: -3 }, face: { x: 11.85, z: -3 }, prompt: 'Đi qua cổng để vào vườn' },
  studio: { approach: { x: -14, z: 10.9 }, face: { x: -14, z: 12 }, prompt: 'Vào xưởng vẽ' },
  gallery: { approach: { x: -11.9, z: -1.1 }, face: { x: -13, z: -1.1 }, prompt: 'Vào phòng tranh' },
}

function waitForServer() {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 30_000
    const attempt = () => {
      const request = http.get(URL, (response) => {
        response.resume()
        resolve()
      })
      request.on('error', () => {
        if (Date.now() > deadline) reject(new Error('preview server did not start'))
        else setTimeout(attempt, 250)
      })
    }
    attempt()
  })
}

async function exists(path) {
  try {
    await readFile(path)
    return true
  } catch {
    return false
  }
}

async function main() {
  if (!(await exists('dist/index.html'))) {
    throw new Error('Run `npm run build` before capturing Stage 11 evidence.')
  }
  await mkdir(AFTER, { recursive: true })
  await mkdir(`${SEQUENCES}/E07-camera-orbit-1280x720`, { recursive: true })
  await mkdir(`${SEQUENCES}/E07-camera-orbit-1920x1080`, { recursive: true })
  await mkdir(`${SEQUENCES}/H1-player-walk-1280x720`, { recursive: true })
  await mkdir(`${SEQUENCES}/H1-player-walk-1920x1080`, { recursive: true })
  await mkdir(LANDMARKS, { recursive: true })
  await mkdir(PLAYER, { recursive: true })
  await mkdir(POSTRC, { recursive: true })
  await mkdir(POSTRC_CHARACTER, { recursive: true })
  for (const size of ['1280x720', '1920x1080']) {
    await mkdir(`${POSTRC_SEQUENCES}/factory-orbit-${size}`, { recursive: true })
    await mkdir(`${POSTRC_SEQUENCES}/studio-door-orbit-${size}`, { recursive: true })
  }

  const server = spawn(
    'npm',
    ['run', 'preview', '--', '--outDir', 'dist', '--port', String(PORT), '--host', '127.0.0.1'],
    { stdio: 'ignore' },
  )
  const browser = await chromium.launch(process.env.ECOCRAYON_CHROMIUM_CHANNEL
    ? {
        channel: process.env.ECOCRAYON_CHROMIUM_CHANNEL,
        args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
      }
    : {})
  const paintPage = await browser.newPage({ viewport: { width: 900, height: 600 } })
  paintingImage = await paintPage.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 900
    canvas.height = 600
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2D canvas unavailable for evidence painting')
    ctx.fillStyle = '#FFF8E7'
    ctx.fillRect(0, 0, 900, 600)
    ctx.fillStyle = '#9BD8F1'
    ctx.fillRect(0, 0, 900, 360)
    ctx.fillStyle = '#FFC93C'
    ctx.beginPath()
    ctx.arc(690, 130, 72, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#7FBF62'
    ctx.beginPath()
    ctx.moveTo(0, 410)
    ctx.quadraticCurveTo(260, 300, 480, 405)
    ctx.quadraticCurveTo(720, 340, 900, 420)
    ctx.lineTo(900, 600)
    ctx.lineTo(0, 600)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#4CAF50'
    ctx.lineWidth = 28
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(150, 470)
    ctx.quadraticCurveTo(330, 340, 500, 455)
    ctx.stroke()
    ctx.fillStyle = '#F58220'
    ctx.beginPath()
    ctx.moveTo(470, 390)
    ctx.lineTo(560, 430)
    ctx.lineTo(500, 545)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#2F7D3A'
    ctx.lineWidth = 16
    for (const dx of [-35, 0, 35]) {
      ctx.beginPath()
      ctx.moveTo(515, 410)
      ctx.quadraticCurveTo(515 + dx, 330, 540 + dx, 290)
      ctx.stroke()
    }
    ctx.strokeStyle = '#E5484D'
    ctx.lineWidth = 26
    ctx.beginPath()
    ctx.moveTo(660, 500)
    ctx.lineTo(790, 420)
    ctx.stroke()
    ctx.strokeStyle = '#1E5F8C'
    ctx.lineWidth = 26
    ctx.beginPath()
    ctx.moveTo(200, 250)
    ctx.lineTo(330, 200)
    ctx.stroke()
    return canvas.toDataURL('image/webp', 0.8)
  })
  await paintPage.close()
  const logs = []
  let pageCount = 0

  async function withPage(save, fn, { images = true, reducedMotion = 'reduce', hideHud = false } = {}) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      reducedMotion,
    })
    const page = await context.newPage()
    page.on('console', (message) => {
      if (!['warning', 'error'].includes(message.type())) return
      const text = message.text()
      if (text.includes('ReadPixels')) return
      // Upstream R3F 9.8 uses THREE.Clock, deprecated in three r187.
      if (text.includes('THREE.Clock')) return
      logs.push(`${message.type()}: ${text}`)
    })
    page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`))
    await page.addInitScript(({ value, img }) => {
      localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
      if (img) {
        localStorage.setItem(
          'ecocrayon-paintings-v1',
          JSON.stringify({ 'painting-1': img, 'painting-2': img }),
        )
      } else {
        localStorage.removeItem('ecocrayon-paintings-v1')
      }
    }, { value: save, img: images ? paintingImage : null })
    await page.goto(URL)
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
    await page.waitForTimeout(1500)
    if (hideHud) {
      await page.evaluate(() => {
        document.querySelectorAll('.world-screen > *:not(.world-scene)').forEach((element) => {
          element.style.display = 'none'
        })
      })
    }
    pageCount += 1
    try {
      await fn(page)
    } finally {
      await context.close()
    }
  }

  async function withTitlePage(save, fn, { images = true, reducedMotion = 'reduce' } = {}) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      reducedMotion,
    })
    const page = await context.newPage()
    page.on('console', (message) => {
      if (!['warning', 'error'].includes(message.type())) return
      const text = message.text()
      if (text.includes('ReadPixels')) return
      if (text.includes('THREE.Clock')) return
      logs.push(`${message.type()}: ${text}`)
    })
    page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`))
    await page.addInitScript(({ value, img }) => {
      localStorage.setItem('ecocrayon-save', JSON.stringify({ state: value, version: 1 }))
      if (img) {
        localStorage.setItem(
          'ecocrayon-paintings-v1',
          JSON.stringify({ 'painting-1': img, 'painting-2': img }),
        )
      } else {
        localStorage.removeItem('ecocrayon-paintings-v1')
      }
    }, { value: save, img: images ? paintingImage : null })
    await page.goto(URL)
    await page.waitForTimeout(350)
    pageCount += 1
    try {
      await fn(page)
    } finally {
      await context.close()
    }
  }

  async function shot(page, name, width = 1280, height = 720, dir = AFTER) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(450)
    await page.screenshot({ path: `${dir}/${name}-${width}x${height}.png` })
    console.log('captured', name, `${width}x${height}`)
  }

  async function both(page, name, dir = AFTER) {
    await shot(page, name, 1280, 720, dir)
    await shot(page, name, 1920, 1080, dir)
  }

  async function drag(page, dx, dy) {
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 }
    const cx = viewport.width / 2
    const cy = viewport.height / 2
    const steps = 28
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    for (let index = 1; index <= steps; index += 1) {
      await page.mouse.move(cx + (dx * index) / steps, cy + (dy * index) / steps)
    }
    await page.mouse.up()
    await page.waitForTimeout(450)
  }

  async function dragYaw(page, yaw) {
    await drag(page, -yaw / 0.0035, 0)
  }

  async function stepFrames(page, code, frames) {
    await page.keyboard.down(code)
    for (let index = 0; index < frames; index += 1) {
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
    }
    await page.keyboard.up(code)
  }

  async function faceAndPrompt(page, door, beforeInteract) {
    const yaw = Math.atan2(
      door.face.x - door.approach.x,
      door.face.z - door.approach.z,
    )
    await dragYaw(page, yaw)
    await stepFrames(page, 'KeyW', 2)
    await page.waitForFunction(
      (prompt) => (document.querySelector('.hud-interact')?.textContent ?? '').includes(prompt),
      door.prompt,
      { timeout: 5000 },
    )
    if (beforeInteract) await beforeInteract(page)
  }

  async function interact(page, door) {
    await page.keyboard.press('KeyE')
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 })
    await page.waitForTimeout(500)
  }

  try {
    await waitForServer()

    // --- Landmark & plaza overview after set ---
    await withPage(base, async (page) => {
      await both(page, 'village-plaza', LANDMARKS)
    })
    const landmarkViews = [
      ['school', { x: 0, y: 0, z: -9.4 }, { x: 0, z: -17 }],
      ['garden', { x: 7.3, y: 0, z: -3 }, { x: 16.5, z: -3 }],
      ['factory', { x: 14, y: 0, z: 7.0 }, { x: 14, z: 15 }],
      ['studio', { x: -14, y: 0, z: 7.0 }, { x: -14, z: 15 }],
      ['gallery', { x: -7.8, y: 0, z: -3.8 }, { x: -16.5, z: -3 }],
    ]
    for (const [name, pos, target] of landmarkViews) {
      await withPage(withVillage(base, pos.x, pos.z), async (page) => {
        const yaw = Math.atan2(target.x - pos.x, target.z - pos.z)
        await dragYaw(page, yaw)
        await both(page, name, LANDMARKS)
      })
    }

    // --- E01 school roof/gable: wider, slightly raised view shows ridge, gable, oculus and bell tower ---
    await withPage(withVillage(schoolStart, 0, -4.6), async (page) => {
      await dragYaw(page, Math.PI)
      await drag(page, 0, -95)
      await both(page, 'E01-school-roof-gable')
    }, { images: false })

    // --- E03 school sequence (lesson 1-3 and completion) ---
    await withPage(schoolStart, async (page) => {
      await faceAndPrompt(page, DOORS.school)
      await interact(page, DOORS.school)
      await both(page, 'E03-school-lesson1')
      await page.getByRole('button', { name: 'carrot', exact: true }).click()
      await page.getByRole('button', { name: 'Bài tiếp theo' }).click()
      await page.waitForTimeout(350)
      await both(page, 'E03-school-lesson2')
      await page.getByRole('button', { name: 'Cam', exact: true }).click()
      await page.getByRole('button', { name: 'Bài tiếp theo' }).click()
      await page.waitForTimeout(350)
      await both(page, 'E03-school-lesson3')
      await page.getByRole('button', { name: 'Cà rốt', exact: true }).click()
      await page.getByRole('button', { name: 'Hoàn thành' }).click()
      await page.waitForTimeout(350)
      await both(page, 'E03-school-complete')
    }, { images: false })

    // --- E08 contextual factory labels + E06 opaque ceiling + E07 camera orbit ---
    await withPage(
      factoryStage3,
      async (page) => {
        await both(page, 'E08-factory-labels')
        const pitchPixels = 220
        await drag(page, 0, -pitchPixels)
        await both(page, 'E06-factory-ceiling')
        // Reset pitch to the default 0.22 rad, then capture a representative
        // 360-degree orbit sequence in 45-degree steps.
        await drag(page, 0, 131)
        for (let frame = 1; frame <= 8; frame += 1) {
          await dragYaw(page, Math.PI / 4)
          await page.setViewportSize({ width: 1280, height: 720 })
          await page.waitForTimeout(350)
          await page.screenshot({
            path: `${SEQUENCES}/E07-camera-orbit-1280x720/frame-${String(frame).padStart(2, '0')}.png`,
          })
          await page.setViewportSize({ width: 1920, height: 1080 })
          await page.waitForTimeout(350)
          await page.screenshot({
            path: `${SEQUENCES}/E07-camera-orbit-1920x1080/frame-${String(frame).padStart(2, '0')}.png`,
          })
        }
      },
    )
    for (const size of ['1280x720', '1920x1080']) {
      await copyFile(
        `${SEQUENCES}/E07-camera-orbit-${size}/frame-04.png`,
        `${AFTER}/E07-factory-camera-enclosure-${size}.png`,
      )
    }

    // --- E11 studio workspace (empty and drawn states) ---
    await withPage(
      withVillage(studioStart, -14, 10.9),
      async (page) => {
        await faceAndPrompt(page, DOORS.studio)
        await interact(page, DOORS.studio)
        const dialog = page.getByRole('dialog')
        const title = await dialog.getAttribute('aria-labelledby')
        const heading = title ? await page.locator(`#${title}`).textContent() : null
        if (heading !== 'Xưởng vẽ') throw new Error(`Unexpected studio dialog: ${heading}`)
        await both(page, 'E11-studio-canvas')
        await both(page, 'studio-ui', POSTRC)
        await page.setViewportSize({ width: 1280, height: 720 })
        await page.waitForTimeout(300)
        const canvas = page.locator('.studio-canvas')
        const box = await canvas.boundingBox()
        if (!box) throw new Error('Missing studio canvas bounds')
        await page.mouse.move(box.x + box.width * 0.24, box.y + box.height * 0.42)
        await page.mouse.down()
        for (let index = 1; index <= 18; index += 1) {
          await page.mouse.move(
            box.x + box.width * (0.24 + index * 0.02),
            box.y + box.height * (0.42 + Math.sin(index / 3) * 0.075),
          )
        }
        await page.mouse.up()
        await page.getByRole('button', { name: 'Cọ lớn', exact: true }).click()
        await page.getByRole('button', { name: 'Cà rốt', exact: true }).click()
        await page.mouse.move(box.x + box.width * 0.58, box.y + box.height * 0.55)
        await page.mouse.down()
        for (let index = 1; index <= 12; index += 1) {
          await page.mouse.move(
            box.x + box.width * (0.58 + index * 0.015),
            box.y + box.height * (0.55 - index * 0.01),
          )
        }
        await page.mouse.up()
        await both(page, 'E11-studio-drawing')
      },
      { images: false },
    )

    // --- E13 gallery exhibition wall ---
    await withPage(
      withVillage(base, -11.9, -1.1),
      async (page) => {
        await faceAndPrompt(page, DOORS.gallery)
        await interact(page, DOORS.gallery)
        const title = await page.getByRole('dialog').getAttribute('aria-labelledby')
        const heading = title ? await page.locator(`#${title}`).textContent() : null
        if (heading !== 'Phòng tranh') throw new Error(`Unexpected gallery dialog: ${heading}`)
        await both(page, 'E13-gallery-modal')
      },
    )

    // --- E14 completed gallery visitor mode ---
    await withPage(
      withVillage(completed, -11.9, -1.1),
      async (page) => {
        const visitDoor = { ...DOORS.gallery, prompt: 'Tham quan phòng tranh' }
        await faceAndPrompt(page, visitDoor, async () => {
          await both(page, 'E14-gallery-visit-prompt')
        })
        await interact(page, visitDoor)
        const title = await page.getByRole('dialog').getAttribute('aria-labelledby')
        const heading = title ? await page.locator(`#${title}`).textContent() : null
        if (heading !== 'Tham quan phòng tranh') {
          throw new Error(`Unexpected visitor dialog: ${heading}`)
        }
        await both(page, 'E14-gallery-visitor')
      },
    )

    // --- H1 player presentation: front, back and walk (normal motion) ---
    await withPage(base, async (page) => {
      for (let step = 0; step < 2; step += 1) {
        await page.keyboard.press('Equal')
        await page.waitForTimeout(80)
      }
      await page.waitForTimeout(400)
      await both(page, 'player-back', PLAYER)
      await dragYaw(page, Math.PI)
      await both(page, 'player-front', PLAYER)
      await dragYaw(page, Math.PI)
      await stepFrames(page, 'KeyW', 5)
      await both(page, 'player-walk', PLAYER)
    }, { reducedMotion: 'no-preference' })

    // Representative walk frame sequence at both desktop sizes (normal motion).
    for (const [width, height] of [[1280, 720], [1920, 1080]]) {
      await withPage(base, async (page) => {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(500)
        for (let step = 0; step < 2; step += 1) {
          await page.keyboard.press('Equal')
          await page.waitForTimeout(80)
        }
        await page.waitForTimeout(450)
        await page.keyboard.down('KeyW')
        try {
          for (let frame = 1; frame <= 6; frame += 1) {
            for (let tick = 0; tick < 2; tick += 1) {
              await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
            }
            await page.screenshot({
              path: `${SEQUENCES}/H1-player-walk-${width}x${height}/frame-${String(frame).padStart(2, '0')}.png`,
            })
          }
        } finally {
          await page.keyboard.up('KeyW')
        }
      }, { reducedMotion: 'no-preference' })
    }

    // --- Post-RC human-acceptance fixes ---
    const walkAndShot = async (page, keys, name, width, height, dir) => {
      try {
        for (const key of keys) await page.keyboard.down(key)
        await shot(page, name, width, height, dir)
      } finally {
        for (const key of keys) await page.keyboard.up(key)
      }
      await page.waitForTimeout(300)
    }

    // Character turntable: front/side/rear-3/4 idle and walk at both sizes.
    // HUD is hidden only for this turntable framing so the full body is visible.
    for (const [width, height] of [[1280, 720], [1920, 1080]]) {
      await withPage(base, async (page) => {
        await page.setViewportSize({ width, height })
        await dragYaw(page, Math.PI)
        await page.waitForTimeout(350)
        await shot(page, 'character-front-idle', width, height, POSTRC_CHARACTER)
        await dragYaw(page, Math.PI / 2)
        await shot(page, 'character-side-idle', width, height, POSTRC_CHARACTER)
        await dragYaw(page, (3 * Math.PI) / 4)
        await shot(page, 'character-rear34-idle', width, height, POSTRC_CHARACTER)
        await dragYaw(page, (3 * Math.PI) / 4)
        await walkAndShot(page, ['KeyS'], 'character-front-walk', width, height, POSTRC_CHARACTER)
        await walkAndShot(page, ['KeyD'], 'character-side-walk', width, height, POSTRC_CHARACTER)
        await walkAndShot(page, ['KeyW', 'KeyD'], 'character-rear34-walk', width, height, POSTRC_CHARACTER)
      }, { hideHud: true, reducedMotion: 'no-preference' })
    }

    // School front/side/rear views after the roof/gable and oculus rebuild.
    await withPage(withVillage(base, 0, -2.8), async (page) => {
      await dragYaw(page, Math.PI)
      await drag(page, 0, -75)
      await both(page, 'school-front', POSTRC)
    })
    await withPage(withVillage(base, 11.5, -17), async (page) => {
      await dragYaw(page, -Math.PI / 2)
      await drag(page, 0, -65)
      await both(page, 'school-side', POSTRC)
    })
    await withPage(withVillage(base, 10, -25), async (page) => {
      await dragYaw(page, Math.atan2(-10, 8))
      await drag(page, 0, -75)
      await both(page, 'school-rear', POSTRC)
    })

    // Garden signpost and arch typography/glitch closeups.
    await withPage(withVillage(base, 9.7, -6.2), async (page) => {
      await dragYaw(page, Math.atan2(12.45 - 9.7, -6 + 6.2))
      for (let step = 0; step < 2; step += 1) {
        await page.keyboard.press('Equal')
        await page.waitForTimeout(120)
      }
      await page.waitForTimeout(400)
      await both(page, 'garden-signpost', POSTRC)
    })
    await withPage(withVillage(base, 8.2, -3), async (page) => {
      await dragYaw(page, Math.atan2(16.5 - 8.2, 0))
      await both(page, 'garden-arch', POSTRC)
    })

    // Factory and studio exterior/prop edge-glitch views.
    await withPage(withVillage(base, 14, 8.6), async (page) => {
      await dragYaw(page, Math.atan2(0, 12 - 8.6))
      await both(page, 'factory-door-front', POSTRC)
      await drag(page, 160, 0)
      await both(page, 'factory-door-angle', POSTRC)
    })
    await withPage(withVillage(base, 17.0, 8.4), async (page) => {
      await dragYaw(page, Math.atan2(-0.2, 11.55 - 8.4))
      await page.keyboard.press('Equal')
      await page.waitForTimeout(300)
      await both(page, 'factory-barrel', POSTRC)
    })
    await withPage(withVillage(base, 9.8, 9.6), async (page) => {
      await dragYaw(page, Math.atan2(4.2, 12 - 9.6))
      await both(page, 'factory-corner', POSTRC)
    })
    await withPage(withVillage(base, -14, 9.4), async (page) => {
      await dragYaw(page, Math.atan2(0, 12 - 9.4))
      await both(page, 'studio-door-front', POSTRC)
      await drag(page, 160, 0)
      await both(page, 'studio-door-angle', POSTRC)
    })
    await withPage(
      {
        ...factoryStage3,
        world: {
          ...factoryStage3.world,
          positions: { ...factoryStage3.world.positions, factory: { x: 0, y: 0, z: 3.2 } },
        },
      },
      async (page) => {
        await dragYaw(page, Math.PI)
        await both(page, 'factory-interior-door', POSTRC)
      },
      { images: false },
    )

    // Short real-drag orbit sequences for edge-flicker review of factory trim
    // (door, barrel, corners) and the studio door facade.
    for (const [width, height] of [[1280, 720], [1920, 1080]]) {
      const size = `${width}x${height}`
      await withPage(withVillage(base, 14, 8.6), async (page) => {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(350)
        for (let frame = 1; frame <= 6; frame += 1) {
          await page.waitForTimeout(300)
          await page.screenshot({
            path: `${POSTRC_SEQUENCES}/factory-orbit-${size}/frame-${String(frame).padStart(2, '0')}.png`,
          })
          await drag(page, -110, 0, 250)
        }
      })
      await withPage(withVillage(base, -14, 9.4), async (page) => {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(350)
        for (let frame = 1; frame <= 6; frame += 1) {
          await page.waitForTimeout(300)
          await page.screenshot({
            path: `${POSTRC_SEQUENCES}/studio-door-orbit-${size}/frame-${String(frame).padStart(2, '0')}.png`,
          })
          await drag(page, -110, 0, 250)
        }
      })
    }

    // Restart/continue flow: Continue preserves the completed save; New Game
    // and Settings restart route through avatar reselection; Back preserves it.
    await withTitlePage(completed, async (page) => {
      await both(page, 'restart-title', POSTRC)
      await page.getByRole('button', { name: 'Chơi ván mới' }).click()
      await both(page, 'restart-avatar-newgame', POSTRC)
      await page.getByRole('button', { name: 'Quay lại' }).click()
      await page.waitForTimeout(250)
      await page.getByRole('button', { name: 'Tiếp tục' }).click()
      await page.waitForTimeout(1800)
      await page.getByRole('button', { name: 'Cài đặt' }).click()
      await page.getByRole('tab', { name: 'Trò chơi' }).click()
      await page.getByRole('button', { name: 'Bắt đầu lại' }).click()
      await both(page, 'restart-settings-confirm', POSTRC)
      await page.getByRole('button', { name: 'Xác nhận' }).click()
      await both(page, 'restart-avatar-from-settings', POSTRC)
      await page.getByRole('button', { name: 'Quay lại' }).click()
      await page.waitForTimeout(250)
      await page.getByRole('button', { name: 'Tiếp tục' }).click()
      await page.waitForTimeout(1800)
      await both(page, 'restart-continue-world', POSTRC)
    })

    if (logs.length > 0) {
      console.error('Browser console warnings/errors:')
      for (const line of logs.slice(0, 40)) console.error('  ' + line)
      throw new Error(`${logs.length} browser console warning(s) captured`)
    }
    console.log(`captured ${pageCount} page sessions cleanly`)
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
