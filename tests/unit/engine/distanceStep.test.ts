import { expect, it } from 'vitest'
import { stepCameraDistance } from '../../../src/engine/camera/distanceStep'

const START = { smoothedDesired: 3.5, distance: 3.5 }
const FRAME = 1 / 60

it('damps a zoom-in instead of snapping to the new desired distance', () => {
  const next = stepCameraDistance(START, 2.5, Infinity, FRAME, false)
  expect(next.smoothedDesired).toBeGreaterThan(2.5)
  expect(next.smoothedDesired).toBeLessThan(3.5)
  expect(next.distance).toBeGreaterThan(2.5)
  expect(next.distance).toBeLessThan(3.5)
})

it('eases outward more slowly than inward for the same delta and time', () => {
  const inward = stepCameraDistance(START, 2.5, Infinity, 0.05, false)
  const outward = stepCameraDistance(
    { smoothedDesired: 2.5, distance: 2.5 },
    3.5,
    Infinity,
    0.05,
    false,
  )
  const inwardMove = START.distance - inward.distance
  const outwardMove = outward.distance - 2.5
  expect(inwardMove).toBeGreaterThan(0)
  expect(outwardMove).toBeGreaterThan(0)
  expect(outwardMove).toBeLessThan(inwardMove)
})

it('snaps to the target under reduced motion', () => {
  const next = stepCameraDistance(START, 2.5, Infinity, FRAME, true)
  expect(next.smoothedDesired).toBe(2.5)
  expect(next.distance).toBe(2.5)
  expect(next.ladder.distance).toBe(2.5)
})

it('caps the rendered distance at an actual wall hit', () => {
  const next = stepCameraDistance(START, 3.5, 2.0, FRAME, false)
  expect(next.ladder.distance).toBeCloseTo(1.7, 5)
  expect(next.distance).toBeLessThanOrEqual(2.0)
  expect(next.distance).toBeGreaterThan(next.ladder.distance)
})

it('hides and switches mode from the ladder before the arm arrives', () => {
  const next = stepCameraDistance(START, 3.5, 0.7, FRAME, false)
  expect(next.ladder.hidePlayer).toBe(true)
  expect(next.ladder.mode).toBe('close')
  expect(next.ladder.distance).toBe(0.4)
  expect(next.distance).toBeGreaterThan(0.4)
})

it('never exceeds a closing wall across a sequence of frames', () => {
  let state = START
  for (const hit of [5, 4, 3, 2.5, 2, 1.5, 1, 0.6, 0.4, 0.2, 0.1]) {
    const next = stepCameraDistance(state, 3.5, hit, FRAME, false)
    expect(next.distance).toBeLessThanOrEqual(hit)
    state = next
  }
})
