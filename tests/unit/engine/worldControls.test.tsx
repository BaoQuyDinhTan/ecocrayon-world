// @vitest-environment jsdom
import { act, StrictMode, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { PerspectiveCamera, Vector3 } from 'three'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { World, type CameraInput, type CameraStatus } from '../../../src/engine/World'
import { consumeInteract, getPlayerPose } from '../../../src/engine/player/pose'
import { useGame } from '../../../src/game/store'
import { useSession } from '../../../src/game/session'

const frames: ((state: unknown, dt: number) => void)[] = []
let root: Root
let canvas: HTMLCanvasElement
let camera: PerspectiveCamera
const input = { current: null as CameraInput | null }
let status: CameraStatus
let locked: Element | null
const exit = vi.fn()
const request = vi.fn<() => Promise<void> | void>()

function world() {
  return <World frameloop="always" cameraInputRef={input} onCameraStatus={next => { status = next }} />
}

function change(element: Element | null) {
  locked = element
  document.dispatchEvent(new Event('pointerlockchange'))
}

function move() {
  document.dispatchEvent(Object.assign(new MouseEvent('mousemove'), { movementX: 100, movementY: 20 }))
}

function settings(mode: 'drag' | 'free-look', sensitivity = 1) {
  const state = useGame.getState().state
  useGame.setState({ state: { ...state, settings: { ...state.settings, camera: { mode, sensitivity } } } })
}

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
  locked = null
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => locked })
  document.exitPointerLock = exit.mockReset()
  canvas.requestPointerLock = request.mockReset() as HTMLCanvasElement['requestPointerLock']
  await act(async () => root.render(world()))
})

afterEach(async () => {
  await act(async () => root.unmount())
  Reflect.deleteProperty(document, 'pointerLockElement')
  Reflect.deleteProperty(document, 'exitPointerLock')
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

function yaw() {
  tick()
  const direction = camera.getWorldDirection(new Vector3())
  return Math.atan2(direction.x, direction.z)
}

it('scales drag and locked movement on one orbit, only after explicit ownership', async () => {
  settings('drag', 2)
  pointer('pointerdown', 0, 0)
  pointer('pointermove', 100, 20)
  expect(yaw()).toBeCloseTo(-0.7)
  input.current!.request()
  settings('free-look', 0.5)
  pointer('pointermove', 200, 40)
  move()
  expect(request).not.toHaveBeenCalled()
  request.mockResolvedValueOnce(undefined)
  input.current!.request()
  expect(request).toHaveBeenCalledTimes(1)
  await Promise.resolve()
  expect(status).toBe('pending')
  move()
  expect(yaw()).toBeCloseTo(-0.7)
  change(canvas)
  expect(status).toBe('locked')
  move()
  expect(yaw()).toBeCloseTo(-0.875)
  expect(camera.getWorldDirection(new Vector3()).y).toBeCloseTo(-Math.sin(0.37))
  settings('drag')
  expect(exit).toHaveBeenCalledOnce()
  move()
  change(null)
  expect(yaw()).toBeCloseTo(-0.875)
})

it.each(['blur', 'panel', 'freeze', 'mode', 'reset', 'native', 'escape'])(
  'discards held keys, queued interaction and deltas on %s without recapture', reason => {
    settings('free-look')
    input.current!.request()
    change(canvas)
    for (const code of ['KeyW', 'KeyE']) window.dispatchEvent(new KeyboardEvent('keydown', { code }))
    const session = useSession.getState()
    switch (reason) {
      case 'blur': window.dispatchEvent(new Event('blur')); break
      case 'panel': session.openPanel('bag'); break
      case 'freeze': session.setFrameloop('never'); break
      case 'mode': settings('drag'); break
      case 'reset': session.resetWorld(); break
      case 'native': change(null); break
      case 'escape': expect(input.current!.release()).toBe(true); break
    }
    move()
    expect(exit).toHaveBeenCalledTimes(reason === 'native' ? 0 : 1)
    change(null)
    if (reason === 'panel' || reason === 'freeze') {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
      pointer('pointerdown', 0, 0)
      pointer('pointermove', 100, 0)
      input.current!.request()
      session.closePanel()
    }
    expect(input.current!.release()).toBe(false)
    expect(consumeInteract()).toBe(false)
    expect(yaw()).toBeCloseTo(0)
    expect(getPlayerPose().z).toBe(0)
    expect(request).toHaveBeenCalledOnce()
    expect(status).toBe('idle')
  },
)

it('cancels pending legacy capture, releases late success and allows explicit retry', () => {
  settings('free-look')
  input.current!.request()
  expect(input.current!.release()).toBe(true)
  change(canvas)
  move()
  expect(yaw()).toBeCloseTo(0)
  expect(exit).toHaveBeenCalledOnce()
  change(null)
  input.current!.request()
  change(canvas)
  expect(status).toBe('locked')
})

it('retries when cancellation sees native ownership before the queued change event', () => {
  settings('free-look')
  input.current!.request()
  locked = canvas
  useSession.getState().openPanel('pause')
  expect(exit).toHaveBeenCalledOnce()
  change(null)
  useSession.getState().closePanel()
  input.current!.request()
  expect(request).toHaveBeenCalledTimes(2)
  change(canvas)
  expect(status).toBe('locked')
})

it('releases delayed promise success after unmount without notifying the replacement', async () => {
  settings('free-look')
  let resolve!: () => void
  request.mockReturnValueOnce(new Promise<void>(done => { resolve = done }))
  input.current!.request()
  await act(async () => root.render(null))
  locked = canvas
  resolve()
  await Promise.resolve()
  expect(exit).toHaveBeenCalledOnce()
  expect(status).toBe('idle')
})

it('survives StrictMode remount and drops only the old canvas late lock', async () => {
  settings('free-look')
  const old = canvas
  // Promise-backed attempts have independent failure channels across canvases.
  let resolveOld!: () => void
  request.mockReturnValueOnce(new Promise<void>(resolve => { resolveOld = resolve }))
  request.mockResolvedValueOnce(undefined)
  input.current!.request()
  canvas = document.createElement('canvas')
  canvas.requestPointerLock = old.requestPointerLock
  await act(async () => root.render(<StrictMode>{world()}</StrictMode>))
  input.current!.request()
  change(canvas)
  expect(status).toBe('locked')
  expect(exit).not.toHaveBeenCalled()
  change(null)
  change(old)
  resolveOld()
  await Promise.resolve()
  expect(exit).toHaveBeenCalledOnce()
  expect(status).toBe('idle')
  change(null)
  input.current!.request()
  change(canvas)
  await act(async () => root.render(null))
  expect(input.current).toBeNull()
  expect(exit).toHaveBeenCalledTimes(2)
})

it.each(['error', 'success'])('requires a fresh gesture after the previous canvas legacy %s', async outcome => {
  settings('free-look')
  const old = canvas
  input.current!.request()
  expect(status).toBe('pending')
  canvas = document.createElement('canvas')
  canvas.requestPointerLock = old.requestPointerLock
  await act(async () => root.render(<StrictMode>{world()}</StrictMode>))
  input.current!.request()
  expect(request).toHaveBeenCalledOnce()
  expect(status).toBe('failed')
  if (outcome === 'error') {
    document.dispatchEvent(new Event('pointerlockerror'))
    expect(exit).not.toHaveBeenCalled()
  } else {
    change(old)
    expect(exit).toHaveBeenCalledOnce()
    change(null)
  }
  expect(request).toHaveBeenCalledOnce()
  expect(status).toBe('failed')
  expect(input.current!.release()).toBe(false)
  input.current!.request()
  expect(request).toHaveBeenCalledTimes(2)
  expect(status).toBe('pending')
  change(canvas)
  expect(status).toBe('locked')
  expect(input.current!.release()).toBe(true)
  expect(exit).toHaveBeenCalledTimes(outcome === 'error' ? 1 : 2)
  change(null)
})

it('keeps drag after unavailable, thrown or rejected capture and handles legacy errors', async () => {
  settings('free-look')
  Reflect.deleteProperty(canvas, 'requestPointerLock')
  input.current!.request()
  expect(status).toBe('unsupported')
  canvas.requestPointerLock = request as HTMLCanvasElement['requestPointerLock']
  request.mockImplementationOnce(() => { throw new Error('denied') })
  input.current!.request()
  expect(status).toBe('failed')
  request.mockRejectedValueOnce(new Error('denied'))
  input.current!.request()
  await Promise.resolve()
  expect(status).toBe('failed')
  pointer('pointerdown', 0, 0)
  pointer('pointermove', 100, 0)
  expect(yaw()).toBeCloseTo(-0.35)
  input.current!.request()
  document.dispatchEvent(new Event('pointerlockerror'))
  expect(status).toBe('failed')
  input.current!.request()
  expect(status).toBe('pending')
  change(canvas)
  document.dispatchEvent(new Event('pointerlockerror'))
  expect(status).toBe('locked')
})

it.each(['before rejection', 'after retry'])('ignores unscoped error %s for Promise requests', async order => {
  settings('free-look')
  let reject!: () => void
  request.mockReturnValueOnce(new Promise<void>((_, fail) => { reject = fail }))
  input.current!.request()
  if (order === 'before rejection') {
    document.dispatchEvent(new Event('pointerlockerror'))
    expect(status).toBe('pending')
  }
  reject()
  await Promise.resolve()
  expect(status).toBe('failed')
  request.mockResolvedValueOnce(undefined)
  input.current!.request()
  if (order === 'after retry') document.dispatchEvent(new Event('pointerlockerror'))
  change(canvas)
  await Promise.resolve()
  expect(status).toBe('locked')
  expect(input.current!.release()).toBe(true)
  expect(exit).toHaveBeenCalledOnce()
  change(null)
})

it.each(['blur', 'panel', 'mode'])('clears input on %s even while native exit is pending', reason => {
  settings('free-look')
  input.current!.request()
  change(canvas)
  expect(input.current!.release()).toBe(true)
  for (const code of ['KeyW', 'KeyE']) window.dispatchEvent(new KeyboardEvent('keydown', { code }))
  if (reason === 'blur') window.dispatchEvent(new Event('blur'))
  if (reason === 'panel') useSession.getState().openPanel('bag')
  if (reason === 'mode') settings('drag')
  change(null)
  expect(consumeInteract()).toBe(false)
  if (reason === 'panel') useSession.getState().closePanel()
  tick()
  expect(getPlayerPose().z).toBe(0)
  expect(exit).toHaveBeenCalledOnce()
})

it('discards fallback drag, keys and interaction when a canceled request acquires late', () => {
  settings('free-look')
  input.current!.request()
  input.current!.release()
  // Drag fallback is active when the preference is explicitly drag or capture
  // was denied; switching to drag mode while the old request is in flight still
  // must release a late acquisition without disturbing the drag orientation.
  settings('drag')
  pointer('pointerdown', 10, 0)
  pointer('pointermove', 110, 0)
  expect(yaw()).toBeCloseTo(-0.35)
  for (const code of ['KeyW', 'KeyE']) window.dispatchEvent(new KeyboardEvent('keydown', { code }))
  change(canvas)
  expect(exit).toHaveBeenCalledOnce()
  change(null)
  pointer('pointermove', 410, 0)
  expect(yaw()).toBeCloseTo(-0.35)
  expect(getPlayerPose().z).toBe(0)
  expect(consumeInteract()).toBe(false)
})

it('keeps zoom, E and movement on a focused HUD opener without taking Enter or Space', () => {
  const opener = document.createElement('button')
  document.body.append(opener)
  try {
    useSession.getState().openPanel('bag')
    useSession.getState().closePanel()
    opener.focus()
    expect(document.activeElement).toBe(opener)
    const press = (code: string) => opener.dispatchEvent(new KeyboardEvent('keydown', {
      code, bubbles: true, cancelable: true,
    }))
    expect(press('Enter')).toBe(true)
    expect(press('Space')).toBe(true)
    expect(consumeInteract()).toBe(false)
    tick()
    const before = camera.position.z
    press('Equal')
    tick(10)
    expect(camera.position.z).toBeGreaterThan(before)
    press('KeyE')
    expect(consumeInteract()).toBe(true)
    press('KeyW')
    tick()
    expect(getPlayerPose().z).toBeGreaterThan(0)
  } finally {
    opener.remove()
  }
})

it('keeps the chosen camera orientation while movement remains held after release', () => {
  settings('drag')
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
  settings('drag')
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

it('defaults a save with no camera preference to free-look and captures from a scene click', async () => {
  expect(useGame.getState().state.settings.camera).toBeUndefined()
  pointer('pointerdown', 10, 0)
  expect(request).toHaveBeenCalledTimes(1)
  expect(status).toBe('pending')
  // The same press does not also start a drag before ownership resolves.
  pointer('pointermove', 110, 0)
  expect(yaw()).toBeCloseTo(0)
  change(canvas)
  expect(status).toBe('locked')
  move()
  expect(yaw()).toBeCloseTo(-0.35)
})

it('releases on opening the map and records a browser-native unlock separately', () => {
  settings('free-look')
  useSession.setState({ mapVisible: false })
  input.current!.request()
  change(canvas)
  expect(status).toBe('locked')
  useSession.getState().toggleMap()
  expect(exit).toHaveBeenCalledOnce()
  change(null)
  expect(status).toBe('idle')
  // The browser-unlocked guard is consumed once so a later Escape still pauses.
  input.current!.request()
  change(canvas)
  change(null)
  expect(input.current!.consumeNativeUnlock?.()).toBe(true)
  expect(input.current!.consumeNativeUnlock?.()).toBe(false)
})

it('releases when the page becomes hidden', () => {
  settings('free-look')
  input.current!.request()
  change(canvas)
  const original = Object.getOwnPropertyDescriptor(document, 'visibilityState')
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
  try {
    document.dispatchEvent(new Event('visibilitychange'))
    expect(exit).toHaveBeenCalledOnce()
    expect(status).toBe('idle')
  } finally {
    if (original) Object.defineProperty(document, 'visibilityState', original)
    else Reflect.deleteProperty(document, 'visibilityState')
  }
})
