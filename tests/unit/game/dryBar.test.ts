import { expect, it } from 'vitest'
import {
  DRY_MAX_DT,
  DRY_SECONDS,
  isDryComplete,
  pressDry,
  startDry,
  tickDry,
  type DryTimer,
} from '../../../src/game/dryBar'

function running(): DryTimer {
  return pressDry(startDry())
}

function complete(): DryTimer {
  let timer = running()
  const ticks = Math.round(DRY_SECONDS / DRY_MAX_DT)
  for (let tick = 0; tick < ticks; tick += 1) timer = tickDry(timer, DRY_MAX_DT)
  return timer
}

it('starts idle at zero and is not complete', () => {
  const timer = startDry()

  expect(timer).toEqual({ phase: 'idle', elapsed: 0 })
  expect(isDryComplete(timer)).toBe(false)
})

it('starts the bar from idle without mutating the idle timer', () => {
  const idle = startDry()
  const started = pressDry(idle)

  expect(started).toEqual({ phase: 'running', elapsed: 0 })
  expect(idle).toEqual({ phase: 'idle', elapsed: 0 })
  expect(started).not.toBe(idle)
})

it('ignores a press while running without restarting the bar', () => {
  const active = tickDry(running(), 0.5)
  const elapsed = active.elapsed

  expect(pressDry(active)).toBe(active)
  expect(active.elapsed).toBe(elapsed)
})

it('ignores a press after completion', () => {
  const finished = complete()

  expect(isDryComplete(finished)).toBe(true)
  expect(pressDry(finished)).toBe(finished)
})

it('reaches complete at two seconds and not before', () => {
  let timer = running()
  const ticks = Math.round(DRY_SECONDS / DRY_MAX_DT)

  for (let tick = 0; tick < ticks - 1; tick += 1) {
    timer = tickDry(timer, DRY_MAX_DT)
    expect(timer.phase, `tick ${tick + 1}`).toBe('running')
  }

  timer = tickDry(timer, DRY_MAX_DT)
  expect(timer).toEqual({ phase: 'complete', elapsed: DRY_SECONDS })
  expect(isDryComplete(timer)).toBe(true)
})

it('accumulates frame-rate independently below the clamp', () => {
  let coarse = running()
  for (let tick = 0; tick < 2; tick += 1) coarse = tickDry(coarse, 0.02)

  let fine = running()
  for (let tick = 0; tick < 5; tick += 1) fine = tickDry(fine, 0.008)

  expect(coarse.phase).toBe('running')
  expect(fine.phase).toBe(coarse.phase)
  expect(fine.elapsed).toBeCloseTo(coarse.elapsed, 10)

  let fast = running()
  for (let tick = 0; tick < Math.round(DRY_SECONDS / 0.04); tick += 1) fast = tickDry(fast, 0.04)

  let slow = running()
  for (let tick = 0; tick < Math.round(DRY_SECONDS / 0.01); tick += 1) slow = tickDry(slow, 0.01)

  expect(fast.phase, '0.04 s ticks').toBe('complete')
  expect(slow.phase, '0.01 s ticks').toBe('complete')
  expect(fast.elapsed).toBe(DRY_SECONDS)
  expect(slow.elapsed).toBe(DRY_SECONDS)
})

it('clamps a background-tab spike to one maximum delta', () => {
  const timer = tickDry(running(), 5)

  expect(timer.phase).toBe('running')
  expect(timer.elapsed).toBe(DRY_MAX_DT)
})

it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0.5, 0])(
  'ignores the non-positive or non-finite delta %s',
  (delta) => {
    const timer = running()
    expect(tickDry(timer, delta)).toBe(timer)
  },
)

it('keeps idle and complete timers by reference when ticked', () => {
  const idle = startDry()
  expect(tickDry(idle, 0.05)).toBe(idle)
  expect(tickDry(idle, 5)).toBe(idle)

  const finished = complete()
  expect(tickDry(finished, 0.05)).toBe(finished)
  expect(tickDry(finished, 5)).toBe(finished)
})

it('reports completion only for the complete phase', () => {
  expect(isDryComplete(startDry())).toBe(false)
  expect(isDryComplete(running())).toBe(false)
  expect(isDryComplete(complete())).toBe(true)
})
