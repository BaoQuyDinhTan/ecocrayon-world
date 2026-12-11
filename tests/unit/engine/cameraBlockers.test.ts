import { BoxGeometry, Mesh, Raycaster, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { cameraBlockerBoxes } from '../../../src/engine/camera/cameraBlockers'
import { stepCameraDistance } from '../../../src/engine/camera/distanceStep'

const PLAYER_X = 10.586

function eastwardHit(gardenUnlocked: boolean, y: number, z: number, rise = 0): number {
  const blockers = cameraBlockerBoxes(gardenUnlocked).map(({ position, size }) => {
    const mesh = new Mesh(new BoxGeometry(...size))
    mesh.visible = false
    mesh.position.set(...position)
    mesh.updateMatrixWorld(true)
    return mesh
  })
  const raycaster = new Raycaster()
  raycaster.set(new Vector3(PLAYER_X, y, z), new Vector3(1, rise, 0).normalize())
  return raycaster.intersectObjects(blockers, false)[0]?.distance ?? Infinity
}

it.each([false, true])('stops the 2 m, 45° arm at the arch (unlocked: %s)', (gardenUnlocked) => {
  const hit = eastwardHit(gardenUnlocked, 1.4, -3, 1)
  expect(hit).toBeCloseTo(1.646)
  expect(stepCameraDistance(2, 2, hit, 1 / 60, false).distance).toBeLessThanOrEqual(hit)
})

it.each([
  { part: 'gate', y: 1.4, z: -3, rise: 0, lockedHit: 1.264 },
  { part: 'gate trim', y: 1.1, z: -3, rise: 0, lockedHit: 1.244 },
  { part: 'signboard', y: 1.4, z: -2.75, rise: 0.5, lockedHit: 1.313 },
  { part: 'raised sign mark', y: 1.4, z: -3, rise: 0.5, lockedHit: 1.268 },
])('hits the locked $part and clears the same ray when unlocked', ({ y, z, rise, lockedHit }) => {
  expect(eastwardHit(false, y, z, rise)).toBeCloseTo(lockedHit, 3)
  expect(eastwardHit(true, y, z, rise)).toBe(Infinity)
})

it('leaves the gap between the locked sign and arch clear', () => {
  expect(eastwardHit(false, 2.45, -3)).toBe(Infinity)
})

it('hits the part of the gate post cap overhanging the pillar', () => {
  expect(eastwardHit(true, 2.48, -4.73)).toBeCloseTo(1.004)
})

it.each([
  { y: 0.2, hit: Infinity },
  { y: 0.8, hit: 1.264 },
  { y: 1.4, hit: Infinity },
])('matches the west rail’s vertical span at y=$y', ({ y, hit }) => {
  const distance = eastwardHit(true, y, -5.9)
  if (hit === Infinity) expect(distance).toBe(Infinity)
  else expect(distance).toBeCloseTo(hit)
})
