// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { PerspectiveCamera, Vector3 } from 'three'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { World } from '../../../src/engine/World'
import { getPlayerPose } from '../../../src/engine/player/pose'
import { useGame } from '../../../src/game/store'
import { useSession } from '../../../src/game/session'

const frames: ((state: unknown, dt: number) => void)[] = []
let root: Root
let canvas: HTMLCanvasElement
let camera: PerspectiveCamera

// Drive the real control components and camera without a WebGL renderer.
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => children,
  useFrame: (callback: typeof frames[number]) => frames.push(callback),
  useThree: (select: (state: { camera: PerspectiveCamera; gl: { domElement: HTMLCanvasElement } }) => unknown) =>
    select({ camera, gl: { domElement: canvas } }),
}))
vi.mock('../../../src/engine/village/Village', () => ({ Village: () => null }))
vi.mock(import('react/jsx-dev-runtime'), async (importOriginal) => {
  const runtime = await importOriginal()
  return {
    ...runtime,
    // Scene nodes belong to the WebGL renderer; React DOM mounts the components only.
    jsxDEV: (type, props, key, isStatic, source, self) => typeof type === 'string'
      ? runtime.jsxDEV(runtime.Fragment, {}, key, false, source, self)
      : runtime.jsxDEV(type, props, key, isStatic, source, self),
  }
})

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  frames.length = 0
  camera = new PerspectiveCamera()
  canvas = document.createElement('canvas')
  canvas.setPointerCapture = () => {}
  canvas.hasPointerCapture = () => false
  root = createRoot(document.createElement('div'))
  await act(async () => root.render(<World frameloop="always" />))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

function tick(count = 1) {
  for (let frame = 0; frame < count; frame++) {
    for (const callback of frames) callback(undefined, 0.05)
  }
}

function pointer(type: string, x: number, y: number) {
  const event = new MouseEvent(type, { clientX: x, clientY: y, button: 0 })
  canvas.dispatchEvent(Object.assign(event, { pointerId: 1, pointerType: 'mouse' }))
}

it('keeps the chosen camera orientation while movement remains held after release', () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
  tick(4)
  pointer('pointerdown', 0, 0)
  pointer('pointermove', 123, 40)
  tick()
  pointer('pointerup', 123, 40)
  const chosen = camera.getWorldDirection(new Vector3())
  const start = getPlayerPose()
  tick(60)
  const current = camera.getWorldDirection(new Vector3())
  expect(current.x).toBeCloseTo(chosen.x)
  expect(current.y).toBeCloseTo(chosen.y)
  expect(current.z).toBeCloseTo(chosen.z)
  expect(getPlayerPose().x).toBeLessThan(start.x)
  expect(getPlayerPose().z).toBeGreaterThan(start.z)
})

it('publishes the eased facing while stepping to view-right at spawn', () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }))
  tick()
  const first = getPlayerPose()
  expect(first.x).toBeLessThan(0)
  expect(first.yaw).toBeLessThan(0)
  expect(first.yaw).toBeGreaterThan(-Math.PI / 2)
  tick()
  expect(getPlayerPose().yaw).toBeLessThan(first.yaw)
})

it('does not resume a held movement key after returning from the school panel', () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
  tick(5)
  expect(getPlayerPose().z).toBeGreaterThan(0)

  useSession.getState().openPanel('school')
  useSession.getState().closePanel()
  // Let the existing movement deceleration finish before testing the key repeat.
  tick(5)
  const beforeRepeat = getPlayerPose()
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', repeat: true }))
  tick(5)
  expect(getPlayerPose()).toEqual(beforeRepeat)

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
  tick(5)
  expect(getPlayerPose().z).toBeGreaterThan(beforeRepeat.z)
})

it('keeps the pose consumed by the map unchanged during idle camera orbit', () => {
  tick()
  const pose = getPlayerPose()
  const direction = camera.getWorldDirection(new Vector3())

  pointer('pointerdown', 0, 0)
  pointer('pointermove', 123, 40)
  tick(5)
  pointer('pointerup', 123, 40)
  expect(camera.getWorldDirection(new Vector3()).distanceTo(direction)).toBeGreaterThan(0.1)
  expect(getPlayerPose()).toEqual(pose)
})
