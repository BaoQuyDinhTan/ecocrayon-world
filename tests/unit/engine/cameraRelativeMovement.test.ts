import { expect, it } from 'vitest'
import type { PlayerState } from '../../../src/game/types'
import { INITIAL_ORBIT, dragOrbit } from '../../../src/engine/camera/orbit'
import { easeFacing } from '../../../src/engine/player/facing'
import { projectMovement, readInput } from '../../../src/engine/player/input'
import { stepPlayer } from '../../../src/engine/player/stepPlayer'

const SPAWN: PlayerState = {
  position: { x: 0, y: 0, z: 0 },
  velocity: { x: 0, z: 0 },
  yaw: 0,
}
const BOUNDS = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }
const EMPTY_MODEL = { solids: [], surfaces: [], bounds: BOUNDS }

it.each([
  { yaw: 0, forward: [0, 1], right: [-1, 0] },
  { yaw: Math.PI / 2, forward: [1, 0], right: [0, 1] },
  { yaw: Math.PI, forward: [0, -1], right: [1, 0] },
  { yaw: 3 * Math.PI / 2, forward: [-1, 0], right: [0, -1] },
])('projects W and D through view yaw $yaw', ({ yaw, forward, right }) => {
  for (const [key, expected] of [['KeyW', forward], ['KeyD', right]] as const) {
    const input = projectMovement(readInput(new Set([key])), yaw)
    expect(input.moveX).toBeCloseTo(expected[0]!)
    expect(input.moveZ).toBeCloseTo(expected[1]!)
  }
})

it('cancels opposing movement keys at an arbitrary heading', () => {
  const input = readInput(new Set(['ArrowUp', 'KeyS', 'KeyA', 'ArrowRight']))
  const projected = projectMovement(input, 0.73)
  expect(Math.hypot(projected.moveX, projected.moveZ)).toBe(0)
})

it('preserves the diagonal input magnitude and lets physics normalize it to run speed', () => {
  const input = projectMovement(readInput(new Set(['KeyW', 'KeyD', 'ShiftLeft'])), 0.73)
  expect(input.run).toBe(true)
  expect(Math.hypot(input.moveX, input.moveZ)).toBeCloseTo(Math.SQRT2)

  let player = SPAWN
  for (let frame = 0; frame < 10; frame++) player = stepPlayer(player, input, 0.05, EMPTY_MODEL)
  expect(Math.hypot(player.velocity.x, player.velocity.z)).toBeCloseTo(6)
})

it('eases across the yaw seam by the short arc', () => {
  const start = Math.PI - 0.1
  const target = -Math.PI + 0.1
  expect(easeFacing(start, target, 0.045, false)).toBeGreaterThan(start)
  expect(easeFacing(-start, -target, 0.045, false)).toBeLessThan(-start)
})

it('turns the same amount at equal elapsed time and uses the 90 ms time constant', () => {
  const turnOver90ms = (frames: number) => {
    let yaw = 0
    for (let frame = 0; frame < frames; frame++) yaw = easeFacing(yaw, 1, 0.09 / frames, false)
    return yaw
  }
  expect(turnOver90ms(2)).toBeCloseTo(0.63212056)
  expect(turnOver90ms(6)).toBeCloseTo(turnOver90ms(2), 10)
})

it('holds the velocity heading at rest and finishes any outstanding turn', () => {
  const idle = readInput(new Set())
  const stopped = stepPlayer({ ...SPAWN, yaw: 1 }, idle, 0.05, EMPTY_MODEL)
  expect(stopped.yaw).toBe(1)
  const turning = easeFacing(0.75, stopped.yaw, 0.05, false)
  expect(turning).toBeGreaterThan(0.75)
  expect(turning).toBeLessThan(1)
  expect(easeFacing(stopped.yaw, stopped.yaw, 0.05, false)).toBe(1)
})

it('snaps facing with reduced motion', () => {
  expect(easeFacing(0, 1, 0.001, true)).toBe(1)
})

it('looks right and down on right/down drag and keeps both pitch limits', () => {
  const orbit = { ...INITIAL_ORBIT }
  dragOrbit(orbit, 100, 100)
  expect(orbit.yaw).toBeCloseTo(-0.35)
  expect(orbit.pitch).toBeCloseTo(0.52)
  dragOrbit(orbit, 0, 1000)
  expect(orbit.pitch).toBeCloseTo(55 * Math.PI / 180)
  dragOrbit(orbit, 0, -2000)
  expect(orbit.pitch).toBeCloseTo(-10 * Math.PI / 180)
})

it('steers held input through physics during a drag and preserves the chosen orbit after release', () => {
  const orbit = { ...INITIAL_ORBIT }
  const keys = readInput(new Set(['KeyW']))
  let player = SPAWN
  const tick = () => { player = stepPlayer(player, projectMovement(keys, orbit.yaw), 0.05, EMPTY_MODEL) }

  for (let frame = 0; frame < 4; frame++) tick()
  expect(player.velocity.z).toBeCloseTo(3.2)

  // Turn the view a quarter to the right while the same key remains held.
  dragOrbit(orbit, Math.PI / (2 * 0.0035), 40)
  tick()
  expect(player.velocity.x).toBeLessThan(0)
  expect(player.velocity.z).toBeGreaterThan(0)

  // Release the drag, keep moving beyond the old auto-alignment delay.
  const chosen = { ...orbit }
  for (let frame = 0; frame < 60; frame++) tick()
  expect(player.velocity.x).toBeCloseTo(-3.2)
  expect(player.velocity.z).toBeCloseTo(0)
  expect(orbit).toEqual(chosen)
})
