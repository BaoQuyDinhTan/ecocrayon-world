import { BoxGeometry, Mesh, Raycaster, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { sceneCameraBlockerBoxes, sceneCameraKeepInside } from '../../../src/engine/camera/cameraBlockers'
import { clampCamera } from '../../../src/engine/camera/clampCamera'
import { CAMERA_CLEARANCE, CAMERA_RADIUS, clampPointToVolume, pointInVolume } from '../../../src/engine/camera/cameraVolume'

const blockers = sceneCameraBlockerBoxes('factory', true).map(({ position, size }) => {
  const mesh = new Mesh(new BoxGeometry(...size))
  mesh.position.set(...position)
  mesh.updateMatrixWorld(true)
  return mesh
})
const room = sceneCameraKeepInside('factory')!
const raycaster = new Raycaster()
const origin = new Vector3()
const direction = new Vector3()

function solve(x: number, z: number, y: number, yaw: number, pitchDeg: number, desired = 6) {
  const pitch = (pitchDeg * Math.PI) / 180
  const cos = Math.cos(pitch)
  direction.set(-Math.sin(yaw) * cos, Math.sin(pitch), -Math.cos(yaw) * cos).normalize()
  origin.set(x, y + 1.4, z)
  const right = new Vector3(direction.z, 0, -direction.x)
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0)
  right.normalize()
  let hit = Infinity
  for (const offset of [0, 0.22, -0.22]) {
    const target = origin.clone().addScaledVector(direction, desired).addScaledVector(right, offset)
    const ray = target.clone().sub(origin)
    if (ray.lengthSq() < 1e-8) continue
    ray.normalize()
    raycaster.set(origin, ray)
    const nearest = raycaster.intersectObjects(blockers, false)[0]
    if (nearest && nearest.distance < hit) hit = nearest.distance
  }
  const effective = hit === Infinity ? Infinity : Math.max(0, hit - CAMERA_RADIUS - CAMERA_CLEARANCE)
  const distance = clampCamera(desired, effective).distance
  const point = clampPointToVolume({
    x: origin.x + direction.x * distance,
    y: origin.y + direction.y * distance,
    z: origin.z + direction.z * distance,
  }, room, CAMERA_RADIUS)
  return { hit, point, distance }
}

it('keeps the camera inside the factory room for a 360-degree grid', () => {
  for (const x of [-6, -3, 0, 3, 6]) {
    for (const z of [-4, 0, 4]) {
      for (let step = 0; step < 24; step += 1) {
        const yaw = (step / 24) * Math.PI * 2
        for (const pitch of [-10, 0, 22, 40, 55]) {
          const { point } = solve(x, z, 0, yaw, pitch)
          expect(pointInVolume(point, room, CAMERA_RADIUS - 1e-6), `pose ${x},${z},${yaw},${pitch}`).toBe(true)
          expect(point.y).toBeLessThan(4.0)
          expect(point.y).toBeGreaterThanOrEqual(0.4 - 1e-6)
        }
      }
    }
  }
})

it('high pitch hits the ceiling instead of escaping the room', () => {
  const { hit, point } = solve(0, 0, 0, 0, 55)
  expect(hit).toBeLessThan(Infinity)
  expect(point.y).toBeLessThan(4.0)
})
