// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { CameraInput, CameraInputProps, CameraStatus } from '../../../src/engine/camera/cameraInput'
import { App } from '../../../src/app/App'
import { COPY } from '../../../src/game/data/copy.vi'
import { useGame } from '../../../src/game/store'
import { useSession } from '../../../src/game/session'

let props: CameraInputProps
const input: CameraInput = { request: vi.fn(), release: vi.fn(() => false) }
vi.mock('../../../src/engine/World', () => ({
  World: (next: CameraInputProps) => {
    props = next
    if (next.cameraInputRef) next.cameraInputRef.current = input
    return <canvas />
  },
}))

let container: HTMLDivElement
let root: Root
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  vi.clearAllMocks()
  vi.mocked(input.request).mockReset()
  vi.mocked(input.release).mockReset().mockReturnValue(false)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useSession.getState().closePanel()
  useGame.getState().reset()
  vi.unstubAllGlobals()
})

async function enter(mode: 'drag' | 'free-look') {
  useGame.getState().setSave((save) => ({
    ...save, player: { name: 'Bin', preset: 0 },
    settings: { ...save.settings, camera: { mode, sensitivity: 1 } },
  }))
  await act(async () => root.render(<App />))
  act(() => container.querySelector('button')?.click())
}
function button(label: string) {
  return Array.from(container.querySelectorAll('button')).find((b) => b.textContent === label)
}
function status(next: CameraStatus) {
  act(() => props.onCameraStatus?.(next))
}
function escape(target: Element, repeat = false) {
  const event = new KeyboardEvent('keydown', { key: 'Escape', repeat, bubbles: true, cancelable: true })
  act(() => target.dispatchEvent(event))
  return event.defaultPrevented
}

it('keeps drag mode free of capture controls', async () => {
  await enter('drag')
  expect(button('Bật nhìn bằng chuột')).toBeUndefined()
  expect(container.querySelector('.hud-camera')).toBeNull()
  expect(input.request).not.toHaveBeenCalled()
  expect(container.querySelector('.hud-controls')?.textContent).toContain('Kéo chuột')
})

it('illustrates the native capture button without adding to its name', async () => {
  await enter('free-look')
  const capture = button('Bật nhìn bằng chuột')
  expect(capture?.getAttribute('type')).toBe('button')
  expect(capture?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  expect(capture?.getAttribute('aria-label')).toBeNull()
  expect(capture?.getAttribute('aria-labelledby')).toBeNull()
})

it('illustrates confirmed capture in the existing live region without a second Escape announcement', async () => {
  await enter('free-look')
  const liveRegion = container.querySelector('.hud-camera [role="status"]')
  status('pending')
  expect(liveRegion?.querySelector('kbd')).toBeNull()
  status('locked')

  expect(Array.from(container.querySelectorAll('.hud-camera :is([role="status"], [aria-live])'))).toEqual([liveRegion])
  expect(liveRegion?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  expect(liveRegion?.querySelector('kbd[aria-hidden="true"]')?.textContent).toBe('Esc')
  expect(liveRegion?.querySelector('span:not([aria-hidden])')?.textContent).toBe('Nhấn Esc để thả chuột.')
})

it('requests only from the labelled click, restores world focus and presents truthful statuses', async () => {
  await enter('free-look')
  expect(input.request).not.toHaveBeenCalled()
  const capture = button('Bật nhìn bằng chuột')
  expect(capture).toBeDefined()
  const dragHints = () => container.querySelector('.hud-controls')?.textContent?.match(/Kéo chuột để nhìn quanh/g) ?? []
  expect(dragHints()).toHaveLength(1)
  let inClick = false
  vi.mocked(input.request).mockImplementation(() => expect(inClick).toBe(true))
  act(() => {
    inClick = true
    capture?.click()
    inClick = false
  })
  expect(input.request).toHaveBeenCalledOnce()
  expect(document.activeElement?.id).toBe('world-heading')
  status('pending')
  expect(dragHints()).toHaveLength(0)
  expect(button('Bật nhìn bằng chuột')).toBeUndefined()
  status('locked')
  expect(container.textContent).toContain('Nhấn Esc để thả chuột.')
  expect(container.querySelector('.hud-controls')?.textContent).not.toContain('Kéo chuột')
  status('failed')
  expect(dragHints()).toHaveLength(1)
  expect(button('Bật nhìn bằng chuột')).toBeDefined()
  status('unsupported')
  expect(dragHints()).toHaveLength(1)
  expect(button('Bật nhìn bằng chuột')).toBeUndefined()
  status('idle')
  expect(dragHints()).toHaveLength(1)
  expect(button('Bật nhìn bằng chuột')).toBeDefined()
})

it('releases before pause, ignores repeat and never recaptures on panel close', async () => {
  await enter('free-look')
  const world = container.querySelector('#world-heading')!
  act(() => button('Bật nhìn bằng chuột')?.click())
  vi.mocked(input.release).mockReturnValueOnce(true).mockReturnValue(false)
  expect(escape(world, true)).toBe(false)
  expect(input.release).not.toHaveBeenCalled()
  expect(escape(world)).toBe(true)
  expect(input.release).toHaveBeenCalledOnce()
  expect(useSession.getState().panel).toBeNull()
  expect(escape(world)).toBe(true)
  expect(useSession.getState().panel).toBe('pause')
  const dialogButton = container.querySelector('[role="dialog"] button')!
  expect(escape(dialogButton)).toBe(true)
  expect(useSession.getState().panel).toBeNull()
  expect(input.request).toHaveBeenCalledOnce()
  act(() => button('Cài đặt')?.click())
  expect(useSession.getState().panel).toBe('settings')
  expect(escape(container.querySelector('[role="dialog"] button')!)).toBe(true)
  expect(input.request).toHaveBeenCalledOnce()
})

it('does not request capture or write the save when navigating Settings in free-look mode', async () => {
  await enter('free-look')
  const saved = localStorage.getItem('ecocrayon-save')
  expect(saved).not.toBeNull()
  act(() => button(COPY['settings.title'])?.click())
  expect(useSession.getState().panel).toBe('settings')

  for (const [key, label] of [
    ['ArrowRight', COPY['settings.tabSound']],
    ['End', COPY['settings.tabGame']],
    ['ArrowRight', COPY['settings.cameraMode']],
    ['ArrowLeft', COPY['settings.tabGame']],
    ['Home', COPY['settings.cameraMode']],
  ] as const) {
    act(() => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', {
      key, bubbles: true, cancelable: true,
    })))
    expect(document.activeElement).toBe(button(label))
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('true')
  }
  act(() => button(COPY['settings.tabSound'])?.click())
  expect(document.activeElement).toBe(button(COPY['settings.tabSound']))
  expect(document.activeElement?.getAttribute('aria-selected')).toBe('true')
  expect(escape(document.activeElement!)).toBe(true)
  expect(useSession.getState().panel).toBeNull()
  expect(input.request).not.toHaveBeenCalled()
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})
