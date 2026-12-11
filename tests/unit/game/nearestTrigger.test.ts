import { expect, it } from 'vitest'
import type { ZoneId } from '../../../src/game/types'
import { nearestTrigger, type TriggerPoint } from '../../../src/game/world'

// yaw 0 faces +Z, so a trigger at −Z sits behind the player.
const T_AT_SOUTH = { zone: 'school' as const, x: 0, z: -2 }
// The plan's label is illustrative: at yaw 0 = +Z this point is 45° in front
// of the player, so the inclusive cone boundary accepts it.
const T_AT_NORTH_45 = { zone: 'school' as const, x: Math.SQRT2, z: Math.SQRT2 }

function school(x: number, z: number): TriggerPoint {
  return { zone: 'school', x, z }
}

function triggerAtAngle(zone: ZoneId, angle: number, distance: number): TriggerPoint {
  return { zone, x: Math.sin(angle) * distance, z: Math.cos(angle) * distance }
}

// --- Verbatim from the plan (Task 10, Step 1) ---

it('uses the 90° facing cone', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [T_AT_SOUTH], 2.2, Math.PI / 4)).toBeNull() // behind
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [T_AT_NORTH_45], 2.2, Math.PI / 4)).toBe('school')
})
it('picks the closest of two in the cone', () => {
  const nearSchool = { zone: 'school' as const, x: 0, z: 1.2 }
  const farGarden = { zone: 'garden' as const, x: 0, z: 2.0 }
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [farGarden, nearSchool], 2.2, Math.PI / 4)).toBe('school')
})

// --- Focused trigger coverage ---

it('uses the 2.2 m and 45° defaults', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, 2.19)])).toBe('school')
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, 2.21)])).toBeNull()
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [triggerAtAngle('school', Math.PI / 4, 2)])).toBe('school')
})

it('accepts the exact range boundary and rejects just beyond it', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, 2.2)])).toBe('school')
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, 2.2 + 1e-6)])).toBeNull()
})

it('accepts the exact 45° boundary and rejects a wider angle', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [triggerAtAngle('school', Math.PI / 4, 2)])).toBe('school')
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [triggerAtAngle('school', Math.PI / 4 + 1e-6, 2)])).toBeNull()
})

it('wraps the facing angle across ±π', () => {
  const yaw = Math.PI - 0.1
  const trigger = triggerAtAngle('school', -Math.PI + 0.1, 1.5)
  expect(nearestTrigger({ x: 0, z: 0 }, yaw, [trigger])).toBe('school')
})

it('keeps the first trigger in input order on a tie', () => {
  const first: TriggerPoint = { zone: 'school', x: 0, z: 1 }
  const second: TriggerPoint = { zone: 'garden', x: 0, z: 1 }
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [first, second])).toBe('school')
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [second, first])).toBe('garden')
})

it('returns null for an empty or wholly out-of-cone trigger list', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [])).toBeNull()
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, -1), school(3, 0)])).toBeNull()
})

it('returns null for a non-finite pose or yaw', () => {
  expect(nearestTrigger({ x: Number.NaN, z: 0 }, 0, [school(0, 1)])).toBeNull()
  expect(nearestTrigger({ x: 0, z: Number.POSITIVE_INFINITY }, 0, [school(0, 1)])).toBeNull()
  expect(nearestTrigger({ x: 0, z: 0 }, Number.NaN, [school(0, 1)])).toBeNull()
})

it('accepts a trigger directly under the player', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [school(0, 0)])).toBe('school')
})

it('skips malformed triggers without throwing', () => {
  const malformed: TriggerPoint = { zone: 'school', x: Number.NaN, z: 1 }
  const unknownZone: TriggerPoint = { zone: 'moon' as ZoneId, x: 0, z: 1 }
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [malformed, unknownZone, school(0, 1)])).toBe('school')
})
