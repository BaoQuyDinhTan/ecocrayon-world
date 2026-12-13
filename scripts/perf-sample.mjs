#!/usr/bin/env node
/**
 * perf-sample.mjs — requestAnimationFrame sampler for the ECOCRAYON factory.
 *
 * PREREQUISITE
 *   A running app with a persisted save whose `world.sceneId` is `factory`.
 *   Open the normal app, reach the factory once (the app persists the scene and
 *   station prefix), then leave that server running.
 *
 * USAGE
 *   node scripts/perf-sample.mjs
 *   PERF_URL=http://127.0.0.1:4173 PERF_SECONDS=10 PERF_OUT=perf-report.json \
 *     node scripts/perf-sample.mjs
 *
 *   PERF_URL      Base URL to sample (default http://127.0.0.1:4173).
 *   PERF_SECONDS  Sampling window in seconds (default 10).
 *   PERF_OUT      JSON report path (default ./perf-report.json).
 *   PERF_SAVE     Optional path to an `ecocrayon-save` envelope exported from a
 *                 browser that is already on the factory route. A fresh sampler
 *                 profile has empty local storage, so this restores the exact
 *                 persisted state before boot. The sampler never presses
 *                 gameplay keys or writes the save.
 *
 * POINTING AT THE FACTORY ROUTE
 *   The app has no URL router: world/scene progress lives in the
 *   `ecocrayon-save` localStorage key. In a browser where the factory is open,
 *   copy that key's JSON into a file and run:
 *
 *     PERF_URL=http://127.0.0.1:4173 PERF_SAVE=/tmp/factory-save.json \
 *       node scripts/perf-sample.mjs
 *
 *   Reusing a browser profile is not enough because this sampler launches its
 *   own headless context. Without PERF_SAVE the report's `error` explains that
 *   the persisted scene is missing.
 *
 * WHAT IT DOES
 *   Loads the URL, verifies the persisted route is the factory, resumes from
 *   the title if Continue is showing, then collects requestAnimationFrame
 *   deltas from the idle page and reports average/median/p95 frame time and
 *   FPS. It never moves the avatar, presses a station key, or writes the save;
 *   the only click is the title's Continue action when the app boots there.
 *
 *   Frame rate is a Stage 10 release target, not a CI gate. A slow or missing
 *   server is reported in `error` with a clear console message, and the process
 *   still exits 0.
 */
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const url = process.env.PERF_URL ?? 'http://127.0.0.1:4173'
const secondsInput = Number(process.env.PERF_SECONDS ?? '10')
const requestedSeconds = Number.isFinite(secondsInput) && secondsInput > 0 ? secondsInput : 10
const outPath = resolve(process.env.PERF_OUT ?? 'perf-report.json')
const savePath = process.env.PERF_SAVE === undefined ? null : resolve(process.env.PERF_SAVE)

function round(value) {
  return Math.round(value * 100) / 100
}

function quantile(sorted, fraction) {
  if (sorted.length === 0) return null
  const index = (sorted.length - 1) * fraction
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}

function summarize(deltas, windowMs) {
  if (deltas.length === 0) {
    return {
      frames: 0,
      durationMs: 0,
      averageFrameMs: null,
      medianFrameMs: null,
      p95FrameMs: null,
      averageFps: null,
      medianFps: null,
      p95Fps: null,
      jankFrames: 0,
    }
  }
  const sorted = [...deltas].sort((a, b) => a - b)
  const average = deltas.reduce((total, delta) => total + delta, 0) / deltas.length
  const median = quantile(sorted, 0.5) ?? 0
  const p95 = quantile(sorted, 0.95) ?? 0
  const fps = (frameMs) => (frameMs > 0 ? 1000 / frameMs : null)
  return {
    frames: deltas.length,
    durationMs: round(windowMs),
    averageFrameMs: round(average),
    medianFrameMs: round(median),
    p95FrameMs: round(p95),
    averageFps: round(fps(average) ?? 0),
    medianFps: round(fps(median) ?? 0),
    p95Fps: round(fps(p95) ?? 0),
    // A frame slower than 50 ms is below 20 FPS; useful context, never a gate.
    jankFrames: deltas.filter((delta) => delta > 50).length,
  }
}

function baseReport() {
  return {
    url,
    requestedSeconds,
    capturedAt: new Date().toISOString(),
    scene: null,
    heading: null,
    error: null,
    frames: 0,
    durationMs: 0,
    averageFrameMs: null,
    medianFrameMs: null,
    p95FrameMs: null,
    averageFps: null,
    medianFps: null,
    p95Fps: null,
    jankFrames: 0,
  }
}

async function sample(browser) {
  const page = await browser.newPage()
  if (savePath !== null) {
    const raw = await readFile(savePath, 'utf8')
    const envelope = JSON.parse(raw)
    if (envelope?.state?.world?.sceneId !== 'factory') {
      throw new Error(`${savePath} is not a factory-scene save envelope`)
    }
    await page.addInitScript((value) => {
      if (window.localStorage.getItem('ecocrayon-save') === null) {
        window.localStorage.setItem('ecocrayon-save', value)
      }
    }, JSON.stringify(envelope))
  }
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 })

  const scene = await page.evaluate(() => {
    const raw = window.localStorage.getItem('ecocrayon-save')
    if (raw === null) return null
    try {
      return JSON.parse(raw)?.state?.world?.sceneId ?? null
    } catch {
      return null
    }
  })
  if (scene !== 'factory') {
    throw new Error(
      `persisted scene is ${scene ?? 'missing'}; open the app, enter the factory, ` +
      'then rerun so the sampler measures the factory route instead of the village/title.',
    )
  }

  // A fresh page starts at the title. Continue/Start is the only click the
  // sampler performs; it does not touch any gameplay control. Match the
  // accessible name so the lookup survives markup and class changes.
  const titleAction = page.getByRole('button', { name: /^(Bắt đầu|Tiếp tục)$/ })
  if (await titleAction.count() > 0) {
    await titleAction.first().click()
  }
  await page.waitForSelector('#world-heading', { state: 'visible', timeout: 20_000 })
  // Let the scene mount and the first real frames render before sampling.
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))

  const heading = (await page.locator('#world-heading').innerText()).trim()
  const windowMs = Math.max(1, requestedSeconds) * 1000
  const deltas = await page.evaluate(async (durationMs) => {
    const samples = []
    const started = performance.now()
    let last = started
    await new Promise((resolve) => {
      const tick = (now) => {
        samples.push(now - last)
        last = now
        if (now - started >= durationMs) {
          resolve()
          return
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    return samples
  }, windowMs)

  const summary = summarize(deltas, windowMs)
  return { scene, heading, ...summary }
}

const report = baseReport()
try {
  const browser = await chromium.launch({ headless: true })
  try {
    Object.assign(report, await sample(browser))
  } finally {
    await browser.close()
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  // Playwright decorates some errors with terminal colour escapes.
  report.error = message.replace(/\u001b\[[0-9;]*m/g, '')
  console.error(`[perf-sample] sampled nothing: ${report.error}`)
  console.error('[perf-sample] frame rate is a release target, so this run still exits 0.')
}

try {
  await writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  console.log(`[perf-sample] wrote ${outPath}`)
  if (report.error === null) {
    console.log(
      `[perf-sample] ${report.scene} ${report.frames} frames in ${report.durationMs} ms: ` +
      `average ${report.averageFps} fps, median ${report.medianFps} fps, ` +
      `p95 ${report.p95Fps} fps (p95 frame ${report.p95FrameMs} ms), ` +
      `${report.jankFrames} frames over 50 ms`,
    )
  }
} catch (error) {
  console.error(
    `[perf-sample] could not write ${outPath}: ` +
    `${error instanceof Error ? error.message : String(error)}`,
  )
}

// Slow frames and unreachable servers are measurements, not failures.
process.exitCode = 0
