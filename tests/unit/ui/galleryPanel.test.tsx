// @vitest-environment jsdom
import { act, StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
import { COPY } from '../../../src/game/data/copy.vi'
import { PAINTING_KEY } from '../../../src/game/paintings'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { PanelId, SaveState } from '../../../src/game/types'
import {
  COMPLETED_AT,
  COMPLETED_TITLE,
  completedSave,
  galleryReadySave,
} from '../../fixtures/saves'

let container: HTMLDivElement
let root: Root | undefined

const SAVE_KEY = 'ecocrayon-save'

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  container.remove()
  useSession.setState(useSession.getInitialState(), true)
  useGame.getState().reset()
  localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function renderPanel(
  save: SaveState,
  panel: PanelId,
  { practice = false, strict = false }: { practice?: boolean; strict?: boolean } = {},
) {
  if (root) {
    await act(async () => root?.unmount())
    root = undefined
  }
  useGame.setState({ state: save })
  if (practice) {
    useSession.getState().enterPractice(save, 'gallery', {
      sceneId: 'village',
      position: { x: -10, y: 0, z: -3 },
    })
  }
  useSession.getState().openPanel(panel)
  root = createRoot(container)
  await act(async () => root?.render(strict ? <StrictMode><PanelHost /></StrictMode> : <PanelHost />))
  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error(`Expected the ${panel} dialog`)
  return dialog
}

async function rerender() {
  root?.unmount()
  root = createRoot(container)
  await act(async () => root?.render(<PanelHost />))
  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error('Expected a dialog after rerender')
  return dialog
}

function findButton(scope: HTMLElement, label: string): HTMLButtonElement {
  const button = Array.from(scope.querySelectorAll<HTMLButtonElement>('button'))
    .find((element) => element.textContent === label || element.getAttribute('aria-label') === label)
  if (!button) throw new Error(`Expected a button labelled ${label}`)
  return button
}

function hasButton(scope: HTMLElement, label: string): boolean {
  return Array.from(scope.querySelectorAll('button'))
    .some((element) => element.textContent === label || element.getAttribute('aria-label') === label)
}

function dialogTitle(dialog: HTMLElement | null): string | null {
  const id = dialog?.getAttribute('aria-labelledby') ?? ''
  return document.getElementById(id)?.textContent ?? null
}

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function expectedDate(at: number): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(at))
}

it('renders three frames with the player painting centred and captioned', async () => {
  const dialog = await renderPanel(galleryReadySave(), 'gallery')

  const frames = dialog.querySelectorAll('figure')
  expect(frames).toHaveLength(3)
  expect(dialog.querySelectorAll('figcaption')).toHaveLength(3)
  expect(dialog.textContent).toContain(COPY['gallery.wall'])
  expect(dialog.textContent).toContain(COPY['gallery.samples'])
  expect(dialog.textContent).toContain(COPY['gallery.sample.sun'])
  expect(dialog.textContent).toContain(COPY['gallery.sample.leaf'])
  expect(Array.from(dialog.querySelectorAll('.gallery-ribbon:not(.gallery-ribbon-player)')).map((label) => label.textContent))
    .toEqual([COPY['gallery.samples'], COPY['gallery.samples']])

  const playerFrame = dialog.querySelector('.gallery-frame-player')
  if (!(playerFrame instanceof HTMLElement)) throw new Error('Expected the player frame')
  expect(playerFrame.querySelectorAll('figure')).toHaveLength(0)
  expect(playerFrame.textContent).toContain(COPY['gallery.playerLabel'])
  expect(playerFrame.textContent).toContain('Tranh hai')
  expect(playerFrame.textContent).not.toContain(COPY['gallery.samples'])
  expect(playerFrame.querySelector('figcaption')).not.toBeNull()

  const title = dialog.querySelector<HTMLInputElement>('input')
  expect(title?.value).toBe('Tranh hai')
  expect(title?.maxLength).toBe(24)
  expect(title?.getAttribute('aria-invalid')).toBeNull()
  expect(title?.getAttribute('aria-describedby')?.split(' ')).toHaveLength(1)
})

it('uses the paper placeholder for a missing or corrupt painting image', async () => {
  localStorage.setItem(PAINTING_KEY, JSON.stringify({ 'painting-2': 'not-a-webp' }))
  const dialog = await renderPanel(galleryReadySave(), 'gallery')

  const playerFrame = dialog.querySelector('.gallery-frame-player')
  if (!(playerFrame instanceof HTMLElement)) throw new Error('Expected the player frame')
  expect(playerFrame.querySelector('img')).toBeNull()
  expect(playerFrame.querySelector('.gallery-placeholder svg')).not.toBeNull()
})

it('disables hang in practice with the exact practice label', async () => {
  const dialog = await renderPanel(completedSave(), 'gallery', { practice: true })
  const hang = findButton(dialog, COPY['gallery.practiceHang'])

  expect(hang.textContent).toBe('Luyện tập — không treo')
  expect(hang.disabled).toBe(true)
  const input = dialog.querySelector<HTMLInputElement>('input')
  expect(input?.readOnly).toBe(true)
})

it('marks the practice certificate seen without touching the durable save', async () => {
  const durable = completedSave()
  const dialog = await renderPanel(durable, 'gallery', { practice: true })
  const storedBefore = localStorage.getItem(SAVE_KEY)

  act(() => findButton(dialog, COPY['gallery.viewCertificate']).click())
  await act(async () => {})

  expect(dialogTitle(container.querySelector('[role="dialog"]'))).toBe(COPY['certificate.title'])
  const practice = useSession.getState().practice
  expect(practice?.flags.certificateSeen).toBe(true)
  expect(practice?.flags.certificateAt).toBe(COMPLETED_AT)
  expect(useGame.getState().state.flags.certificateSeen).toBe(false)
  expect(useGame.getState().state).toEqual(durable)
  expect(localStorage.getItem(SAVE_KEY)).toBe(storedBefore)

  act(() => { useSession.getState().exitPractice() })

  expect(useSession.getState().mode).toBe('quest')
  expect(useSession.getState().practice).toBeNull()
  expect(useGame.getState().state).toEqual(durable)
  expect(localStorage.getItem(SAVE_KEY)).toBe(storedBefore)
})

it('keeps the save unchanged for a blank or whitespace title', async () => {
  const before = galleryReadySave()
  const dialog = await renderPanel(before, 'gallery')
  const input = dialog.querySelector<HTMLInputElement>('input')
  if (!input) throw new Error('Expected the title field')

  act(() => setInputValue(input, '   '))
  const hang = findButton(dialog, COPY['gallery.hang'])
  expect(hang.disabled).toBe(true)
  const emptyHint = Array.from(dialog.querySelectorAll('.gallery-hint'))
    .find((hint) => hint.textContent === COPY['gallery.titleEmpty'])
  expect(emptyHint).not.toBeUndefined()
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(emptyHint?.id)
  act(() => hang.click())

  expect(useGame.getState().state).toEqual(before)
  expect(JSON.parse(localStorage.getItem(SAVE_KEY) ?? '{}').state).toEqual(before)
  expect(dialog.querySelector('input')).not.toBeNull()
  expect(dialog.textContent).not.toContain(COPY['gallery.hung'])
})

it('hangs the newest painting through the event router and shows the hung state', async () => {
  const before = galleryReadySave()
  const dialog = await renderPanel(before, 'gallery')
  const input = dialog.querySelector<HTMLInputElement>('input')
  if (!input) throw new Error('Expected the title field')

  act(() => setInputValue(input, `  ${COMPLETED_TITLE}  `))
  act(() => findButton(dialog, COPY['gallery.hang']).click())

  const state = useGame.getState().state
  expect(state.quest.chapter).toBe('complete')
  expect(state.rewards.stars).toBe(18)
  expect(state.rewards.badges).toContain('master')
  expect(state.rewards.awarded).toContain('badge.master')
  expect(state.rewards.awarded).toContain('cert.maker')
  expect(Number.isFinite(state.flags.certificateAt)).toBe(true)
  expect(state.paintings.at(-1)?.title).toBe(COMPLETED_TITLE)
  expect(state.paintings[0]?.title).toBe('Tranh một')
  expect(localStorage.getItem(SAVE_KEY)).not.toContain('data:image')

  expect(dialog.querySelector('input')).toBeNull()
  expect(dialog.textContent).toContain(COPY['gallery.hung'])
  expect(dialog.querySelector('.star-burst')).not.toBeNull()
  expect(document.activeElement).toBe(dialog.querySelector('.gallery-status'))
  expect(hasButton(dialog, COPY['gallery.hang'])).toBe(false)
  expect(hasButton(dialog, COPY['gallery.viewCertificate'])).toBe(true)
  expect(hasButton(dialog, COPY['gallery.viewAchievements'])).toBe(true)

  const reopened = await rerender()
  expect(reopened.querySelector('input')).toBeNull()
  expect(reopened.textContent).toContain(COPY['gallery.hung'])
  expect(reopened.querySelector('.star-burst')).toBeNull()
  expect(hasButton(reopened, COPY['gallery.viewCertificate'])).toBe(true)
})

it('keeps the form and shows no success when the hang event is rejected', async () => {
  const before: SaveState = { ...galleryReadySave(), quest: { chapter: 'studio' } }
  const dialog = await renderPanel(before, 'gallery')
  const input = dialog.querySelector<HTMLInputElement>('input')
  if (!input) throw new Error('Expected the title field')

  act(() => setInputValue(input, COMPLETED_TITLE))
  act(() => findButton(dialog, COPY['gallery.hang']).click())

  expect(useGame.getState().state).toEqual(before)
  expect(dialog.querySelector('input')).not.toBeNull()
  expect(dialog.textContent).not.toContain(COPY['gallery.hung'])
  expect(dialog.querySelector('.star-burst')).toBeNull()
})

it('marks the certificate seen once under StrictMode and shows its dated details', async () => {
  const save = completedSave()
  useGame.setState({ state: save })
  const original = Storage.prototype.setItem
  const writes: string[] = []
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
    if (key === SAVE_KEY) writes.push(value)
    original.call(Storage.prototype, key, value)
  })

  const dialog = await renderPanel(save, 'certificate', { strict: true })

  expect(dialog.textContent).toContain(COPY['certificate.awardedTo'])
  expect(dialog.textContent).toContain('Bin')
  expect(dialog.textContent).toContain(COPY['certificate.body'])
  expect(dialog.textContent).not.toContain(COMPLETED_TITLE)
  const time = dialog.querySelector('time')
  expect(time?.getAttribute('datetime')).toBe(new Date(COMPLETED_AT).toISOString())
  expect(time?.textContent).toBe(expectedDate(COMPLETED_AT))
  expect(useGame.getState().state.flags.certificateSeen).toBe(true)
  expect(useGame.getState().state.flags.certificateAt).toBe(COMPLETED_AT)
  const seenWrites = () => writes.filter((raw) => JSON.parse(raw).state.flags.certificateSeen === true)
  expect(seenWrites()).toHaveLength(1)

  await act(async () => root?.unmount())
  root = createRoot(container)
  useSession.getState().openPanel('certificate')
  await act(async () => root?.render(<PanelHost />))
  expect(useGame.getState().state.flags.certificateSeen).toBe(true)
  expect(useGame.getState().state.flags.certificateAt).toBe(COMPLETED_AT)
  expect(seenWrites()).toHaveLength(1)
})

it('shows the friendly not-ready certificate state without a date', async () => {
  const dialog = await renderPanel(galleryReadySave(), 'certificate')

  expect(dialog.textContent).toContain(COPY['certificate.notReady'])
  expect(dialog.querySelector('time')).toBeNull()
  expect(findButton(dialog, COPY['panel.close'])).toBeTruthy()
  expect(useGame.getState().state.flags.certificateSeen).toBe(false)
})

it('lists five badges with earned and locked text plus a certificate action when earned', async () => {
  const ready = await renderPanel(galleryReadySave(), 'achievements')
  const readyItems = ready.querySelectorAll('li')
  expect(readyItems).toHaveLength(5)
  expect(ready.textContent).toContain(COPY['achievements.summary'])
  expect(ready.textContent).toContain('4/5')
  expect(Array.from(readyItems).filter((item) => item.textContent?.includes(COPY['achievements.earned']))).toHaveLength(4)
  expect(Array.from(readyItems).filter((item) => item.textContent?.includes(COPY['achievements.locked']))).toHaveLength(1)
  expect(hasButton(ready, COPY['achievements.viewCertificate'])).toBe(false)

  const completed = await renderPanel(completedSave(), 'achievements')
  const completedItems = completed.querySelectorAll('li')
  expect(completedItems).toHaveLength(5)
  expect(completed.textContent).toContain('5/5')
  expect(Array.from(completedItems).filter((item) => item.textContent?.includes(COPY['achievements.earned']))).toHaveLength(5)
  expect(hasButton(completed, COPY['achievements.viewCertificate'])).toBe(true)
})

it('opens achievements and the earned certificate from the pause menu', async () => {
  const pause = await renderPanel(completedSave(), 'pause')
  expect(findButton(pause, COPY['pause.resume'])).toBeTruthy()
  expect(findButton(pause, COPY['pause.achievements'])).toBeTruthy()

  act(() => findButton(pause, COPY['pause.achievements']).click())
  await act(async () => {})
  expect(dialogTitle(container.querySelector('[role="dialog"]'))).toBe(COPY['achievements.title'])

  act(() => findButton(container as HTMLElement, COPY['panel.close']).click())
  await act(async () => {})
  expect(container.querySelector('[role="dialog"]')).toBeNull()

  useSession.getState().openPanel('pause')
  await act(async () => {})
  const reopened = container.querySelector<HTMLElement>('[role="dialog"]')
  if (!reopened) throw new Error('Expected the pause dialog')
  act(() => findButton(reopened, COPY['pause.certificate']).click())
  await act(async () => {})
  expect(dialogTitle(container.querySelector('[role="dialog"]'))).toBe(COPY['certificate.title'])
})
