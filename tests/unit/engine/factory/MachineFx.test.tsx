// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MachineFx } from '../../../../src/engine/factory/MachineFx'
import { useGame } from '../../../../src/game/store'

const SCENE_NODES = new Set([
  'group',
  'mesh',
  'boxGeometry',
  'coneGeometry',
  'cylinderGeometry',
  'sphereGeometry',
  'meshStandardMaterial',
])

vi.mock('@react-three/fiber', () => ({ useFrame() {} }))

// Turn three scene primitives into inspectable DOM nodes. This lets the test
// prove that the dry station actually returns a rack body instead of null.
vi.mock(import('react/jsx-dev-runtime'), async (importOriginal) => {
  const runtime = await importOriginal()
  return {
    ...runtime,
    jsxDEV: (type, props, key, isStatic, source, self) => {
      if (typeof type === 'string' && SCENE_NODES.has(type)) {
        const { children, ...rest } = (props ?? {}) as { children?: ReactNode }
        return runtime.jsxDEV('div', { ...rest, 'data-node': type, children }, key, isStatic, source, self)
      }
      return runtime.jsxDEV(type, props, key, isStatic, source, self)
    },
  }
})

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useGame.getState().reset()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('renders a tray-and-peg drying rack for the dry station', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  await act(async () => root.render(<MachineFx step="dry" done={false} />))
  expect(errors).not.toHaveBeenCalled()

  expect(container.querySelectorAll('[data-node="boxGeometry"]').length).toBeGreaterThanOrEqual(4)
  expect(container.querySelectorAll('[data-node="cylinderGeometry"]').length).toBeGreaterThanOrEqual(1)
  expect(container.querySelectorAll('[data-node="sphereGeometry"]').length).toBeGreaterThanOrEqual(4)
  expect(container.textContent).not.toContain('undefined')
})
