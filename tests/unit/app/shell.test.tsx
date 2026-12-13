// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../../../src/app/App'
import { ErrorBoundary } from '../../../src/app/ErrorBoundary'
import { consumeInteract, requestInteract, setPlayerPose, type PlayerPose } from '../../../src/engine/player/pose'
import { ZoneTrigger } from '../../../src/engine/village/ZoneTrigger'
import { COPY } from '../../../src/game/data/copy.vi'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { ZoneId } from '../../../src/game/types'

let container: HTMLDivElement
let root: Root | undefined
let triggerFrame: (() => void) | undefined

// Keep the normal Canvas DOM. Drive only the real trigger outside WebGL.
vi.mock('@react-three/fiber', async (importOriginal) => ({
  ...await importOriginal<typeof import('@react-three/fiber')>(),
  useFrame: (callback: () => void) => { triggerFrame = callback },
}))

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  // jsdom has no layout: let Canvas mount its DOM without starting a renderer.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect() {}
  })
  useGame.getState().reset()
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  triggerFrame = undefined
  container.remove()
  useSession.getState().closePanel()
  useSession.getState().setNearbyZone(null)
  consumeInteract()
  useGame.getState().reset()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function renderApp(withZoneTrigger = false) {
  root = createRoot(container)
  await act(async () => root?.render(<><App />{withZoneTrigger && <ZoneTrigger />}</>))
}

function find<ElementType extends HTMLElement>(selector: string): ElementType {
  const element = container.querySelector<ElementType>(selector)
  if (!element) throw new Error(`Expected to find ${selector}`)
  return element
}

it('returns from avatar setup on Escape and restores focus to Start', async () => {
  await renderApp()
  await act(async () => find<HTMLButtonElement>('button').click())
  const name = find<HTMLInputElement>('input[type="text"]')
  expect(document.activeElement).toBe(name)

  await act(async () => {
    name.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  })

  expect(container.querySelector('input')).toBeNull()
  const start = find<HTMLButtonElement>('button')
  expect(start.textContent).toBe('Bắt đầu')
  expect(document.activeElement).toBe(start)
  expect(localStorage.getItem('ecocrayon-save')).toBeNull()
})

it('persists the chosen profile before displaying the HUD and resumes it after rehydration', async () => {
  await renderApp()
  const start = find<HTMLButtonElement>('button')
  expect(start.textContent).toBe('Bắt đầu')
  expect(document.activeElement).toBe(start)
  await act(async () => start.click())

  const name = find<HTMLInputElement>('input[type="text"]')
  expect(document.activeElement).toBe(name)
  expect(name.labels?.[0]?.textContent).toBe('Tên trong trò chơi')
  expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(3)

  await act(async () => find<HTMLButtonElement>('button[type="submit"]').click())
  expect(find('[role="alert"]').textContent).toBe('Nhập tên của em nhé!')
  expect(name.getAttribute('aria-invalid')).toBe('true')
  expect(localStorage.getItem('ecocrayon-save')).toBeNull()

  await act(async () => {
    const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    inputSetter?.call(name, '  Bin  ')
    name.dispatchEvent(new Event('input', { bubbles: true }))
    find<HTMLInputElement>('input[type="radio"][value="2"]').click()
  })
  await act(async () => find<HTMLButtonElement>('button[type="submit"]').click())
  expect(useGame.getState().state.player).toEqual({ name: 'Bin', preset: 2 })
  const raw = localStorage.getItem('ecocrayon-save')
  expect(JSON.parse(raw ?? '{}')).toMatchObject({ version: 1, state: { player: { name: 'Bin', preset: 2 } } })
  expect(document.activeElement?.textContent).toBe('Quảng trường')
  expect(find('.hud-objective[aria-live="polite"]').textContent).toContain('Khám phá làng Ecocrayon')
  expect(find('[role="img"]').getAttribute('aria-label')).toBe('Nhân vật: Mặt trời')
  expect(container.textContent).toContain('Bin')
  expect(container.querySelector('canvas')).not.toBeNull()
  expect(container.querySelector('[role="dialog"]')).toBeNull()

  await act(async () => root?.unmount())
  root = undefined
  // Clear the in-memory profile, then load only the original browser bytes.
  useGame.getState().reset()
  localStorage.setItem('ecocrayon-save', raw ?? '')
  await useGame.persist.rehydrate()
  await renderApp()
  const resume = find<HTMLButtonElement>('button')
  expect(resume.textContent).toBe('Tiếp tục')
  await act(async () => resume.click())
  expect(container.textContent).toContain('Bin')
  expect(find('[role="img"]').getAttribute('aria-label')).toBe('Nhân vật: Mặt trời')
  expect(localStorage.getItem('ecocrayon-save')).toBe(raw)
})

it('offers a focused recovery action without exposing errors or changing the save', async () => {
  const saved = { ...initialSave(), player: { name: 'Bin', preset: 1 as const } }
  useGame.getState().setSave(() => saved)
  const raw = localStorage.getItem('ecocrayon-save')
  const onCaughtError = vi.fn()
  function Broken(): never {
    throw new Error('Private error details')
  }

  root = createRoot(container, { onCaughtError })
  await act(async () => root?.render(<ErrorBoundary><Broken /></ErrorBoundary>))
  expect(find('[role="alert"]').textContent).toContain('Trò chơi gặp trục trặc')
  expect(container.textContent).not.toContain('Private error details')
  expect(document.activeElement?.textContent).toBe('Thử lại')
  expect(localStorage.getItem('ecocrayon-save')).toBe(raw)
})

async function enterWorld(withZoneTrigger = false) {
  useGame.getState().setSave((save) => ({ ...save, player: { name: 'Bin', preset: 0 } }))
  await renderApp(withZoneTrigger)
  await act(async () => find<HTMLButtonElement>('button').click())
  return find<HTMLElement>('#world-heading')
}

function markerTransform() {
  return container.querySelector('#world-minimap-player')?.getAttribute('transform') ?? null
}

function advanceMapClock(ms: number) {
  act(() => { vi.advanceTimersByTime(ms) })
}

function clickButton(selector: string, label: string) {
  const button = Array.from(container.querySelectorAll<HTMLButtonElement>(selector))
    .find((element) => element.textContent === label)
  if (!button) throw new Error(`Expected a button labeled ${label}`)
  act(() => button.click())
}

it('keeps the four illustrated tools directly named and exposes the map toggle state', async () => {
  await enterWorld()
  const tools = Array.from(container.querySelectorAll('.hud-actions button'))
  expect(tools.map((tool) => tool.textContent)).toEqual(['Bản đồ', 'Túi đồ', 'Cài đặt', 'Tạm dừng'])
  expect(tools.every((tool) => tool.querySelector('svg[aria-hidden="true"]'))).toBe(true)
  expect(tools[0]?.getAttribute('aria-pressed')).toBe('true')
  expect(find('#world-minimap figcaption').textContent).toBe('Bản đồ nhỏ')
})

it('renders the world footprint centers and a non-color mark for locked zones', async () => {
  await enterWorld()
  const markers = Array.from(container.querySelectorAll('#world-minimap [data-zone]'))
  expect(markers.map((marker) => {
    const dot = marker.querySelector('circle')
    return [marker.getAttribute('data-zone'), dot?.getAttribute('cx'), dot?.getAttribute('cy')]
  })).toEqual([
    ['plaza', '48', '38'], ['school', '48', '21'], ['garden', '64.5', '35'],
    ['factory', '62', '53'], ['studio', '34', '53'], ['gallery', '31.5', '35'],
  ])
  expect(markers.filter((marker) => marker.querySelector('path')).map((marker) => marker.getAttribute('data-zone')))
    .toEqual(['garden', 'factory', 'studio', 'gallery'])
})

it('samples the latest published avatar position and displayed heading every 100 ms without writing the save', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  await enterWorld()
  const saved = localStorage.getItem('ecocrayon-save')
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')

  setPlayerPose({ x: 2, z: 4, yaw: 0 })
  advanceMapClock(99)
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')
  setPlayerPose({ x: 10, z: -10, yaw: Math.PI / 2 })
  advanceMapClock(1)
  expect(markerTransform()).toBe('translate(58 28) rotate(-90)')

  setPlayerPose({ x: 10, z: -10, yaw: -Math.PI / 2 })
  advanceMapClock(100)
  expect(markerTransform()).toBe('translate(58 28) rotate(90)')
  setPlayerPose({ x: 10, z: -10, yaw: -Math.PI / 2 })
  advanceMapClock(200)
  expect(markerTransform()).toBe('translate(58 28) rotate(90)')
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it('stops sampling while hidden and seeds from the newest pose immediately on reopening', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  await enterWorld()
  const toggle = find<HTMLButtonElement>('.hud-actions [aria-pressed]')
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(vi.getTimerCount()).toBe(1)
  act(() => toggle.click())
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(markerTransform()).toBeNull()
  expect(vi.getTimerCount()).toBe(0)

  setPlayerPose({ x: -5, z: 9, yaw: Math.PI })
  act(() => toggle.click())
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(markerTransform()).toBe('translate(43 47) rotate(-180)')
  expect(vi.getTimerCount()).toBe(1)
})

it.each([true, false])('restarts the away-from-spawn pose with map visibility %s', async (visible) => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  await enterWorld()
  setPlayerPose({ x: -5, z: 9, yaw: Math.PI })
  advanceMapClock(100)
  expect(markerTransform()).toBe('translate(43 47) rotate(-180)')
  const toggle = find<HTMLButtonElement>('.hud-actions [aria-pressed]')
  if (!visible) act(() => toggle.click())
  const epoch = useSession.getState().worldEpoch

  clickButton('.hud-actions button', COPY['settings.title'])
  clickButton('[role="tab"]', COPY['settings.tabGame'])
  clickButton('[role="dialog"] button', COPY['settings.reset'])
  clickButton('[role="dialog"] button', COPY['settings.confirm'])
  expect(useSession.getState().worldEpoch).toBe(epoch + 1)
  expect(toggle.getAttribute('aria-pressed')).toBe(String(visible))
  if (!visible) act(() => toggle.click())
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')

  // No WebGL frame has run since restart. A subsequent sample must still be at spawn.
  advanceMapClock(100)
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')
})

function press(target: Element, key: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options })
  act(() => target.dispatchEvent(event))
  return event.defaultPrevented
}

function tickTrigger() {
  if (!triggerFrame) throw new Error('Expected ZoneTrigger to register a frame')
  act(triggerFrame)
}

function returnDialog(title: string, message: string) {
  const dialog = find('[role="dialog"][aria-modal="true"]')
  const heading = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
  expect(dialog.contains(heading)).toBe(true)
  expect(heading?.textContent).toBe(title)
  expect(dialog.textContent).toContain(message)
  const button = find<HTMLButtonElement>('[role="dialog"] button')
  expect(button.textContent).toBe('Quay lại làng')
  expect(document.activeElement).toBe(button)
  expect(useSession.getState().frameloop).toBe('never')
  return button
}

it.each(['button', 'Escape'])('returns from the actual school trigger via %s and needs fresh input', async (closeWith) => {
  const world = await enterWorld(true)
  const saved = localStorage.getItem('ecocrayon-save')
  const state = useGame.getState().state
  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  tickTrigger()
  // A player who has clicked the canvas may no longer have the world heading focused.
  world.blur()
  expect(press(find('canvas'), 'Enter')).toBe(true)
  tickTrigger()
  const back = returnDialog('Lớp học', 'Lớp học đang được chuẩn bị.')

  expect(press(back, 'Enter', { repeat: true })).toBe(true)
  expect(useSession.getState().panel).toBe('school')
  expect(document.activeElement).toBe(back)
  // jsdom does not synthesize the native click from an unprevented keydown.
  expect(press(back, 'Enter')).toBe(false)
  expect(press(back, ' ')).toBe(false)
  requestInteract()
  if (closeWith === 'button') act(() => back.click())
  else expect(press(back, 'Escape')).toBe(true)

  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(world)
  expect(useSession.getState().frameloop).toBe('always')
  tickTrigger()
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useSession.getState().nearbyZone).toBe('school')
  expect(press(world, 'Enter', { repeat: true })).toBe(false)
  tickTrigger()
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()
  returnDialog('Lớp học', 'Lớp học đang được chuẩn bị.')
  expect(useGame.getState().state).toBe(state)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it.each(['achievements', 'certificate', 'credits'] as const)('can dismiss the fallback for %s', async (panel) => {
  const world = await enterWorld()
  const saved = localStorage.getItem('ecocrayon-save')
  act(() => useSession.getState().openPanel(panel))
  const back = returnDialog('Chưa sẵn sàng', 'Nội dung đang được chuẩn bị.')
  expect(press(back, 'Enter', { repeat: true })).toBe(true)
  expect(useSession.getState().panel).toBe(panel)
  expect(press(back, 'Enter')).toBe(false)
  expect(press(back, 'Escape')).toBe(true)
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(world)
  expect(useSession.getState().frameloop).toBe('always')
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

const unfinishedDoors: { zone: ZoneId; pose: PlayerPose }[] = [
  { zone: 'factory', pose: { x: 14, z: 11.5, yaw: 0 } },
  { zone: 'studio', pose: { x: -14, z: 11.5, yaw: 0 } },
  { zone: 'gallery', pose: { x: -12.5, z: -1.1, yaw: -Math.PI / 2 } },
]

it.each(unfinishedDoors)('shows a return dialog from the unlocked $zone door without changing the save', async ({ zone, pose }) => {
  useGame.getState().setSave((save) => {
    save.world.unlockedZones.push(zone)
    return save
  })
  const world = await enterWorld(true)
  const saved = localStorage.getItem('ecocrayon-save')
  const state = useGame.getState().state
  setPlayerPose(pose)
  tickTrigger()
  expect(useSession.getState().nearbyZone).toBe(zone)
  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()
  const back = returnDialog('Chưa sẵn sàng', 'Nội dung đang được chuẩn bị.')
  expect(useGame.getState().state.world.sceneId).toBe('village')
  act(() => back.click())
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useSession.getState().frameloop).toBe('always')
  expect(document.activeElement).toBe(world)
  expect(useGame.getState().state).toBe(state)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it('updates the same polite proximity status from empty to nearby and clears it when a panel opens', async () => {
  await enterWorld()
  const status = find('.hud-interact[role="status"][aria-live="polite"]')
  expect(status.textContent).toBe('')

  act(() => useSession.getState().setNearbyZone('school'))
  expect(find('.hud-interact[role="status"]')).toBe(status)
  expect(status.textContent).toContain('Vào lớp học')

  act(() => useSession.getState().openPanel('school'))
  expect(find('.hud-interact[role="status"]')).toBe(status)
  expect(status.textContent).toBe('')
})

it('shows a distinct E keycap and short action for the unlocked school door', async () => {
  await enterWorld()
  act(() => useSession.getState().setNearbyZone('school'))
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')
  expect(find('.hud-interact').textContent).toBe('E Vào lớp học')
})

it.each([
  { unlocked: false, message: 'Hoàn thành bài học để mở vườn nhé!' },
  { unlocked: true, message: 'Đi qua cổng để vào vườn' },
])('shows the garden prompt without a keycap (unlocked: $unlocked)', async ({ unlocked, message }) => {
  await enterWorld()
  act(() => {
    if (unlocked) useGame.getState().setSave((save) => {
      save.world.unlockedZones.push('garden')
      return save
    })
    useSession.getState().setNearbyZone('garden')
  })
  expect(find('.hud-interact').textContent).toContain(message)
  expect(container.querySelector('.hud-interact kbd')).toBeNull()
})

it('keeps the movement, run, camera and interaction reminder after dismissing the tutorial', async () => {
  const world = await enterWorld()
  const reminder = container.querySelector('.hud-controls')

  for (let step = 0; step < 4; step++) expect(press(world, 'Enter')).toBe(true)

  expect(container.querySelector('.hud-guide')).toBeNull()
  expect(container.querySelector('.hud-controls')).toBe(reminder)
  const controls = find('.hud-controls').textContent
  for (const hint of ['WASD', 'mũi tên', 'Shift', 'Chạy', 'Kéo chuột', 'E', 'Tương tác']) {
    expect(controls).toContain(hint)
  }
})

it('lets Enter advance the tutorial at the unlocked garden without queuing an interaction', async () => {
  const world = await enterWorld()
  act(() => {
    useGame.getState().setSave((save) => {
      save.world.unlockedZones.push('garden')
      return save
    })
    useSession.getState().setNearbyZone('garden')
  })

  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(false)
  expect(find('.hud-guide').textContent).toContain('WASD')
})

it('routes Enter at the active zone prompt to the interact edge before the tutorial', async () => {
  const world = await enterWorld()
  act(() => useSession.getState().setNearbyZone('school'))

  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(true)
  expect(consumeInteract()).toBe(false)
  expect(find('.hud-guide').textContent).toContain('Chào mừng')

  // With no zone claim, the same key still advances the tutorial.
  act(() => useSession.getState().setNearbyZone(null))
  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(false)
  expect(find('.hud-guide').textContent).toContain('WASD')
})

it('leaves focused tutorial controls native even when the zone could claim Enter', async () => {
  await enterWorld()
  act(() => useSession.getState().setNearbyZone('garden'))
  const next = find<HTMLButtonElement>('.hud-guide button')
  next.focus()

  expect(press(next, 'Enter')).toBe(false)
  expect(consumeInteract()).toBe(false)
  // jsdom does not synthesize the native button activation for a synthetic key.
  act(() => next.click())
  expect(find('.hud-guide').textContent).toContain('WASD')
})

it('ignores modified and repeated Enter edges and leaves Escape in charge of Pause', async () => {
  const world = await enterWorld()
  act(() => useSession.getState().setNearbyZone('school'))
  for (const options of [{ shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { repeat: true }]) {
    expect(press(world, 'Enter', options)).toBe(false)
    expect(consumeInteract()).toBe(false)
  }
  expect(press(world, 'Escape')).toBe(true)
  expect(useSession.getState().panel).toBe('pause')
  expect(press(find('[role="dialog"] button'), 'Enter')).toBe(false)
  expect(consumeInteract()).toBe(false)
  expect(find('.hud-guide').textContent).toContain('Chào mừng')
  expect(press(find('[role="dialog"] button'), 'Escape')).toBe(true)
  expect(useSession.getState().panel).toBeNull()
  expect(document.activeElement).toBe(world)
})

it('routes Enter at a locked prompt after the tutorial is gone, but ignores a frozen world', async () => {
  const world = await enterWorld()
  act(() => {
    useGame.getState().setSave((save) => ({ ...save, quest: { chapter: 'school' } }))
    useSession.getState().setNearbyZone('garden')
  })
  expect(container.querySelector('.hud-guide')).toBeNull()
  expect(find('.hud-interact').textContent).toContain('mở vườn')
  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(true)

  act(() => useSession.getState().setFrameloop('never'))
  expect(press(world, 'Enter')).toBe(false)
  expect(consumeInteract()).toBe(false)
})
