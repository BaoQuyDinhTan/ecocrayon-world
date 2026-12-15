import { expect, it } from 'vitest'
import { LEG_REACH } from '../../../src/engine/player/motion'
import { PLAYER_RIG as RIG } from '../../../src/engine/player/rig'

it('keeps the articulated limb chains connected from shoulders and hips to soles', () => {
  expect(RIG.hipY).toBe(LEG_REACH)

  const thighHalf = RIG.thigh.length / 2 + RIG.thigh.radius
  const thighTop = RIG.hipY + RIG.thigh.centerY + thighHalf
  const thighBottom = RIG.hipY + RIG.thigh.centerY - thighHalf
  expect(thighTop).toBeGreaterThan(RIG.hipY)
  expect(RIG.pelvis.y + RIG.pelvis.sy).toBeGreaterThan(RIG.hipY - 0.03)
  expect(RIG.pelvis.y + RIG.pelvis.sy).toBeGreaterThanOrEqual(thighTop)
  expect(RIG.hipX + RIG.thigh.radius).toBeLessThan(RIG.pelvis.sx + 0.01)

  const kneeY = RIG.hipY + RIG.kneeY
  expect(kneeY).toBeLessThan(thighTop)
  expect(kneeY).toBeGreaterThan(thighBottom)
  const shinTop = kneeY + RIG.shin.centerY + RIG.shin.length / 2 + RIG.shin.radius
  const shinBottom = kneeY + RIG.shin.centerY - RIG.shin.length / 2 - RIG.shin.radius
  expect(shinTop).toBeGreaterThan(kneeY)
  expect(shinTop).toBeGreaterThan(thighBottom)

  const shoeTop = kneeY + RIG.shoe.centerY + RIG.shoe.radius
  const shoeBottom = kneeY + RIG.shoe.centerY - RIG.shoe.radius
  const soleBottom = kneeY + RIG.sole.y - RIG.sole.height / 2
  expect(shoeTop).toBeGreaterThan(shinBottom)
  expect(shoeBottom).toBeLessThanOrEqual(0.01)
  expect(soleBottom).toBeGreaterThanOrEqual(0)
  expect(soleBottom).toBeLessThan(0.01)

  const sleeveTop = RIG.shoulderY + RIG.arm.sleeveCenterY + RIG.arm.sleeveLength / 2 + RIG.arm.sleeveRadius
  const sleeveBottom = RIG.shoulderY + RIG.arm.sleeveCenterY - RIG.arm.sleeveLength / 2 - RIG.arm.sleeveRadius
  expect(sleeveTop).toBeLessThanOrEqual(RIG.torso.y + RIG.torso.sy)
  const elbowY = RIG.shoulderY + RIG.elbowY
  expect(elbowY).toBeLessThan(sleeveBottom + 0.02)
  const forearmTop = elbowY + RIG.arm.forearmCenterY + RIG.arm.forearmLength / 2 + RIG.arm.forearmRadius
  const forearmBottom = elbowY + RIG.arm.forearmCenterY - RIG.arm.forearmLength / 2 - RIG.arm.forearmRadius
  expect(forearmTop).toBeGreaterThan(sleeveBottom)
  const handTop = elbowY + RIG.arm.handCenterY + RIG.arm.handRadius
  expect(handTop).toBeGreaterThan(forearmBottom)
  expect(RIG.shoulderX - RIG.arm.sleeveRadius).toBeLessThan(RIG.torso.sx)
})

it('keeps the hip mass layered under the shirt hem without coplanar faces', () => {
  expect(RIG.hem.y - RIG.hem.height / 2).toBeLessThan(RIG.hem.y)
  expect(RIG.hem.y - RIG.hem.height / 2).toBeLessThanOrEqual(RIG.pelvis.y + RIG.pelvis.sy)
  expect(RIG.hem.sx).toBeGreaterThan(RIG.pelvis.sx)
  expect(RIG.hem.sz).toBeGreaterThan(RIG.pelvis.sz)
  expect(RIG.belt.sx).toBeLessThan(RIG.hem.sx)
  expect(RIG.belt.sx).toBeGreaterThan(RIG.pelvis.sx - 0.005)
})

it('gives the head a hair shell and visible fringe under every hat', () => {
  const [sx, sy, sz] = RIG.hair.shellScale
  const [, y, z] = RIG.hair.shellPosition
  // Hair extends behind and to the sides of the face ellipsoid.
  expect(z - sz).toBeLessThan(-0.218)
  expect(sx).toBeGreaterThan(0.238)
  expect(y + sy).toBeGreaterThan(0.2)
  expect(y - sy).toBeLessThan(-0.15)
  // The shell leaves the face window (+Z) clear.
  expect(z + sz).toBeLessThan(0.16)
  expect(RIG.headY).toBe(1.21)
})
