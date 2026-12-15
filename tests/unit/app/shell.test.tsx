// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../../../src/app/App'
import { ErrorBoundary } from '../../../src/app/ErrorBoundary'
import { consumeInteract, consumePlayerTeleport, getPlayerPose, requestInteract, setPlayerPose, type PlayerPose } from '../../../src/engine/player/pose'
import { GARDEN_BED_APPROACH } from '../../../src/engine/village/gardenPoints'
import { ZoneTrigger } from '../../../src/engine/village/ZoneTrigger'
import { COPY } from '../../../src/game/data/copy.vi'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { SaveState, ZoneId } from '../../../src/game/types'
import { completedSave, packedFactorySave } from '../../fixtures/saves'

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
  useSession.setState(useSession.getInitialState(), true)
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

it.each(['button', 'Escape'])('returns from avatar setup via %s and restores focus to Start', async (closeWith) => {
  await renderApp()
  await act(async () => find<HTMLButtonElement>('button').click())
  const name = find<HTMLInputElement>('input[type="text"]')
  expect(document.activeElement).toBe(name)

  if (closeWith === 'button') clickButton('button', 'Quay lại')
  else expect(press(name, 'Escape')).toBe(true)

  expect(container.querySelector('input')).toBeNull()
  const start = find<HTMLButtonElement>('button')
  expect(start.textContent).toBe('Bắt đầu')
  expect(document.activeElement).toBe(start)
  expect(localStorage.getItem('ecocrayon-save')).toBeNull()
})

function expectTitle(action: string) {
  const buttons = Array.from(container.querySelectorAll('button'))
  const expected = action === COPY['title.continue']
    ? [COPY['title.continue'], COPY['title.newGame']]
    : [action]
  expect(buttons.map((button) => button.textContent)).toEqual(expected)
  expect(document.activeElement).toBe(buttons[0])
  expect(find('#title-heading').textContent).toBe('ECOCRAYON WORLD')
  expect(container.querySelectorAll('#title-heading span')).toHaveLength(2)
  expect(find('main p').textContent).toBe('Khám phá làng bút màu từ thiên nhiên!')
  const cover = container.querySelector('svg.title-illustration')
  expect(cover?.getAttribute('aria-hidden')).toBe('true')
  expect(cover?.querySelector('foreignObject, image, text, a')).toBeNull()
  expect(container.querySelector('canvas')).toBeNull()
}

it('persists the chosen profile before displaying the HUD and resumes it after rehydration', async () => {
  await renderApp()
  expectTitle('Bắt đầu')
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
    inputSetter?.call(name, 'a'.repeat(17))
    name.dispatchEvent(new Event('input', { bubbles: true }))
    find<HTMLButtonElement>('button[type="submit"]').click()
  })
  expect(find('[role="alert"]').textContent).toBe('Chọn tên có tối đa 16 ký tự nhé!')
  expect(document.activeElement).toBe(name)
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
  expect(find('.hud-portrait [role="img"]').querySelector('[data-hat="sun"]')).not.toBeNull()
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
  expectTitle('Tiếp tục')
  const resume = find<HTMLButtonElement>('button')
  expect(resume.textContent).toBe('Tiếp tục')
  await act(async () => resume.click())
  expect(container.textContent).toContain('Bin')
  expect(find('[role="img"]').getAttribute('aria-label')).toBe('Nhân vật: Mặt trời')
  expect(localStorage.getItem('ecocrayon-save')).toBe(raw)
})

it('starts a fresh playthrough from New Game through avatar choice and keeps the save when backing out', async () => {
  const previous = completedSave()
  previous.player = { name: 'Bin', preset: 2 }
  previous.settings = { muted: true, volume: 0.4, reducedMotion: true }
  useGame.setState({ state: previous })
  localStorage.setItem('ecocrayon-save', JSON.stringify({ state: previous, version: 1 }))
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const saved = localStorage.getItem('ecocrayon-save')

  await renderApp()
  expectTitle(COPY['title.continue'])
  clickButton('button', COPY['title.newGame'])
  const name = find<HTMLInputElement>('input[type="text"]')
  expect(name.value).toBe('Bin')
  expect(find<HTMLInputElement>('input[type="radio"][value="2"]').checked).toBe(true)

  clickButton('button', COPY['avatar.back'])
  expectTitle(COPY['title.continue'])
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')

  clickButton('button', COPY['title.newGame'])
  const nextName = find<HTMLInputElement>('input[type="text"]')
  await act(async () => {
    const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    inputSetter?.call(nextName, 'Lan')
    nextName.dispatchEvent(new Event('input', { bubbles: true }))
    find<HTMLInputElement>('input[type="radio"][value="1"]').click()
  })
  await act(async () => find<HTMLButtonElement>('button[type="submit"]').click())

  expect(useGame.getState().state).toMatchObject({
    player: { name: 'Lan', preset: 1 },
    settings: { muted: true, volume: 0.4, reducedMotion: true },
    quest: { chapter: 'intro' },
    paintings: [],
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 0, planted: false, waterings: 0 },
    progress: { lessonsDone: [], factoryStepsDone: [] },
    rewards: { stars: 0, greenPoints: 0, badges: [], awarded: [] },
  })
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBeNull()
  expect(document.activeElement?.textContent).toBe(COPY['hud.plaza'])
  expect(container.textContent).toContain('Lan')
  expect(find('[role="img"]').getAttribute('aria-label')).toBe('Nhân vật: Mây xanh')
})

it('gives native avatar choices distinct portraits and marks the checked card', async () => {
  await renderApp()
  clickButton('button', 'Bắt đầu')
  const radios = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
  const cards = radios.map((radio) => radio.labels?.[0])
  expect(radios.map((radio) => radio.value)).toEqual(['0', '1', '2'])
  expect(cards.map((card) => card?.querySelector('.character-preview')?.getAttribute('data-preset')))
    .toEqual(['0', '1', '2'])
  expect(cards.every((card) => card?.querySelector('.character-preview canvas'))).toBe(true)
  expect(cards.map((card) => card?.dataset.selected)).toEqual(['true', 'false', 'false'])
  act(() => radios[1]?.click())
  expect(radios.map((radio) => radio.checked)).toEqual([false, true, false])
  expect(cards.map((card) => card?.dataset.selected)).toEqual(['false', 'true', 'false'])
  expect(cards.map((card) => Boolean(card?.querySelector('.preset-check[aria-hidden="true"]'))))
    .toEqual([false, true, false])
})

it.each([
  [0, 'Mầm xanh', 'leaf'], [1, 'Mây xanh', 'cloud'], [2, 'Mặt trời', 'sun'],
] as const)('keeps the portrait name and silhouette for saved preset %s', async (preset, label, hat) => {
  useGame.getState().setSave((save) => ({ ...save, player: { name: 'Bin', preset } }))
  await renderApp()
  clickButton('button', 'Tiếp tục')
  const badge = find('.hud-portrait [role="img"]')
  expect(badge.getAttribute('aria-label')).toBe(`Nhân vật: ${label}`)
  expect(badge.querySelector('g[data-hat]')?.getAttribute('data-hat')).toBe(hat)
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

const BED = { ...GARDEN_BED_APPROACH, yaw: 0 }

function gardenSave(): SaveState {
  const base = initialSave()
  return {
    ...base,
    player: { name: 'Bin', preset: 0 },
    world: { ...base.world, unlockedZones: ['plaza', 'school', 'garden'] },
    quest: { chapter: 'garden' },
    inventory: { ...base.inventory, seeds: 1 },
    progress: { ...base.progress, lessonsDone: ['name.carrot', 'color.match', 'shape.carrot'] },
    rewards: {
      stars: 6,
      greenPoints: 0,
      badges: ['scholar'],
      awarded: [
        'lesson.name.carrot',
        'lesson.color.match',
        'lesson.shape.carrot',
        'item.seeds',
        'badge.scholar',
      ],
    },
  }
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

it('shows paper slots with item names and counts and keeps the bag collections and Close', async () => {
  await enterWorld()
  const opener = Array.from(container.querySelectorAll<HTMLButtonElement>('.hud-actions button'))
    .find((button) => button.textContent === 'Túi đồ')
  opener?.focus()
  clickButton('.hud-actions button', 'Túi đồ')
  const dialog = find('[role="dialog"]')
  expect(dialog.textContent).toContain('Chưa có huy hiệu.')
  expect(dialog.textContent).toContain('Chưa có tranh.')
  expect(dialog.querySelectorAll('button')).toHaveLength(1)

  act(() => useGame.getState().setSave((save) => ({
    ...save, inventory: { ...save.inventory, seeds: 1, carrots: 0, crayonBoxes: 1 },
    rewards: { ...save.rewards, badges: ['artist'], awarded: ['item.seeds', 'item.crayonbox', 'badge.artist'] },
    paintings: [{ id: 'art', title: 'Tranh', createdAt: 1 }],
  })))
  const slots = Array.from(dialog.querySelectorAll<HTMLLIElement>('ul.bag-slots[aria-label="Vật phẩm"] > li'))
  expect(slots.map((slot) => [slot.querySelector('span')?.textContent, slot.querySelector('strong')?.textContent, slot.dataset.held]))
    .toEqual([['Hạt giống', '1', 'true'], ['Cà rốt', '0', 'false'], ['Hộp màu', '1', 'true']])
  expect(slots.every((slot) => slot.querySelector('svg[aria-hidden="true"]'))).toBe(true)
  expect(dialog.textContent).toContain('Họa sĩ nhí')
  expect(dialog.querySelector('time')?.parentElement?.textContent).toContain('Tranh')
  expect(dialog.querySelector('time')?.dateTime).toBe('1970-01-01T00:00:00.001Z')
  expect(dialog.textContent).not.toContain('Chưa có tranh.')
  clickButton('[role="dialog"] button', 'Đóng')
  expect(document.activeElement).toBe(opener)
})

it.each(['button', 'Escape'])('resumes from the stamped Pause dialog via %s', async (closeWith) => {
  await enterWorld()
  const opener = Array.from(container.querySelectorAll<HTMLButtonElement>('.hud-actions button'))
    .find((button) => button.textContent === 'Tạm dừng')
  opener?.focus()
  clickButton('.hud-actions button', 'Tạm dừng')
  const dialog = find('[role="dialog"][aria-modal="true"]')
  expect(document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Tạm dừng')
  expect(dialog.querySelector('.panel-stamp[data-stamp="pause"] svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(dialog.querySelectorAll('button')).toHaveLength(3)
  const resume = find<HTMLButtonElement>('[role="dialog"] button')
  expect(resume.textContent).toBe('Chơi tiếp')
  expect(dialog.querySelectorAll('button')[1]?.textContent).toBe(COPY['pause.achievements'])
  expect(dialog.querySelectorAll('button')[2]?.textContent).toBe(COPY['pause.credits'])
  expect(document.activeElement).toBe(resume)
  expect(useSession.getState().frameloop).toBe('never')
  if (closeWith === 'button') act(() => resume.click())
  else expect(press(resume, 'Escape')).toBe(true)
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(opener)
  expect(useSession.getState().frameloop).toBe('always')
})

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
  expect(find<HTMLInputElement>('input[type="text"]').value).toBe('Bin')
  expect(useSession.getState().worldEpoch).toBe(epoch)
  await act(async () => find<HTMLButtonElement>('button[type="submit"]').click())
  expect(useSession.getState().worldEpoch).toBe(epoch + 1)
  const nextToggle = find<HTMLButtonElement>('.hud-actions [aria-pressed]')
  expect(nextToggle.getAttribute('aria-pressed')).toBe(String(visible))
  if (!visible) act(() => nextToggle.click())
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')

  // No WebGL frame has run since restart. A subsequent sample must still be at spawn.
  advanceMapClock(100)
  expect(markerTransform()).toBe('translate(48 38) rotate(0)')
})

it('restarts from Settings only after avatar reselection and preserves the old save when backed out', async () => {
  const previous = completedSave()
  previous.player = { name: 'Bin', preset: 2 }
  previous.settings = {
    muted: true, volume: 0.35, reducedMotion: true,
    camera: { mode: 'free-look', sensitivity: 1.6 },
  }
  useGame.setState({ state: previous })
  localStorage.setItem('ecocrayon-save', JSON.stringify({ state: previous, version: 1 }))
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const saved = localStorage.getItem('ecocrayon-save')
  await renderApp()
  clickButton('button', COPY['title.continue'])
  expect(container.textContent).toContain('Bin')

  clickButton('.hud-actions button', COPY['settings.title'])
  clickButton('[role="tab"]', COPY['settings.tabGame'])
  clickButton('[role="dialog"] button', COPY['settings.reset'])
  clickButton('[role="dialog"] button', COPY['settings.confirm'])

  expect(find('#avatar-heading').textContent).toBe(COPY['avatar.heading'])
  expect(find<HTMLInputElement>('input[type="text"]').value).toBe('Bin')
  expect(find<HTMLInputElement>('input[type="radio"][value="2"]').checked).toBe(true)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')

  clickButton('button', COPY['avatar.back'])
  expectTitle(COPY['title.continue'])
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')
  expect(useGame.getState().state.quest.chapter).toBe('complete')

  clickButton('button', COPY['title.continue'])
  clickButton('.hud-actions button', COPY['settings.title'])
  clickButton('[role="tab"]', COPY['settings.tabGame'])
  clickButton('[role="dialog"] button', COPY['settings.reset'])
  clickButton('[role="dialog"] button', COPY['settings.confirm'])
  const avatarName = find<HTMLInputElement>('input[type="text"]')
  await act(async () => {
    const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    inputSetter?.call(avatarName, 'Minh')
    avatarName.dispatchEvent(new Event('input', { bubbles: true }))
    find<HTMLInputElement>('input[type="radio"][value="0"]').click()
  })
  await act(async () => find<HTMLButtonElement>('button[type="submit"]').click())

  expect(useGame.getState().state).toMatchObject({
    player: { name: 'Minh', preset: 0 },
    settings: {
      muted: true, volume: 0.35, reducedMotion: true,
      camera: { mode: 'free-look', sensitivity: 1.6 },
    },
    quest: { chapter: 'intro' },
    paintings: [],
  })
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBeNull()
  expect(document.activeElement?.textContent).toBe(COPY['hud.plaza'])
  expect(container.textContent).toContain('Minh')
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
  expect(dialog.querySelector('.panel-stamp[data-stamp="compass"] svg')?.getAttribute('aria-hidden')).toBe('true')
  const button = find<HTMLButtonElement>('[role="dialog"] button')
  expect(button.textContent).toBe('Quay lại làng')
  expect(document.activeElement).toBe(button)
  expect(useSession.getState().frameloop).toBe('never')
  return button
}

function expectSchoolDialog() {
  const dialog = find('[role="dialog"][aria-modal="true"]')
  const heading = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
  expect(dialog.contains(heading)).toBe(true)
  expect(heading?.textContent).toBe(COPY['school.title'])
  expect(dialog.querySelector('.panel-stamp[data-stamp="book"] svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(dialog.textContent).toContain(COPY['lesson.name.prompt'])
  expect(dialog.querySelectorAll('.lesson-card')).toHaveLength(1)
  expect(dialog.querySelector('.lesson-speak')).toBeNull()
  expect(dialog.contains(document.activeElement)).toBe(true)
  expect(useSession.getState().frameloop).toBe('never')
  return dialog
}

function schoolCloseButton(dialog: HTMLElement) {
  const button = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'))
    .find((element) => element.textContent === COPY['panel.close'])
  if (!button) throw new Error('Expected the school close button')
  return button
}

it.each(['button', 'Escape'])('returns from the actual school trigger via %s and needs fresh input', async (closeWith) => {
  const world = await enterWorld(true)
  const saved = localStorage.getItem('ecocrayon-save')
  const state = useGame.getState().state
  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  const pose = { ...getPlayerPose() }
  tickTrigger()
  // A player who has clicked the canvas may no longer have the world heading focused.
  world.blur()
  expect(press(find('canvas'), 'Enter')).toBe(true)
  tickTrigger()
  const dialog = expectSchoolDialog()
  const back = schoolCloseButton(dialog)
  expect(back).not.toBe(document.activeElement)

  // jsdom does not synthesize the native click from an unprevented keydown.
  expect(press(back, 'Enter')).toBe(false)
  expect(useSession.getState().panel).toBe('school')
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
  expectSchoolDialog()
  expect(useGame.getState().state).toBe(state)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(getPlayerPose()).toEqual(pose)
})

it('replays the school in practice with the practice header and a keyboard answer path', async () => {
  act(() => useGame.setState({ state: completedSave() }))
  const world = await enterWorld(true)
  const durable = useGame.getState().state
  const saved = localStorage.getItem('ecocrayon-save')
  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  const pose = { ...getPlayerPose() }
  tickTrigger()
  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()
  expect(find('[role="dialog"]').textContent).toContain(COPY['practice.description'])

  clickButton('[role="dialog"] button', COPY['practice.enter'])
  const dialog = find('[role="dialog"][aria-modal="true"]')
  const heading = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
  expect(heading?.textContent).toBe(COPY['practice.header'])
  expect(useSession.getState().mode).toBe('practice')
  expect(dialog.contains(document.activeElement)).toBe(true)

  const nameCard = dialog.querySelector<HTMLElement>('[data-lesson="name.carrot"]')
  if (!nameCard) throw new Error('Expected the name lesson card')
  const carrot = Array.from(nameCard.querySelectorAll<HTMLButtonElement>('button'))
    .find((button) => button.textContent === COPY['lesson.name.carrot'])
  if (!carrot) throw new Error('Expected the carrot answer')
  const status = () => find('[role="dialog"] [role="status"]')
  act(() => carrot.click())
  expect(nameCard.getAttribute('data-done')).toBe('true')
  expect(status().textContent).toContain(COPY['school.feedback.correct'])
  expect(useSession.getState().practice?.progress.lessonsDone).toEqual(['name.carrot'])

  const next = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'))
    .find((button) => button.textContent?.includes(COPY['school.next']))
  if (!next) throw new Error('Expected the next lesson button')
  act(() => next.click())
  const colorCard = dialog.querySelector<HTMLElement>('[data-lesson="color.match"]')
  if (!colorCard) throw new Error('Expected the colour lesson card')
  const targets = colorCard.querySelectorAll<HTMLButtonElement>('.colour-target')
  expect(targets).toHaveLength(4)
  const orange = Array.from(targets).find((button) => button.textContent === COPY['lesson.color.orange'])
  if (!orange) throw new Error('Expected the orange target')
  act(() => orange.click())
  expect(orange.getAttribute('aria-pressed')).toBe('true')
  expect(status().textContent).toContain(COPY['school.feedback.correct'])
  expect(colorCard.getAttribute('data-done')).toBe('true')
  expect(useSession.getState().practice?.progress.lessonsDone).toEqual(['name.carrot', 'color.match'])
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)

  const exit = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'))
    .find((button) => button.textContent === COPY['practice.exit'])
  if (!exit) throw new Error('Expected the practice exit control')
  exit.focus()
  expect(press(exit, 'Escape')).toBe(true)
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useSession.getState().mode).toBe('quest')
  expect(useGame.getState().state).toBe(durable)
  expect(getPlayerPose()).toEqual(pose)
  expect(document.activeElement).toBe(world)
})

it('exits school practice when Escape starts on the dialog section itself', async () => {
  act(() => useGame.setState({ state: completedSave() }))
  const world = await enterWorld(true)
  const durable = useGame.getState().state
  setPlayerPose({ x: 0, z: -14, yaw: Math.PI })
  const pose = { ...getPlayerPose() }
  tickTrigger()
  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()
  clickButton('[role="dialog"] button', COPY['practice.enter'])

  const dialog = find<HTMLElement>('[role="dialog"][aria-modal="true"]')
  expect(useSession.getState().mode).toBe('practice')
  dialog.focus()
  expect(document.activeElement).toBe(dialog)

  expect(press(dialog, 'Escape')).toBe(true)
  expect(useSession.getState().mode).toBe('quest')
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useGame.getState().state).toBe(durable)
  expect(getPlayerPose()).toEqual(pose)
  expect(document.activeElement).toBe(world)
})

it('opens registry credits and records the first view once', async () => {
  const world = await enterWorld()
  act(() => useSession.getState().openPanel('credits'))
  const dialog = find('[role="dialog"][aria-modal="true"]')
  const heading = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
  expect(heading?.textContent).toBe(COPY['credits.title'])
  expect(dialog.textContent).toContain(COPY['credits.assets'])
  expect(dialog.textContent).toContain('generated.player')
  expect(dialog.textContent).toContain('PROJECT-OWNED-UNLICENSED')
  expect(dialog.querySelector('.panel-stamp[data-stamp="book"] svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(useGame.getState().state.flags.creditsSeen).toBe(true)
  expect(dialog.contains(document.activeElement)).toBe(true)
  expect(useSession.getState().frameloop).toBe('never')

  clickButton('[role="dialog"] button', COPY['credits.close'])
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(world)
  expect(useSession.getState().frameloop).toBe('always')
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}').state.flags.creditsSeen).toBe(true)
})

it('closes achievements and the not-ready certificate back to the world heading', async () => {
  const world = await enterWorld()
  const saved = localStorage.getItem('ecocrayon-save')

  act(() => useSession.getState().openPanel('achievements'))
  const achievements = find('[role="dialog"][aria-modal="true"]')
  expect(document.getElementById(achievements.getAttribute('aria-labelledby') ?? '')?.textContent)
    .toBe(COPY['achievements.title'])
  expect(achievements.querySelectorAll('li')).toHaveLength(5)
  expect(achievements.textContent).toContain('0/5')
  expect(achievements.textContent).toContain(COPY['achievements.locked'])
  clickButton('[role="dialog"] button', COPY['panel.close'])
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(world)

  act(() => useSession.getState().openPanel('certificate'))
  const certificate = find('[role="dialog"][aria-modal="true"]')
  expect(document.getElementById(certificate.getAttribute('aria-labelledby') ?? '')?.textContent)
    .toBe(COPY['certificate.title'])
  expect(certificate.textContent).toContain(COPY['certificate.notReady'])
  clickButton('[role="dialog"] button', COPY['panel.close'])
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(world)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it('enters the factory scene from the unlocked door without a panel or the village map', async () => {
  useGame.getState().setSave((save) => {
    save.world.unlockedZones.push('factory')
    return save
  })
  const world = await enterWorld(true)
  setPlayerPose({ x: 14, z: 11.5, yaw: 0 })
  tickTrigger()
  expect(useSession.getState().nearbyZone).toBe('factory')

  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()

  const state = useGame.getState().state
  expect(state.world.sceneId).toBe('factory')
  expect(state.world.positions.village).toEqual({ x: 14, y: 0, z: 11.5 })
  expect(state.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(find('#world-heading').textContent).toBe(COPY['hud.factory'])
  expect(container.querySelector('#world-minimap')).toBeNull()
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}')).toEqual({ state, version: 1 })
})

it('enters the factory scene when a completed factory door chooses the normal entry', async () => {
  act(() => useGame.setState({ state: completedSave() }))
  await enterWorld(true)
  setPlayerPose({ x: 14, z: 11.5, yaw: 0 })
  tickTrigger()
  expect(useSession.getState().nearbyZone).toBe('factory')

  requestInteract()
  tickTrigger()
  expect(find('[role="dialog"]').textContent).toContain(COPY['practice.description'])
  clickButton('[role="dialog"] button', COPY['practice.normal'])

  expect(useSession.getState().practicePrompt).toBeNull()
  expect(useGame.getState().state.world.sceneId).toBe('factory')
  expect(useGame.getState().state.world.positions.village).toEqual({ x: 14, y: 0, z: 11.5 })
  expect(useGame.getState().state.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(container.querySelector('[role="dialog"]')).toBeNull()
})

it('shows the factory door action and truthful station prompts from copy keys', async () => {
  const base = initialSave()
  useGame.setState({
    state: {
      ...base,
      player: { name: 'Bin', preset: 0 },
      world: { ...base.world, sceneId: 'factory', unlockedZones: ['plaza', 'school', 'factory'] },
    },
  })
  await enterWorld()

  act(() => useSession.getState().setNearbyFactory('door'))
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')
  expect(find('.hud-interact').textContent).toBe(`E ${COPY['prompt.factory.exit']}`)

  act(() => useSession.getState().setNearbyFactory('receive'))
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.receive'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.receive'])
  expect(find('.hud-interact').textContent).not.toContain(COPY['factory.progress.current'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')

  act(() => useSession.getState().setNearbyFactory('wash'))
  expect(find('.hud-interact').textContent).toBe(COPY['factory.station.locked'])
  expect(container.querySelector('.hud-interact kbd')).toBeNull()

  act(() => {
    const state = useGame.getState().state
    useGame.setState({
      state: {
        ...state,
        inventory: { ...state.inventory, carrots: 0 },
        progress: { ...state.progress, factoryStepsDone: ['receive'] },
        rewards: { ...state.rewards, awarded: ['item.carrot'] },
      },
    })
    useSession.getState().setNearbyFactory('wash')
  })
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.wash'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.wash'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')

  act(() => useSession.getState().setNearbyFactory('receive'))
  expect(find('.hud-interact').textContent).toBe(COPY['factory.station.locked'])
  expect(container.querySelector('.hud-interact kbd')).toBeNull()

  act(() => {
    const state = useGame.getState().state
    useGame.setState({
      state: {
        ...state,
        progress: { ...state.progress, factoryStepsDone: ['receive', 'wash'] },
      },
    })
    useSession.getState().setNearbyFactory('cut')
  })
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.cut'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.cut'])
  expect(find('.hud-interact').textContent).not.toContain(COPY['factory.progress.current'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')

  act(() => {
    const state = useGame.getState().state
    useGame.setState({
      state: {
        ...state,
        progress: { ...state.progress, factoryStepsDone: ['receive', 'wash', 'cut', 'dry'] },
      },
    })
    useSession.getState().setNearbyFactory('grind')
  })
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.grind'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.grind'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')

  act(() => {
    const state = useGame.getState().state
    useGame.setState({
      state: {
        ...state,
        progress: {
          ...state.progress,
          factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix'],
        },
      },
    })
    useSession.getState().setNearbyFactory('pour')
  })
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.pour'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.pour'])
  expect(find('.hud-interact').textContent).not.toContain(COPY['factory.progress.current'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')

  act(() => {
    const state = useGame.getState().state
    useGame.setState({
      state: {
        ...state,
        progress: {
          ...state.progress,
          factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour'],
        },
      },
    })
    useSession.getState().setNearbyFactory('pack')
  })
  expect(find('.hud-interact').textContent).toContain(COPY['factory.station.pack'])
  expect(find('.hud-interact').textContent).toContain(COPY['factory.action.pack'])
  expect(container.querySelector('.hud-interact kbd')?.textContent).toBe('E')
})

it('derives the studio objective and shows the packed box and maker badge', async () => {
  act(() => useGame.setState({ state: packedFactorySave() }))
  await enterWorld()

  expect(find('.hud-objective').textContent).toContain(COPY['objective.studio'])
  expect(find('.hud-inventory').textContent).toContain(`${COPY['item.crayonbox']} 1`)

  clickButton('.hud-actions button', COPY['bag.title'])
  const dialog = find('[role="dialog"]')
  expect(dialog.textContent).toContain(COPY['badge.maker'])
})

const unfinishedDoors: { zone: ZoneId; pose: PlayerPose }[] = [
  { zone: 'gallery', pose: { x: -12.5, z: -1.1, yaw: -Math.PI / 2 } },
]

it.each(unfinishedDoors)('opens the empty gallery from the unlocked $zone door without changing the save', async ({ zone, pose }) => {
  useGame.getState().setSave((save) => {
    save.world.unlockedZones.push(zone)
    return save
  })
  const world = await enterWorld(true)
  const saved = localStorage.getItem('ecocrayon-save')
  const state = useGame.getState().state
  setPlayerPose({ ...pose })
  tickTrigger()
  expect(useSession.getState().nearbyZone).toBe(zone)
  expect(press(world, 'Enter')).toBe(true)
  tickTrigger()
  const dialog = find('[role="dialog"][aria-modal="true"]')
  expect(document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')?.textContent)
    .toBe(COPY['gallery.title'])
  expect(dialog.textContent).toContain(COPY['gallery.empty'])
  const hang = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'))
    .find((button) => button.textContent === COPY['gallery.hang'])
  expect(hang?.disabled).toBe(true)
  clickButton('[role="dialog"] button', COPY['panel.close'])
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useSession.getState().frameloop).toBe('always')
  expect(document.activeElement).toBe(world)
  expect(useGame.getState().state).toBe(state)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(getPlayerPose()).toEqual(pose)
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

it.each([
  ['plant', COPY['prompt.garden.plant']],
  ['water', COPY['prompt.garden.water']],
  ['harvest', COPY['prompt.garden.harvest']],
] as const)('announces the %s garden action ahead of a zone prompt', async (action, label) => {
  await enterWorld()
  act(() => {
    useSession.getState().setNearbyZone('school')
    useSession.getState().setNearbyGarden(action)
  })

  const status = find('.hud-interact[role="status"][aria-live="polite"]')
  expect(status.textContent).toBe(`E ${label}`)
  expect(status.querySelector('kbd')?.textContent).toBe('E')
  expect(status.textContent).not.toContain(COPY['prompt.school'])
})

it('keeps the movement, run, camera and interaction reminder after dismissing the tutorial', async () => {
  const world = await enterWorld()
  const reminder = container.querySelector('.hud-controls')

  for (let step = 0; step < 4; step++) expect(press(world, 'Enter')).toBe(true)

  expect(container.querySelector('.hud-guide')).toBeNull()
  expect(container.querySelector('.hud-controls')).toBe(reminder)
  const controls = find('.hud-controls').textContent
  for (const hint of ['WASD', 'mũi tên', 'Shift', 'Chạy', COPY['controls.captureIdle'], 'E', 'Tương tác']) {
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

it('claims Enter for a garden action in quest mode', async () => {
  const world = await enterWorld(true)
  act(() => useGame.getState().setSave(() => gardenSave()))
  setPlayerPose(BED)
  tickTrigger()
  expect(useSession.getState().nearbyGarden).toBe('plant')

  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(true)
})

it('claims Enter for a garden action in practice mode', async () => {
  act(() => useGame.setState({ state: completedSave() }))
  const world = await enterWorld(true)
  const durable = useGame.getState().state
  act(() => useSession.getState().enterPractice(durable, 'garden', {
    sceneId: 'village',
    position: { x: 18.3, y: 0, z: -4.8 },
  }))
  setPlayerPose(BED)
  tickTrigger()
  expect(useSession.getState().mode).toBe('practice')
  expect(useSession.getState().nearbyGarden).toBe('plant')

  expect(press(world, 'Enter')).toBe(true)
  expect(consumeInteract()).toBe(true)
})

it('exits walk-in practice from the visible HUD control and restores the captured pose', async () => {
  act(() => useGame.setState({ state: completedSave() }))
  const world = await enterWorld(true)
  const durable = useGame.getState().state
  const stored = localStorage.getItem('ecocrayon-save')
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  act(() => useSession.getState().enterPractice(durable, 'garden', returnTo))
  setPlayerPose(BED)
  tickTrigger()

  const exit = find<HTMLButtonElement>('.hud-practice-exit')
  expect(exit.textContent).toBe(COPY['practice.exit'])
  expect(container.querySelectorAll('.hud-practice-exit')).toHaveLength(1)
  act(() => exit.click())

  expect(useSession.getState().mode).toBe('quest')
  expect(container.querySelector('.hud-practice-exit')).toBeNull()
  expect(getPlayerPose()).toMatchObject({ x: 3, z: 4 })
  expect(consumePlayerTeleport()).toEqual({ x: 3, z: 4 })
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(document.activeElement).toBe(world)
})
