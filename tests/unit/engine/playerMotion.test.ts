import { expect, it } from 'vitest'
import {
  advanceStride,
  LEG_REACH,
  REST_WALK_POSE,
  walkPose,
} from '../../../src/engine/player/motion'

it('snaps the stride and limbs to rest under reduced motion', () => {
  const moved = advanceStride({ phase: 1.2, amplitude: 0.6 }, 3.2, 0.016, false)
  expect(moved.amplitude).toBeGreaterThan(0.6)
  expect(advanceStride(moved, 3.2, 0.016, true)).toEqual({ phase: moved.phase, amplitude: 0 })
  expect(walkPose({ phase: 1.1, amplitude: 0.68 }, true)).toEqual(REST_WALK_POSE)
  expect(walkPose({ phase: 1.1, amplitude: 0 }, false).bodyY).toBe(-0)
})

it('advances the cadence faster at higher speeds and eases amplitude up', () => {
  const slow = advanceStride({ phase: 0, amplitude: 0 }, 1, 0.1, false)
  const fast = advanceStride({ phase: 0, amplitude: 0 }, 3.2, 0.1, false)
  expect(fast.phase).toBeGreaterThan(slow.phase)
  expect(fast.amplitude).toBeGreaterThan(slow.amplitude)
  expect(fast.amplitude).toBeLessThanOrEqual(0.68)
  const eased = advanceStride({ phase: 0, amplitude: 0 }, 3.2, 0.016, false)
  expect(eased.amplitude).toBeGreaterThan(0)
  expect(eased.amplitude).toBeLessThan(fast.amplitude)
})

it('alternates legs and arms while kneeling the swing leg', () => {
  const forward = walkPose({ phase: Math.PI / 2, amplitude: 0.68 }, false)
  expect(forward.legLeftX).toBeLessThan(0)
  expect(forward.legRightX).toBeGreaterThan(0)
  expect(forward.armLeftX).toBeGreaterThan(0)
  expect(forward.armRightX).toBeLessThan(0)
  expect(forward.elbowRightX).toBeLessThan(-0.16)
  // Planted-foot compensation lowers the body when the legs spread.
  expect(forward.bodyY).toBeLessThan(0)
  expect(forward.bodyY).toBeGreaterThan(-LEG_REACH * 0.2)
  expect(forward.upperLean).toBeGreaterThan(0)

  const passing = walkPose({ phase: 0, amplitude: 0.68 }, false)
  expect(passing.bodyY).toBeCloseTo(0, 6)
  expect(passing.kneeLeftX).toBeGreaterThan(0.3)
  expect(passing.kneeRightX).toBe(0)
  const opposite = walkPose({ phase: Math.PI, amplitude: 0.68 }, false)
  expect(opposite.kneeRightX).toBeGreaterThan(0.3)
  expect(opposite.kneeLeftX).toBe(0)
  expect(opposite.legLeftX).toBeLessThan(0)
})
