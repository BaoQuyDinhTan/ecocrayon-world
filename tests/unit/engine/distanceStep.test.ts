import { expect, it } from 'vitest'
import { stepCameraDistance } from '../../../src/engine/camera/distanceStep'

const FRAME = 1 / 60
const START = 3.5

function runFrames(start: number, desired: number, hit: number, frames: number): number {
  let distance = start
  for (let i = 0; i < frames; i += 1) {
    distance = stepCameraDistance(distance, desired, hit, FRAME, false).distance
  }
  return distance
}

it('damps an unobstructed zoom-in with a ~0.1 s time constant', () => {
  const next = stepCameraDistance(START, 2.5, Infinity, FRAME, false)
  expect(next.distance).toBeGreaterThan(2.5)
  expect(next.distance).toBeLessThan(3.5)

  const after100ms = runFrames(START, 2.5, Infinity, 6)
  expect(after100ms).toBeLessThan(3.0)
  expect(after100ms).toBeGreaterThan(2.5)
  expect(after100ms).toBeCloseTo(2.8679, 3)
})

it('damps an unobstructed zoom-out with a ~0.4 s time constant', () => {
  const after100ms = runFrames(2.5, 3.5, Infinity, 6)
  const after400ms = runFrames(2.5, 3.5, Infinity, 24)
  expect(after400ms).toBeGreaterThan(3.0)
  expect(after400ms).toBeLessThan(3.5)
  expect(after400ms).toBeCloseTo(3.1321, 3)
  expect(after400ms).toBeGreaterThan(after100ms)
})

it('zooms in faster than out over the same 0.1 s', () => {
  const inwardMove = START - runFrames(START, 2.5, Infinity, 6)
  const outwardMove = runFrames(2.5, 3.5, Infinity, 6) - 2.5
  expect(inwardMove).toBeGreaterThan(0)
  expect(outwardMove).toBeGreaterThan(0)
  expect(inwardMove).toBeGreaterThan(outwardMove * 2)
})

it('snaps to the ladder target under reduced motion', () => {
  const next = stepCameraDistance(START, 2.5, Infinity, FRAME, true)
  expect(next.distance).toBe(2.5)
  expect(next.ladder.distance).toBe(2.5)
})

it('caps at the actual wall hit and keeps the following step damped', () => {
  const first = stepCameraDistance(START, 3.5, 2.0, FRAME, false)
  expect(first.ladder.distance).toBeCloseTo(1.7, 5)
  expect(first.distance).toBe(2.0)

  const second = stepCameraDistance(first.distance, 3.5, 2.0, FRAME, false)
  expect(second.distance).toBeLessThan(2.0)
  expect(second.distance).toBeGreaterThan(1.7)
})

it('never exceeds a closing wall across a sequence of frames', () => {
  let distance = START
  for (const hit of [5, 4, 3, 2.5, 2, 1.5, 1, 0.6, 0.4, 0.2, 0.1]) {
    const next = stepCameraDistance(distance, 3.5, hit, FRAME, false)
    expect(next.distance).toBeLessThanOrEqual(hit)
    distance = next.distance
  }
})

it('damps across a pure ladder rung change without snapping', () => {
  const settled = runFrames(START, 3.5, 1.49, 120)
  expect(settled).toBeCloseTo(1.39, 5)

  const next = stepCameraDistance(settled, 3.5, 1.5, FRAME, false)
  expect(next.ladder.distance).toBeCloseTo(1.2, 5)
  expect(next.distance).toBeGreaterThan(1.2)
  expect(next.distance).toBeLessThan(settled)
})

it.each([Number.NaN, Number.NEGATIVE_INFINITY])(
  'falls back to the safe pivot for a non-finite hit (%s)',
  (hit) => {
    const next = stepCameraDistance(START, 3.5, hit, FRAME, false)
    expect(next.ladder.distance).toBe(0)
    expect(next.distance).toBe(0)
    expect(next.ladder.mode).toBe('first')
    expect(next.ladder.hidePlayer).toBe(true)
  },
)

it('takes hide and mode from the ladder before the arm arrives', () => {
  const next = stepCameraDistance(START, 3.5, 0.7, FRAME, false)
  expect(next.ladder.distance).toBe(0.4)
  expect(next.ladder.hidePlayer).toBe(true)
  expect(next.ladder.mode).toBe('close')
  expect(next.distance).toBeGreaterThan(0.4)
})
