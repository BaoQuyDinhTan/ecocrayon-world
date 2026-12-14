import { afterEach, expect, it } from 'vitest'
import {
  consumePlayerTeleport,
  getPlayerPose,
  resetPlayerPose,
  setPlayerPose,
  SPAWN_PLAYER_POSE,
  teleportPlayer,
} from '../../../src/engine/player/pose'

afterEach(() => {
  resetPlayerPose()
})

it('publishes and reads the latest pose snapshot', () => {
  setPlayerPose({ x: 2, z: -3, yaw: Math.PI / 2 })
  expect(getPlayerPose()).toEqual({ x: 2, z: -3, yaw: Math.PI / 2 })
})

it('carries the derived feet height without changing other callers', () => {
  setPlayerPose({ x: 1, y: 0.16, z: 2, yaw: 0 })
  expect(getPlayerPose().y).toBeCloseTo(0.16, 6)

  setPlayerPose({ x: 1, z: 2, yaw: 0 })
  expect(getPlayerPose().y).toBeUndefined()
})

it('delivers a pending teleport once and clears it', () => {
  teleportPlayer(3, 4)
  expect(consumePlayerTeleport()).toEqual({ x: 3, z: 4 })
  expect(consumePlayerTeleport()).toBeNull()
  // The command channel never rewrites the read-only snapshot itself.
  expect(getPlayerPose()).toEqual(SPAWN_PLAYER_POSE)
})

it('clears a pending teleport when the world resets the pose', () => {
  setPlayerPose({ x: 8, z: 9, yaw: 1 })
  teleportPlayer(1, 2)
  resetPlayerPose()
  expect(getPlayerPose()).toEqual(SPAWN_PLAYER_POSE)
  expect(consumePlayerTeleport()).toBeNull()
})
