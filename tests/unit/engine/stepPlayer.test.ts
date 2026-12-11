import { expect, it } from 'vitest'
import { MAX_DT, stepPlayer } from '../../../src/engine/player/stepPlayer'
import type { Collider, PlayerState } from '../../../src/game/types'

// Same world bounds Task 8 exports as WORLD_BOUNDS (±30); collision does not export it.
const WORLD = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }
const S0: PlayerState = { position: { x: 0, y: 0, z: 0 }, velocity: { x: 0, z: 0 }, yaw: 0 }

it('is frame-rate independent below the clamp', () => {
  const a = stepPlayer(S0, { moveX: 0, moveZ: 1, run: false }, 0.04, [], WORLD)
  let b = stepPlayer(S0, { moveX: 0, moveZ: 1, run: false }, 0.02, [], WORLD)
  b = stepPlayer(b, { moveX: 0, moveZ: 1, run: false }, 0.02, [], WORLD)
  expect(b.position.z).toBeCloseTo(a.position.z, 5)
})
it('clamps a 2 second delta spike to one MAX_DT step', () => {
  const spike = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, 2.0, [], WORLD)
  const normal = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, MAX_DT, [], WORLD)
  expect(spike.position).toEqual(normal.position)
  expect(spike.position.z).toBeLessThanOrEqual(6 * MAX_DT + 1e-6)
})
it('normalises diagonal input', () => {
  const p = stepPlayer(S0, { moveX: 1, moveZ: 1, run: false }, 0.05, [], WORLD)
  const v = Math.hypot(p.velocity.x, p.velocity.z)
  expect(v).toBeLessThanOrEqual(3.2 + 1e-6)
})
it('accelerates at 20 u/s² and caps at the walk and run speeds', () => {
  const p = stepPlayer(S0, { moveX: 0, moveZ: 1, run: false }, MAX_DT, [], WORLD)
  expect(p.velocity.z).toBeCloseTo(20 * MAX_DT, 5)
  let walk = S0
  for (let i = 0; i < 40; i += 1) {
    walk = stepPlayer(walk, { moveX: 0, moveZ: 1, run: false }, MAX_DT, [], WORLD)
  }
  expect(Math.hypot(walk.velocity.x, walk.velocity.z)).toBeCloseTo(3.2, 5)
  let run = S0
  for (let i = 0; i < 40; i += 1) {
    run = stepPlayer(run, { moveX: 0, moveZ: 1, run: true }, MAX_DT, [], WORLD)
  }
  expect(Math.hypot(run.velocity.x, run.velocity.z)).toBeCloseTo(6, 5)
})
it('decelerates at 25 u/s² when stopping', () => {
  const moving: PlayerState = { ...S0, velocity: { x: 3.2, z: 0 } }
  const p = stepPlayer(moving, { moveX: 0, moveZ: 0, run: false }, MAX_DT, [], WORLD)
  expect(p.velocity.x).toBeCloseTo(3.2 - 25 * MAX_DT, 5) // 1.95
})
it('zeros velocity under 0.05', () => {
  const slow: PlayerState = { ...S0, velocity: { x: 0, z: 0.04 } }
  const p = stepPlayer(slow, { moveX: 0, moveZ: 0, run: false }, 0.001, [], WORLD)
  expect(p.velocity.x).toBe(0)
  expect(p.velocity.z).toBe(0)
})
it('updates yaw from velocity when speed exceeds 0.1 and keeps it otherwise', () => {
  const p = stepPlayer(S0, { moveX: 1, moveZ: 0, run: false }, MAX_DT, [], WORLD)
  expect(p.velocity.x).toBeCloseTo(1, 5)
  expect(p.yaw).toBeCloseTo(Math.atan2(1, 0), 5) // π/2 facing +X
  const stopped = stepPlayer(p, { moveX: 0, moveZ: 0, run: false }, MAX_DT, [], WORLD)
  expect(Math.hypot(stopped.velocity.x, stopped.velocity.z)).toBe(0)
  expect(stopped.yaw).toBeCloseTo(Math.atan2(1, 0), 5) // heading kept while idle
})
it('passes colliders through to resolveMove and stops at a wall', () => {
  const box: Collider = { kind: 'box', x: 0, z: 2, hw: 1, hd: 1 }
  let p = S0
  for (let i = 0; i < 200; i += 1) {
    p = stepPlayer(p, { moveX: 0, moveZ: 1, run: false }, MAX_DT, [box], WORLD)
  }
  expect(p.position.z).toBeCloseTo(0.6, 3) // hd 1 + player radius 0.4
  expect(p.position.x).toBe(0)
})
it('clamps position to the bounds', () => {
  let p = S0
  for (let i = 0; i < 300; i += 1) {
    p = stepPlayer(p, { moveX: 0, moveZ: 1, run: true }, MAX_DT, [], WORLD)
  }
  expect(p.position.z).toBe(30)
})
it('treats a negative or non-finite dt as no time', () => {
  const nan = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, Number.NaN, [], WORLD)
  const negative = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, -1, [], WORLD)
  expect(nan.position).toEqual(S0.position)
  expect(negative.position).toEqual(S0.position)
  expect(nan.velocity).toEqual(S0.velocity)
  expect(negative.velocity).toEqual(S0.velocity)
})
it('stays finite when input components are not finite', () => {
  const p = stepPlayer(S0, { moveX: Number.NaN, moveZ: Number.NaN, run: false }, MAX_DT, [], WORLD)
  expect(Number.isFinite(p.velocity.x) && Number.isFinite(p.velocity.z)).toBe(true)
})
