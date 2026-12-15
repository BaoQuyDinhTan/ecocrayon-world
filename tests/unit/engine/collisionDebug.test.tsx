// @vitest-environment jsdom
import { act, useLayoutEffect, useRef, type ReactNode, type Ref } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CollisionDebug } from '../../../src/engine/collision/CollisionDebug'
import { FACTORY_MODEL, VILLAGE_MODEL } from '../../../src/engine/collision/worldModels'
import { FACTORY_ROUTE_PATHS, VILLAGE_ROUTE_PATHS } from '../../../src/engine/worldRoutes'
import { resetPlayerPose, setPlayerPose } from '../../../src/engine/player/pose'

interface FakeGroup {
  position: {
    x: number
    y: number
    z: number
    set(x: number, y: number, z: number): void
  }
}

const frames: (() => void)[] = []
const groups: FakeGroup[] = []

function MockGroup({ children, ref }: { children?: ReactNode; ref?: Ref<FakeGroup> }) {
  const objectRef = useRef<FakeGroup | null>(null)
  if (objectRef.current === null) {
    const object: FakeGroup = {
      position: {
        x: 0,
        y: 0,
        z: 0,
        set(x, y, z) {
          this.x = x
          this.y = y
          this.z = z
        },
      },
    }
    objectRef.current = object
    groups.push(object)
  }
  const object = objectRef.current

  useLayoutEffect(() => {
    if (typeof ref === 'function') ref(object)
    else if (ref) (ref as { current: FakeGroup | null }).current = object
    return () => {
      if (typeof ref === 'function') ref(null)
      else if (ref) (ref as { current: FakeGroup | null }).current = null
    }
  }, [ref, object])

  return <>{children}</>
}

// The overlay renders outside a Canvas in this test; frame registration is the
// only hook it needs. Scene primitives become data-carrying DOM nodes so the
// descriptor counts, colours and positions stay inspectable; groups keep a fake
// object ref so the player marker frame branch is exercised.
vi.mock('@react-three/fiber', () => ({
  useFrame(callback: () => void) {
    frames.push(callback)
  },
}))
vi.mock('@react-three/drei', () => ({
  Html: ({ children }: { children?: ReactNode }) => <>{children}</>,
}))
vi.mock(import('react/jsx-dev-runtime'), async (importOriginal) => {
  const runtime = await importOriginal()
  const sceneNodes = new Set([
    'group',
    'mesh',
    'boxGeometry',
    'cylinderGeometry',
    'ringGeometry',
    'meshBasicMaterial',
  ])
  return {
    ...runtime,
    jsxDEV: (type, rawProps, key, isStatic, source, self) => {
      const props = (rawProps ?? {}) as Record<string, unknown>
      if (type === 'group') {
        return runtime.jsxDEV(MockGroup, props, key, isStatic, source, self)
      }
      if (typeof type === 'string' && sceneNodes.has(type)) {
        const attrs: Record<string, unknown> = { 'data-node': type }
        for (const name of ['position', 'args', 'color'] as const) {
          const value = props[name]
          if (Array.isArray(value)) attrs[`data-${name}`] = value.join(',')
          else if (typeof value === 'string') attrs[`data-${name}`] = value
        }
        if (props.wireframe === true) attrs['data-wireframe'] = 'true'
        return runtime.jsxDEV('div', { ...attrs, children: props.children }, key, isStatic, source, self)
      }
      return runtime.jsxDEV(type, rawProps as never, key, isStatic, source, self)
    },
  }
})

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.history.replaceState({}, '', '/?collisionDebug=1')
  frames.length = 0
  groups.length = 0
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

function descriptorNodes(node: string): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(`[data-node="${node}"]`))
}

function materialCount(colour: string): number {
  return descriptorNodes('meshBasicMaterial').filter((node) => node.dataset.color === colour).length
}

it('renders nothing without the explicit query opt-in', async () => {
  window.history.replaceState({}, '', '/')
  await act(async () => {
    root.render(<CollisionDebug model={VILLAGE_MODEL} />)
  })
  expect(descriptorNodes('mesh')).toHaveLength(0)
  expect(container.querySelector('.collision-debug-legend')).toBeNull()
})

it.each([
  ['village', VILLAGE_MODEL],
  ['factory', FACTORY_MODEL],
] as const)('renders and counts every descriptor of the %s model', async (_, model) => {
  await act(async () => {
    root.render(<CollisionDebug model={model} />)
  })

  const routes = model.scene === 'factory' ? FACTORY_ROUTE_PATHS : VILLAGE_ROUTE_PATHS
  const routePoints = routes.reduce((total, route) => total + route.points.length, 0)
  expect(descriptorNodes('mesh')).toHaveLength(
    model.solids.length + model.surfaces.length + model.cameraVolumes.length
      + model.interactionClearances.length + routePoints + 1,
  )
  expect(materialCount('#d64545')).toBe(model.solids.length)
  expect(materialCount('#3f9e58')).toBe(model.surfaces.length)
  expect(materialCount('#3f6fd6'))
    .toBe(model.cameraVolumes.filter(({ mode }) => mode === 'blocker').length)
  expect(materialCount('#28a8b8'))
    .toBe(model.cameraVolumes.filter(({ mode }) => mode === 'keep-inside').length)
  expect(materialCount('#e0b72f')).toBe(model.interactionClearances.length)
  expect(materialCount('#2fd4e8')).toBe(routePoints)
  expect(materialCount('#ffffff')).toBe(1)

  const positionedMeshes = descriptorNodes('mesh').filter((mesh) => mesh.dataset.position !== undefined)
  expect(positionedMeshes).toHaveLength(descriptorNodes('mesh').length - 1) // player marker follows the group

  const legend = container.querySelector('.collision-debug-legend')
  expect(legend?.textContent).toContain(`solids ${model.solids.length}`)
  expect(legend?.textContent).toContain(`walkable ${model.surfaces.length}`)
  expect(legend?.textContent).toContain(`camera ${model.cameraVolumes.length}`)
  expect(legend?.textContent).toContain(`clearance ${model.interactionClearances.length}`)
  expect(legend?.textContent).toContain(`routes ${routePoints}`)

  setPlayerPose({ x: 1, y: 0.16, z: 2, yaw: 0 })
  act(() => {
    for (const frame of frames) frame()
  })
  const marker = groups.at(-1)?.position
  expect(marker?.x).toBe(1)
  expect(marker?.y).toBeCloseTo(0.21, 6)
  expect(marker?.z).toBe(2)

  setPlayerPose({ x: 1, z: 2, yaw: 0 })
  act(() => {
    for (const frame of frames) frame()
  })
  expect(marker?.y).toBeCloseTo(0.05, 6)
})
