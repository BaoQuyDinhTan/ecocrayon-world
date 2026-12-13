// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { PerspectiveCamera, Vector3 } from 'three'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { World } from '../../../../src/engine/World'
import { getPlayerPose } from '../../../../src/engine/player/pose'
import { FACTORY_SPAWN } from '../../../../src/game/factory'
import { initialSave } from '../../../../src/game/initial'
import { useGame } from '../../../../src/game/store'
import type { SaveState } from '../../../../src/game/types'

const frames: ((state: unknown, dt: number) => void)[] = []
let root: Root
let camera: PerspectiveCamera
let canvas: HTMLCanvasElement

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: ReactNode }) => children,
  useFrame: (callback: typeof frames[number]) => frames.push(callback),
  useThree: (select: (state: { camera: PerspectiveCamera; gl: { domElement: HTMLCanvasElement } }) => unknown) =>
    select({ camera, gl: { domElement: canvas } }),
}))
vi.mock('../../../../src/engine/village/Village', () => ({ Village: () => null }))
vi.mock('../../../../src/engine/factory/FactoryRoom', () => ({ FactoryRoom: () => null }))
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

function save(sceneId: 'village' | 'factory', factory = { x: 0, y: 0, z: 4.4 }): SaveState {
  const base = initialSave()
  return {
    ...base,
    player: { name: 'Bin', preset: 0 },
    world: {
      ...base.world,
      sceneId,
      positions: { village: { x: 14, y: 0, z: 11 }, factory },
      unlockedZones: ['plaza', 'school', 'factory'],
    },
  }
}

async function mount() {
  root = createRoot(document.createElement('div'))
  await act(async () => root.render(
    <World frameloop="always" cameraInputRef={{ current: null }} onCameraStatus={() => {}} />,
  ))
}

function tick(count = 1) {
  for (let frame = 0; frame < count; frame++) {
    for (const callback of frames) callback(undefined, 0.05)
  }
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  frames.length = 0
  camera = new PerspectiveCamera()
  canvas = document.createElement('canvas')
})

afterEach(async () => {
  await act(async () => root?.unmount())
  useGame.getState().reset()
  vi.unstubAllGlobals()
})

it('boots mid-factory from the saved interior position facing into the room', async () => {
  useGame.setState({ state: save('factory', { x: 2.25, y: 0, z: -2.5 }) })
  await mount()
  tick()

  expect(getPlayerPose()).toMatchObject({ x: 2.25, z: -2.5, yaw: FACTORY_SPAWN.yaw })
  expect(camera.getWorldDirection(new Vector3()).z).toBeLessThan(0)
})

it('follows scene changes and restores each saved ground pose', async () => {
  useGame.setState({ state: save('village') })
  await mount()
  tick()
  expect(getPlayerPose()).toMatchObject({ x: 14, z: 11 })

  act(() => {
    frames.length = 0
    useGame.getState().enterZone('factory', { x: 14, z: 11 }, FACTORY_SPAWN)
  })
  tick()
  expect(useGame.getState().state.world.sceneId).toBe('factory')
  expect(getPlayerPose()).toMatchObject({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z, yaw: FACTORY_SPAWN.yaw })
  expect(camera.getWorldDirection(new Vector3()).z).toBeLessThan(0)

  act(() => {
    frames.length = 0
    useGame.getState().exitZone('factory', { x: 1.5, z: -2 })
  })
  tick()
  expect(useGame.getState().state.world.sceneId).toBe('village')
  expect(getPlayerPose()).toMatchObject({ x: 14, z: 11 })
})
