// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CollisionDebug } from '../../../src/engine/collision/CollisionDebug'
import { FACTORY_MODEL, VILLAGE_MODEL } from '../../../src/engine/collision/worldModels'
import { resetPlayerPose, setPlayerPose } from '../../../src/engine/player/pose'

const SCENE_NODES = new Set([
  'group',
  'mesh',
  'boxGeometry',
  'cylinderGeometry',
  'ringGeometry',
  'meshBasicMaterial',
])

const frames: (() => void)[] = []

// The overlay renders outside a Canvas in this test; frame registration is the
// only hook it needs, and scene primitives belong to the WebGL renderer.
vi.mock('@react-three/fiber', () => ({
  useFrame(callback: () => void) {
    frames.push(callback)
  },
}))
vi.mock(import('react/jsx-dev-runtime'), async (importOriginal) => {
  const runtime = await importOriginal()
  return {
    ...runtime,
    jsxDEV: (type, props, key, isStatic, source, self) => typeof type === 'string' && SCENE_NODES.has(type)
      ? runtime.jsxDEV(
        runtime.Fragment,
        { children: (props as { children?: ReactNode } | null)?.children },
        key,
        false,
        source,
        self,
      )
      : runtime.jsxDEV(type, props, key, isStatic, source, self),
  }
})

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  frames.length = 0
  resetPlayerPose()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  resetPlayerPose()
  vi.unstubAllGlobals()
})

it.each([
  ['village', VILLAGE_MODEL],
  ['factory', FACTORY_MODEL],
] as const)('renders every descriptor of the %s model without affecting the app', async (_, model) => {
  await act(async () => {
    root.render(<CollisionDebug model={model} />)
  })
  setPlayerPose({ x: 1, y: 0.16, z: 2, yaw: 0 })
  act(() => {
    for (const frame of frames) frame()
  })
  // Drop the optional height on the next frames; the marker falls back to ground.
  setPlayerPose({ x: 1, z: 2, yaw: 0 })
  act(() => {
    for (const frame of frames) frame()
  })
  expect(container.textContent).toBe('')
})
