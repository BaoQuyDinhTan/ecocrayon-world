// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FactoryRoom } from '../../../../src/engine/factory/FactoryRoom'
import { COPY } from '../../../../src/game/data/copy.vi'
import { useSession } from '../../../../src/game/session'
import { useGame } from '../../../../src/game/store'
import { completedSave } from '../../../fixtures/saves'

const SCENE_NODES = new Set([
  'group',
  'mesh',
  'boxGeometry',
  'planeGeometry',
  'coneGeometry',
  'cylinderGeometry',
  'sphereGeometry',
  'meshLambertMaterial',
])

// The room renders outside a Canvas in jsdom; the effects only need the hook
// registration, never a driven frame.
vi.mock('@react-three/fiber', () => ({
  useFrame() {},
}))

// Drei Html projects DOM labels outside the three visibility tree. The mock
// renders its children so the labels can be inspected; only scene primitives
// are dropped because they need the WebGL renderer.
vi.mock('@react-three/drei', () => ({
  Html: ({ children }: { children: ReactNode }) => <>{children}</>,
  Merged: ({ children }: { children: (...instances: React.FC[]) => ReactNode }) => (
    <>{children(() => null, () => null, () => null, () => null)}</>
  ),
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
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  vi.unstubAllGlobals()
})

function factorySave(steps: ReturnType<typeof completedSave>['progress']['factoryStepsDone']) {
  const durable = completedSave()
  return {
    ...durable,
    world: { ...durable.world, sceneId: 'factory' as const },
    inventory: { ...durable.inventory, carrots: 0 as const },
    progress: { ...durable.progress, factoryStepsDone: steps },
  }
}

it('renders no persistent station label DOM in the factory or village', async () => {
  act(() => useGame.setState({ state: factorySave([]) }))
  await act(async () => root.render(<FactoryRoom />))
  expect(container.querySelectorAll('.factory-station-label')).toHaveLength(0)

  act(() => useGame.setState({
    state: { ...factorySave([]), world: { ...factorySave([]).world, sceneId: 'village' } },
  }))
  expect(container.querySelectorAll('.factory-station-label')).toHaveLength(0)
})

it('does not expose station copy through world-space labels', async () => {
  act(() => useGame.setState({ state: factorySave(['receive']) }))
  await act(async () => root.render(<FactoryRoom />))
  expect(container.querySelector('[data-station-id="receive"]')).toBeNull()
  expect(container.querySelector('[data-station-id="wash"]')).toBeNull()
})
