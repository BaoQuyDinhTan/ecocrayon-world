// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../../../src/app/App'
import { ErrorBoundary } from '../../../src/app/ErrorBoundary'
import { consumeInteract } from '../../../src/engine/player/pose'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'

let container: HTMLDivElement
let root: Root | undefined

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
  container.remove()
  useSession.getState().closePanel()
  useSession.getState().setNearbyZone(null)
  consumeInteract()
  useGame.getState().reset()
  vi.unstubAllGlobals()
})

async function renderApp() {
  root = createRoot(container)
  await act(async () => root?.render(<App />))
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
  expect(find('[aria-live="polite"]').textContent).toContain('Khám phá làng Ecocrayon')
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

async function enterWorld() {
  useGame.getState().setSave((save) => ({ ...save, player: { name: 'Bin', preset: 0 } }))
  await renderApp()
  await act(async () => find<HTMLButtonElement>('button').click())
  return find<HTMLElement>('#world-heading')
}

function press(target: Element, key: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options })
  act(() => target.dispatchEvent(event))
  return event.defaultPrevented
}

it('routes Enter at the active zone prompt to the interact edge before the tutorial', async () => {
  const world = await enterWorld()
  act(() => useSession.getState().setNearbyZone('school'))
  expect(find('.hud-interact').textContent).toContain('Nhấn E để vào lớp học')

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
