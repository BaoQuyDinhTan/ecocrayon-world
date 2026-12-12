// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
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

it('uses a bounded volume for settings', () => {
  expect([-1, 0.5, 2].map(clampVolume)).toEqual([0, 0.5, 1])
})

it('restarts with the profile only after inline confirmation and clears adventure data', () => {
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
  act(() => button('Bắt đầu lại').click())
  expect(useGame.getState().state.player.name).toBe('Bin')
  expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  expect(useSession.getState().worldEpoch).toBe(epoch)
  act(() => button('Xác nhận').click())
  const expected = {
    ...initialSave(),
    player: { name: 'Bin', preset: 2 },
    settings: { muted: true, volume: 0.4, reducedMotion: true },
  }
  expect(useGame.getState().state).toEqual(expected)
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}')).toEqual({ state: expected, version: 1 })
  expect(localStorage.getItem('ecocrayon-paintings-v1')).toBeNull()
  expect(useSession.getState()).toMatchObject({
    worldEpoch: epoch + 1, nearbyZone: null, lockedAttempt: null, panel: null, frameloop: 'always',
  })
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
  const first = container.querySelector('input')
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

it('persists mute and reduced motion through the settings controls', () => {
  act(() => {
    root.render(createElement(PanelHost))
    useSession.getState().openPanel('settings')
  })
  const [mute, motion] = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))
  act(() => mute?.click())
  act(() => motion?.click())
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}')).toMatchObject({
    state: { settings: { muted: true, reducedMotion: true } },
  })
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
