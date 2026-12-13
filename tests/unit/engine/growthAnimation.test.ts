import { expect, it } from 'vitest'
import {
  HARVEST_SECONDS,
  POP_SECONDS,
  harvestPose,
  popScale,
  shouldPlayHarvest,
  swayRotation,
} from '../../../src/engine/village/growthAnimation'

it('pops from 60% to full scale over 0.6 s and snaps under reduced motion', () => {
  expect(popScale(0, false)).toBeCloseTo(0.6)
  expect(popScale(POP_SECONDS / 2, false)).toBeGreaterThan(0.75)
  expect(popScale(POP_SECONDS, false)).toBe(1)
  expect(popScale(10, false)).toBe(1)
  expect(popScale(-1, false)).toBeCloseTo(0.6)
  expect(popScale(0, true)).toBe(1)
  expect(popScale(0.3, true)).toBe(1)
})

it('sways gently and holds still under reduced motion', () => {
  expect(swayRotation(0, true)).toEqual({ x: 0, z: 0 })
  expect(swayRotation(5, true)).toEqual({ x: 0, z: 0 })
  const first = swayRotation(0.4, false)
  expect(Math.abs(first.x)).toBeLessThanOrEqual(0.012)
  expect(Math.abs(first.z)).toBeLessThanOrEqual(0.025)
  expect(swayRotation(0.4, false)).toEqual(first)
  expect(swayRotation(1.1, false)).not.toEqual(first)
  expect(Math.abs(first.z)).toBeGreaterThan(0)
})

it('plays the harvest only for a ready bed emptied outside reduced motion', () => {
  expect(shouldPlayHarvest(true, false, 3, false)).toBe(true)
  expect(shouldPlayHarvest(true, false, 3, true)).toBe(false)
  expect(shouldPlayHarvest(true, false, 2, false)).toBe(false)
  expect(shouldPlayHarvest(false, false, 3, false)).toBe(false)
  expect(shouldPlayHarvest(true, true, 3, false)).toBe(false)
})

it('arcs up and to screen-right toward the HUD, then shrinks', () => {
  const start = harvestPose(0)
  const middle = harvestPose(0.5)
  const end = harvestPose(1)

  expect(Math.abs(start.position[0] ?? 0)).toBe(0)
  expect(start.position[1]).toBe(0.4)
  expect(start.position[2]).toBe(0)
  expect(start.scale).toBe(1)
  expect(middle.position[0]).toBeLessThan(0)
  expect(middle.position[1]).toBeGreaterThan(1.6)
  expect(middle.position[2]).toBeGreaterThan(0)
  expect(end.position[0]).toBeCloseTo(-0.9)
  expect(end.position[1]).toBeGreaterThan(1)
  expect(end.scale).toBeGreaterThan(0)
  expect(end.scale).toBeLessThan(middle.scale)
  expect(harvestPose(-1)).toEqual(start)
  expect(harvestPose(2)).toEqual(end)
})
