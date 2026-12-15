// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
import { COPY } from '../../../src/game/data/copy.vi'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import { clampVolume } from '../../../src/lib/audio'
import { StatsBar } from '../../../src/ui/hud/StatsBar'
import { TutorialSequence } from '../../../src/ui/hud/TutorialSequence'
import { DevPanel } from '../../../src/ui/screens/DevPanel'

let root: Root
let container: HTMLDivElement
let opener: HTMLButtonElement

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  opener = document.createElement('button')
  document.body.append(container, opener)
  opener.focus()
  root = createRoot(container)
  useGame.getState().reset()
})

afterEach(() => {
  act(() => root.unmount())
  useSession.getState().closePanel()
  useSession.getState().clearRestartRequest()
  localStorage.removeItem('ecocrayon-paintings-v1')
  container.remove()
  opener.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function button(label: string) {
  const result = Array.from(container.querySelectorAll('button')).find((element) => element.textContent === label)
  if (!result) throw new Error(`Missing button: ${label}`)
  return result
}

function control(role: 'radio' | 'slider', name: string) {
  const type = role === 'radio' ? 'radio' : 'range'
  const result = Array.from(container.querySelectorAll<HTMLInputElement>(`input[type="${type}"]`))
    .find((element) => element.getAttribute('aria-label') === name)
  if (!result) throw new Error(`Missing ${role}: ${name}`)
  return result
}

function setRange(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

function renderSettings() {
  act(() => {
    root.render(createElement(PanelHost))
    useSession.getState().openPanel('settings')
  })
}

function tabByRole(label: string) {
  const result = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    .find((element) => element.textContent === label)
  if (!result) throw new Error(`Missing tab: ${label}`)
  return result
}

function activePanel() {
  const result = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
    .find((element) => !element.hasAttribute('hidden'))
  if (!result) throw new Error('Missing visible tab panel')
  return result
}

function selectTab(label: string) {
  act(() => tabByRole(label).click())
}

it('uses a bounded volume for settings', () => {
  expect([-1, 0.5, 2].map(clampVolume)).toEqual([0, 0.5, 1])
})

it('requests avatar reselection after inline confirmation without writing the save first', () => {
  useGame.getState().setSave((save) => {
    save.player = { name: 'Bin', preset: 2 }
    save.settings = { muted: true, volume: 0.4, reducedMotion: true }
    save.quest.chapter = 'gallery'
    save.inventory.seeds = 1
    save.progress.lessonsDone.push('name.carrot')
    save.rewards.awarded.push('item.seeds', 'lesson.name.carrot')
    save.rewards.stars = 2
    save.paintings = [{ id: 'art', title: 'Tranh', createdAt: 1 }]
    return save
  })
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const saved = localStorage.getItem('ecocrayon-save')
  const session = useSession.getState()
  const epoch = session.worldEpoch
  act(() => {
    root.render(createElement(PanelHost))
    session.openPanel('settings')
    session.noteLockedAttempt('garden')
    session.setNearbyZone('school')
  })
  expect(container.querySelector('[role="dialog"]')?.getAttribute('aria-modal')).toBe('true')
  selectTab(COPY['settings.tabGame'])
  act(() => button('Bắt đầu lại').click())
  expect(useGame.getState().state.player.name).toBe('Bin')
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(useSession.getState().worldEpoch).toBe(epoch)
  act(() => button('Xác nhận').click())
  expect(useGame.getState().state.player.name).toBe('Bin')
  expect(useGame.getState().state.quest.chapter).toBe('gallery')
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')
  expect(useSession.getState()).toMatchObject({
    worldEpoch: epoch, nearbyZone: null, lockedAttempt: null, panel: null, frameloop: 'always',
    restartRequested: true,
  })
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(opener)
})

it('leaves the save bytes and world/session state untouched when restart is cancelled', () => {
  useGame.getState().setSave((save) => {
    save.player = { name: 'Bin', preset: 1 }
    save.quest.chapter = 'garden'
    save.inventory.seeds = 1
    save.rewards.awarded.push('item.seeds')
    return save
  })
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const saved = localStorage.getItem('ecocrayon-save')
  const session = useSession.getState()
  const epoch = session.worldEpoch
  act(() => {
    root.render(createElement(PanelHost))
    session.openPanel('settings')
    session.noteLockedAttempt('garden')
  })
  selectTab(COPY['settings.tabGame'])
  act(() => button('Bắt đầu lại').click())
  const world = { ...useSession.getState() }
  act(() => button('Hủy').click())

  expect(useGame.getState().state).toMatchObject({
    player: { name: 'Bin', preset: 1 }, quest: { chapter: 'garden' }, inventory: { seeds: 1 },
  })
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')
  expect(useSession.getState()).toMatchObject({
    worldEpoch: epoch, panel: world.panel, frameloop: world.frameloop,
    nearbyZone: world.nearbyZone, lockedAttempt: world.lockedAttempt,
  })
  expect(container.querySelector('[role="status"]')).toBeNull()
  localStorage.removeItem('ecocrayon-paintings-v1')
})

it('wraps focus in both directions and restores the opener on close', () => {
  act(() => {
    root.render(createElement(PanelHost))
    useSession.getState().openPanel('settings')
  })
  const first = tabByRole(COPY['settings.cameraMode'])
  const last = button('Đóng')
  expect(document.activeElement).toBe(first)
  const tab = (shiftKey = false) => document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }),
  )
  expect(tab(true)).toBe(false)
  expect(document.activeElement).toBe(last)
  expect(tab()).toBe(false)
  expect(document.activeElement).toBe(first)
  act(() => last.click())
  expect(document.activeElement).toBe(opener)
})

it('opens on the Cách nhìn tab with one roving tab stop and associated panels', () => {
  renderSettings()
  const look = tabByRole(COPY['settings.cameraMode'])
  const sound = tabByRole(COPY['settings.tabSound'])
  const game = tabByRole(COPY['settings.tabGame'])

  expect(document.activeElement).toBe(look)
  expect(look.getAttribute('aria-selected')).toBe('true')
  expect(look.tabIndex).toBe(0)
  for (const tab of [sound, game]) {
    expect(tab.getAttribute('aria-selected')).toBe('false')
    expect(tab.tabIndex).toBe(-1)
  }
  for (const tab of [look, sound, game]) {
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '')
    expect(panel?.getAttribute('role')).toBe('tabpanel')
    expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id)
  }
  expect(activePanel()).toBe(document.getElementById(look.getAttribute('aria-controls') ?? ''))
  expect(container.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1)
  expect(look.closest('[role="tablist"]')?.getAttribute('aria-label')).toBe(COPY['settings.title'])
})

it('wraps arrow navigation, supports Home/End and never writes the save', () => {
  renderSettings()
  const saved = localStorage.getItem('ecocrayon-save')
  const press = (label: string, key: string) => {
    const target = tabByRole(label)
    act(() => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })))
  }

  press(COPY['settings.cameraMode'], 'ArrowLeft')
  expect(tabByRole(COPY['settings.tabGame']).getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(tabByRole(COPY['settings.tabGame']))

  press(COPY['settings.tabGame'], 'ArrowRight')
  const look = tabByRole(COPY['settings.cameraMode'])
  expect(look.getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(look)
  expect(activePanel()).toBe(document.getElementById(look.getAttribute('aria-controls') ?? ''))

  press(COPY['settings.cameraMode'], 'End')
  expect(tabByRole(COPY['settings.tabGame']).getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(tabByRole(COPY['settings.tabGame']))

  press(COPY['settings.tabGame'], 'Home')
  expect(look.getAttribute('aria-selected')).toBe('true')
  expect(document.activeElement).toBe(look)
  expect(container.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1)
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
})

it('orders only the active tab and panel controls before the shared Close', () => {
  renderSettings()
  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error('Missing dialog')
  // jsdom can check DOM order and trap interception; Chromium checks native Tab traversal.
  const order = () => Array.from(dialog.querySelectorAll<HTMLElement>(
    'button, input, [tabindex]',
  )).filter((element) => (
    element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[hidden], [inert]') &&
    getComputedStyle(element).visibility === 'visible'
  ))
  const field = (type: string, label: string) => {
    const input = activePanel().querySelector<HTMLInputElement>(`input[type="${type}"]`)
    expect(input?.labels?.[0]?.textContent).toContain(label)
    return input
  }
  const close = button('Đóng')
  const look = tabByRole(COPY['settings.cameraMode'])
  const tab = (shiftKey = false) => document.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }),
  )
  const expectWrap = (first: HTMLElement) => {
    expect(document.activeElement).toBe(first)
    expect(tab(true)).toBe(false)
    expect(document.activeElement).toBe(close)
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(first)
  }

  expect(order()).toEqual([
    look, control('radio', COPY['settings.cameraDrag']), control('radio', COPY['settings.cameraFreeLook']),
    control('slider', COPY['settings.cameraSensitivity']), close,
  ])
  expectWrap(look)

  selectTab(COPY['settings.tabSound'])
  const sound = tabByRole(COPY['settings.tabSound'])
  expect(order()).toEqual([
    sound, field('checkbox', COPY['settings.mute']), field('range', COPY['settings.volume']), close,
  ])
  expectWrap(sound)

  selectTab(COPY['settings.tabGame'])
  const game = tabByRole(COPY['settings.tabGame'])
  const motion = field('checkbox', COPY['settings.reducedMotion'])
  const restart = button(COPY['settings.reset'])
  expect(order()).toEqual([game, motion, restart, close])
  expectWrap(game)

  restart.focus()
  act(() => restart.click())
  const cancel = button(COPY['settings.cancel'])
  expect(document.activeElement).toBe(cancel)
  expect(order()).toEqual([game, motion, cancel, button(COPY['settings.confirm']), close])
  game.focus()
  expectWrap(game)
  act(() => close.click())
  expect(document.activeElement).toBe(opener)
})

it('persists mute and reduced motion through the settings tabs', () => {
  renderSettings()
  selectTab(COPY['settings.tabSound'])
  const mute = activePanel().querySelector<HTMLInputElement>('input[type="checkbox"]')
  expect(mute).not.toBeNull()
  act(() => mute?.click())

  selectTab(COPY['settings.tabGame'])
  const motion = activePanel().querySelector<HTMLInputElement>('input[type="checkbox"]')
  expect(motion).not.toBeNull()
  act(() => motion?.click())

  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}')).toMatchObject({
    state: { settings: { muted: true, reducedMotion: true } },
  })
})

it('disarms the inline restart confirmation when leaving Trò chơi', () => {
  useGame.getState().setSave((save) => {
    save.player = { name: 'Bin', preset: 1 }
    save.quest.chapter = 'gallery'
    save.progress.lessonsDone.push('name.carrot')
    save.rewards.awarded.push('lesson.name.carrot')
    save.rewards.stars = 2
    save.paintings = [{ id: 'art', title: 'Tranh', createdAt: 1 }]
    return save
  })
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const saved = localStorage.getItem('ecocrayon-save')
  const adventure = useGame.getState().state
  renderSettings()
  selectTab(COPY['settings.tabGame'])
  act(() => button('Bắt đầu lại').click())
  const confirm = button('Xác nhận')
  expect(container.querySelector('#reset-question')?.textContent).toBe(COPY['settings.resetQuestion'])
  const { worldEpoch, panel, frameloop } = useSession.getState()
  const expectAdventureUnchanged = () => {
    expect(useGame.getState().state).toBe(adventure)
    expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
    expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')
    expect(useSession.getState()).toMatchObject({ worldEpoch, panel, frameloop })
  }

  selectTab(COPY['settings.tabSound'])
  expect(confirm.isConnected).toBe(false)
  expect(container.querySelector('#reset-question')).toBeNull()
  expectAdventureUnchanged()
  act(() => confirm.click())
  expect(useGame.getState().state.player).toEqual({ name: 'Bin', preset: 1 })
  expectAdventureUnchanged()

  selectTab(COPY['settings.tabGame'])
  expect(container.querySelector('#reset-question')).toBeNull()
  expect(Array.from(activePanel().querySelectorAll('button'), (element) => element.textContent))
    .toEqual([COPY['settings.reset']])
  expectAdventureUnchanged()
  act(() => button(COPY['settings.reset']).click())
  expect(container.querySelector('#reset-question')?.textContent).toBe(COPY['settings.resetQuestion'])
  expect(button(COPY['settings.confirm'])).not.toBe(confirm)
  expectAdventureUnchanged()
})

it('exposes both camera mode controls with free-look as the implicit default', () => {
  renderSettings()

  const drag = control('radio', COPY['settings.cameraDrag'])
  const freeLook = control('radio', COPY['settings.cameraFreeLook'])
  const sensitivity = control('slider', COPY['settings.cameraSensitivity'])
  expect(freeLook.checked).toBe(true)
  expect(drag.checked).toBe(false)
  expect(sensitivity).toMatchObject({ min: '0.5', max: '2', step: '0.1', value: '1' })
  expect(container.textContent).toContain('1.0×')
  // Showing the default never writes a preference into the save.
  expect(useGame.getState().state.settings).not.toHaveProperty('camera')
})

it('writes complete camera preferences from both controls and preserves an explicit drag choice', () => {
  renderSettings()

  const drag = control('radio', COPY['settings.cameraDrag'])
  const freeLook = control('radio', COPY['settings.cameraFreeLook'])
  act(() => drag.click())
  expect(useGame.getState().state.settings.camera).toEqual({ mode: 'drag', sensitivity: 1 })
  expect(drag.checked).toBe(true)
  act(() => freeLook.click())
  expect(useGame.getState().state.settings.camera).toEqual({ mode: 'free-look', sensitivity: 1 })
  expect(freeLook.checked).toBe(true)

  const sensitivity = control('slider', COPY['settings.cameraSensitivity'])
  act(() => setRange(sensitivity, '1.4'))
  expect(useGame.getState().state.settings.camera).toEqual({ mode: 'free-look', sensitivity: 1.4 })
  expect(container.textContent).toContain('1.4×')

  act(() => drag.click())
  expect(useGame.getState().state.settings.camera).toEqual({ mode: 'drag', sensitivity: 1.4 })
  expect(control('slider', COPY['settings.cameraSensitivity']).value).toBe('1.4')
})

it('does not request pointer lock while changing camera preferences', () => {
  const requestPointerLock = vi.fn()
  Object.defineProperty(document.documentElement, 'requestPointerLock', {
    configurable: true,
    value: requestPointerLock,
  })
  try {
    renderSettings()
    act(() => control('radio', COPY['settings.cameraFreeLook']).click())
    act(() => setRange(control('slider', COPY['settings.cameraSensitivity']), '1.7'))
    expect(requestPointerLock).not.toHaveBeenCalled()
    expect(document.pointerLockElement ?? null).toBeNull()
  } finally {
    delete (document.documentElement as { requestPointerLock?: unknown }).requestPointerLock
  }
})

it('preserves identity, camera preferences and painting bytes while restart awaits avatar choice', async () => {
  const previous = {
    ...initialSave(),
    player: { name: 'Bin', preset: 2 as const },
    settings: {
      muted: true, volume: 0.4, reducedMotion: true,
      camera: { mode: 'free-look' as const, sensitivity: 1.6 },
    },
    paintings: [{ id: 'art', title: 'Tranh', createdAt: 1 }],
  }
  useGame.setState({ state: previous })
  localStorage.setItem('ecocrayon-save', JSON.stringify({ state: previous, version: 1 }))
  localStorage.setItem('ecocrayon-paintings-v1', 'image-bytes')
  const raw = localStorage.getItem('ecocrayon-save')
  renderSettings()
  selectTab(COPY['settings.tabGame'])

  act(() => button('Bắt đầu lại').click())
  act(() => button('Xác nhận').click())

  expect(useGame.getState().state).toEqual(previous)
  expect(localStorage.getItem('ecocrayon-save')).toBe(raw)
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBe('image-bytes')
  expect(useSession.getState()).toMatchObject({ panel: null, frameloop: 'always', restartRequested: true })

  await act(async () => {
    useGame.getState().reset()
    localStorage.setItem('ecocrayon-save', raw ?? '')
    await useGame.persist.rehydrate()
  })
  expect(useGame.getState().state).toEqual(previous)
  expect(localStorage.getItem('ecocrayon-save')).toBe(raw)
})

it('advances the non-modal tutorial by click and Enter without changing the save', () => {
  const complete = vi.fn()
  act(() => root.render(createElement(TutorialSequence, { onComplete: complete })))
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(document.activeElement).toBe(opener)
  expect(container.textContent).toContain('Chào mừng')
  act(() => button('Tiếp theo').click())
  expect(container.textContent).toContain('WASD')
  opener.blur()
  act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })))
  expect(container.textContent).toContain('Nhấn E')
  act(() => button('Tiếp theo').click())
  expect(container.textContent).toContain('mục tiêu')
  act(() => button('Đã hiểu').click())
  expect(complete).toHaveBeenCalledTimes(1)
  expect(useGame.getState().state.quest.chapter).toBe('intro')
  expect(localStorage.getItem('ecocrayon-save')).toBeNull()
})

it('freezes the world for the dev dialog and restores focus on Escape', () => {
  act(() => root.render(createElement(DevPanel)))
  act(() => window.dispatchEvent(new KeyboardEvent('keydown', {
    code: 'KeyD', ctrlKey: true, shiftKey: true, cancelable: true,
  })))
  expect(useSession.getState()).toMatchObject({ panel: null, frameloop: 'never' })
  expect(container.querySelector('[role="dialog"] pre')?.textContent).toContain('"version": 1')
  expect(document.activeElement).toBe(button('Đóng'))
  act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true })))
  expect(container.querySelector('[role="dialog"]')).toBeNull()
  expect(useSession.getState().frameloop).toBe('always')
  expect(document.activeElement).toBe(opener)
})

it.each([false, true])('expires a star burst with saved reduced motion %s and never replays it on preference changes', (reducedMotion) => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const setMotion = (value: boolean) => useGame.getState().setSave((save) => {
    save.settings.reducedMotion = value
    return save
  })
  setMotion(reducedMotion)
  act(() => root.render(createElement(StatsBar)))
  const burst = () => container.querySelector('.star-burst')
  expect(burst()).toBeNull()
  act(() => useGame.getState().setSave((save) => {
    save.rewards.awarded.push('lesson.name.carrot')
    save.rewards.stars = 2
    return save
  }))
  expect(burst()).not.toBeNull()
  act(() => vi.advanceTimersByTime(1000))
  expect(burst()).toBeNull()
  act(() => setMotion(!reducedMotion))
  expect(burst()).toBeNull()
})
