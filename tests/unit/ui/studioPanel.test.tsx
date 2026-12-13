// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
import { COPY } from '../../../src/game/data/copy.vi'
import { PAINTING_KEY } from '../../../src/game/paintings'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { SaveState } from '../../../src/game/types'
import { packedFactorySave } from '../../fixtures/saves'

let container: HTMLDivElement
let root: Root | undefined

function webpDataUrl(bytes: number): string {
  const padding = (3 - (bytes % 3)) % 3
  const chars = Math.ceil(bytes / 3) * 4 - padding
  return `data:image/webp;base64,${'A'.repeat(chars)}${'='.repeat(padding)}`
}

function fakeContext(): CanvasRenderingContext2D {
  return {
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    lineCap: 'butt',
    lineJoin: 'miter',
    strokeStyle: '#000000',
    fillStyle: '#000000',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => fakeContext())
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockImplementation(() => webpDataUrl(1_200))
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

async function renderPanel(save: SaveState, practice = false) {
  useGame.setState({ state: save })
  if (practice) {
    useSession.getState().enterPractice(save, 'studio', {
      sceneId: 'village',
      position: { x: 0, y: 0, z: 0 },
    })
  }
  useSession.getState().openPanel('studio')
  root = createRoot(container)
  await act(async () => root?.render(<PanelHost />))
  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error('Expected the studio dialog')
  return dialog
}

function findButton(scope: HTMLElement, label: string): HTMLButtonElement {
  const button = Array.from(scope.querySelectorAll<HTMLButtonElement>('button'))
    .find((element) => element.textContent === label || element.getAttribute('aria-label') === label)
  if (!button) throw new Error(`Expected a button labelled ${label}`)
  return button
}

function press(target: Element, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  act(() => target.dispatchEvent(event))
  return event.defaultPrevented
}

it('registers the studio panel with a labelled canvas, eight swatches and keyboard tools', async () => {
  const dialog = await renderPanel(packedFactorySave())

  const heading = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
  expect(heading?.textContent).toBe(COPY['studio.title'])
  const canvas = dialog.querySelector('canvas')
  expect(canvas?.getAttribute('aria-label')).toBe(COPY['studio.canvas'])
  expect(canvas?.tabIndex).toBe(0)

  const labels = Array.from(dialog.querySelectorAll('button'))
    .map((button) => button.getAttribute('aria-label'))
  const palette = dialog.querySelector(`[role="group"][aria-label="${COPY['studio.palette']}"]`)
  expect(palette?.querySelectorAll('button')).toHaveLength(8)
  for (const key of [
    'studio.colour.leaf', 'studio.colour.leafDark', 'studio.colour.sun', 'studio.colour.carrot',
    'studio.colour.sky', 'studio.colour.skyDeep', 'studio.colour.ink', 'studio.colour.red',
  ] as const) {
    expect(labels).toContain(COPY[key])
  }
  for (const key of ['studio.brush.small', 'studio.brush.medium', 'studio.brush.large', 'studio.eraser'] as const) {
    expect(labels).toContain(COPY[key])
  }
  expect(dialog.textContent).toContain(COPY['studio.keyboardHelp'])
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.empty'])
})

it('saves a keyboard stamp to the companion key and advances the gallery once', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  expect(press(canvas, ' ')).toBe(true)
  const save = findButton(dialog, COPY['studio.save'])
  expect(save.disabled).toBe(false)

  act(() => save.click())

  const images = JSON.parse(localStorage.getItem(PAINTING_KEY) ?? '{}') as Record<string, string>
  expect(Object.values(images)).toEqual([webpDataUrl(1_200)])
  const state = useGame.getState().state
  expect(state.paintings).toHaveLength(1)
  expect(JSON.stringify(state)).not.toContain('data:image')
  expect(state.quest.chapter).toBe('gallery')
  expect(state.world.unlockedZones).toContain('gallery')
  expect(state.rewards.badges).toContain('artist')
  expect(JSON.parse(localStorage.getItem('ecocrayon-save') ?? '{}').state.paintings).toEqual(state.paintings)
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.saved'])

  // A new completed keyboard stroke re-enables the unchanged-until-then save.
  expect(press(canvas, 'ArrowRight')).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(false)
})

it('keeps the sketch and shows the exact message when the image write fails', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')
  expect(press(canvas, ' ')).toBe(true)

  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  act(() => findButton(dialog, COPY['studio.save']).click())

  expect(dialog.textContent).toContain('Không lưu được tranh, thử lại nhé!')
  expect(dialog.textContent).not.toContain(COPY['studio.saved'])
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(false)
  expect(useGame.getState().state.paintings).toEqual([])
  expect(useGame.getState().state.quest.chapter).toBe('studio')
  expect(localStorage.getItem(PAINTING_KEY)).toBeNull()
})

it('re-enables save after undo and disables it again when the canvas is cleared', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  expect(press(canvas, ' ')).toBe(true)
  expect(press(canvas, 'ArrowRight')).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  act(() => findButton(dialog, COPY['studio.save']).click())
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(true)

  act(() => findButton(dialog, COPY['studio.undo']).click())
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(false)

  act(() => findButton(dialog, COPY['studio.clear']).click())
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.empty'])
})

it('keeps only two image payloads and prunes the oldest when a third painting is saved', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  function saveStamp() {
    expect(press(canvas!, 'ArrowRight')).toBe(true)
    expect(press(canvas!, ' ')).toBe(true)
    act(() => findButton(dialog, COPY['studio.save']).click())
  }

  saveStamp()
  const firstId = useGame.getState().state.paintings[0]?.id
  saveStamp()
  saveStamp()

  const paintings = useGame.getState().state.paintings
  expect(paintings).toHaveLength(2)
  expect(paintings.map((painting) => painting.id)).not.toContain(firstId)
  const images = JSON.parse(localStorage.getItem(PAINTING_KEY) ?? '{}') as Record<string, string>
  expect(Object.keys(images).sort()).toEqual(paintings.map((painting) => painting.id).sort())
})

it('allows drawing in practice but disables save with the exact label and writes nothing', async () => {
  const durable = packedFactorySave()
  const dialog = await renderPanel(durable, true)
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  const save = findButton(dialog, COPY['studio.practiceSave'])
  expect(save.textContent).toBe('Luyện tập — không lưu')
  expect(save.disabled).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  expect(save.disabled).toBe(true)

  act(() => findButton(dialog, COPY['practice.exit']).click())

  expect(useSession.getState().mode).toBe('quest')
  expect(useSession.getState().practice).toBeNull()
  expect(useGame.getState().state).toEqual(durable)
  expect(localStorage.getItem(PAINTING_KEY)).toBeNull()
})
