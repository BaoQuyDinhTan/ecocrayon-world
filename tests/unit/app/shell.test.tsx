// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../../../src/app/App'
import { ErrorBoundary } from '../../../src/app/ErrorBoundary'
import { initialSave } from '../../../src/game/initial'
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
