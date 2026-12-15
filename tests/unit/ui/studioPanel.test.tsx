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

const PAPER_RGB = [0xff, 0xf8, 0xe7] as const
const PAPER = '#FFF8E7'

/**
 * A stubbed 2D context that models the only raster facts the panel inspects:
 * whether a non-paper stroke/fill ever touched it. `blank` forces the all-paper
 * result so the raster guard can be exercised even with visible stroke data.
 */
function fakeContext({ blank = false }: { blank?: boolean } = {}): CanvasRenderingContext2D {
  const state = {
    painted: false,
    strokeStyle: '#000000',
    fillStyle: '#000000',
  }
  return {
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(() => {
      if (state.strokeStyle.toLowerCase() !== PAPER.toLowerCase()) state.painted = true
    }),
    arc: vi.fn(),
    fill: vi.fn(() => {
      if (state.fillStyle.toLowerCase() !== PAPER.toLowerCase()) state.painted = true
    }),
    getImageData: vi.fn((_x: number, _y: number, width: number, height: number) => {
      const data = new Uint8ClampedArray(width * height * 4)
      for (let i = 0; i < data.length; i += 4) {
        data[i] = PAPER_RGB[0]
        data[i + 1] = PAPER_RGB[1]
        data[i + 2] = PAPER_RGB[2]
        data[i + 3] = 255
      }
      if (state.painted && !blank) {
        data[0] = 0x2e
        data[1] = 0x3a
        data[2] = 0x2f
      }
      return { data, width, height } as ImageData
    }),
    get lineCap() { return 'butt' },
    set lineCap(_value: CanvasLineCap) {},
    get lineJoin() { return 'miter' },
    set lineJoin(_value: CanvasLineJoin) {},
    get strokeStyle() { return state.strokeStyle },
    set strokeStyle(value: string | CanvasGradient | CanvasPattern) {
      state.strokeStyle = String(value)
    },
    get fillStyle() { return state.fillStyle },
    set fillStyle(value: string | CanvasGradient | CanvasPattern) {
      state.fillStyle = String(value)
    },
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
  // Real canvases return the same context for every call; the panel renders
  // and then re-reads the export canvas, so cache one per element.
  const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(function (this: HTMLCanvasElement) {
      let context = contexts.get(this)
      if (context === undefined) {
        context = fakeContext()
        contexts.set(this, context)
      }
      return context
    })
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
  expect(dialog.querySelector('[data-icon="eraser"]')).not.toBeNull()
  expect(dialog.querySelector('[data-icon="bin"]')).not.toBeNull()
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

it('confirms Clear and can cancel without losing the sketch', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  expect(press(canvas, ' ')).toBe(true)
  const save = findButton(dialog, COPY['studio.save'])
  expect(save.disabled).toBe(false)

  act(() => findButton(dialog, COPY['studio.clear']).click())
  let modal = container.querySelector<HTMLElement>('[role="alertdialog"]')
  expect(modal).not.toBeNull()
  expect(modal?.getAttribute('aria-modal')).toBe('true')
  expect(modal?.textContent).toContain(COPY['studio.clearConfirm'])
  expect(modal?.textContent).toContain(COPY['studio.clearDescription'])
  expect(dialog.querySelector('.studio-workspace')?.hasAttribute('inert')).toBe(true)
  expect(document.activeElement).toBe(findButton(modal!, COPY['studio.clearCancel']))
  expect(press(modal!, 'Escape')).toBe(true)
  expect(container.querySelector('[role="alertdialog"]')).toBeNull()
  expect(container.querySelector('[role="dialog"]')).not.toBeNull()
  expect(document.activeElement?.hasAttribute('data-studio-clear')).toBe(true)
  expect(dialog.querySelector('.studio-workspace')?.hasAttribute('inert')).toBe(false)
  expect(save.disabled).toBe(false)
  act(() => findButton(dialog, COPY['studio.clear']).click())
  modal = container.querySelector<HTMLElement>('[role="alertdialog"]')
  act(() => findButton(modal!, COPY['studio.clearCancel']).click())
  expect(container.querySelector('[role="alertdialog"]')).toBeNull()
  expect(save.disabled).toBe(false)

  act(() => findButton(dialog, COPY['studio.clear']).click())
  act(() => findButton(dialog, COPY['studio.clearYes']).click())
  expect(save.disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.empty'])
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
  act(() => findButton(dialog, COPY['studio.clearYes']).click())
  expect(findButton(dialog, COPY['studio.save']).disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.empty'])
})

it('keeps the saved content signature so an undo to identical content cannot save or evict', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')
  const save = () => findButton(dialog, COPY['studio.save'])

  expect(press(canvas, ' ')).toBe(true)
  act(() => save().click())
  expect(press(canvas, 'ArrowRight')).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  act(() => save().click())

  const atCap = useGame.getState().state
  expect(atCap.paintings).toHaveLength(2)
  const ids = atCap.paintings.map((painting) => painting.id)
  const images = localStorage.getItem(PAINTING_KEY)

  // A new stroke undone back to the saved content leaves the revision changed
  // but the content identical.
  expect(press(canvas, 'ArrowRight')).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  act(() => findButton(dialog, COPY['studio.undo']).click())

  expect(save().disabled).toBe(true)
  act(() => save().click())
  const unchanged = useGame.getState().state
  expect(unchanged.paintings.map((painting) => painting.id)).toEqual(ids)
  expect(localStorage.getItem(PAINTING_KEY)).toBe(images)
  expect(unchanged.rewards.badges.filter((badge) => badge === 'artist')).toEqual(['artist'])

  // Genuinely new content re-enables Save.
  expect(press(canvas, 'ArrowRight')).toBe(true)
  expect(press(canvas, ' ')).toBe(true)
  expect(save().disabled).toBe(false)
})

it('disables save for eraser-only marks and writes nothing', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  act(() => findButton(dialog, COPY['studio.eraser']).click())
  expect(press(canvas, ' ')).toBe(true)

  const save = findButton(dialog, COPY['studio.save'])
  expect(save.disabled).toBe(true)
  expect(dialog.textContent).toContain(COPY['studio.empty'])
  expect(useGame.getState().state.paintings).toEqual([])
  expect(useGame.getState().state.quest.chapter).toBe('studio')
  expect(useGame.getState().state.rewards.badges).not.toContain('artist')
  expect(localStorage.getItem(PAINTING_KEY)).toBeNull()
})

it('refuses to save when the exported raster contains no ink', async () => {
  const dialog = await renderPanel(packedFactorySave())
  const canvas = dialog.querySelector('canvas')
  if (!canvas) throw new Error('Expected the studio canvas')

  expect(press(canvas, ' ')).toBe(true)
  const save = findButton(dialog, COPY['studio.save'])
  expect(save.disabled).toBe(false)

  // The stroke model still has visible ink, but the raster is all paper.
  vi.mocked(HTMLCanvasElement.prototype.getContext)
    .mockImplementation(() => fakeContext({ blank: true }))
  act(() => save.click())

  expect(dialog.textContent).toContain(COPY['studio.empty'])
  expect(dialog.textContent).not.toContain(COPY['studio.saved'])
  expect(HTMLCanvasElement.prototype.toDataURL).not.toHaveBeenCalled()
  expect(useGame.getState().state.paintings).toEqual([])
  expect(useGame.getState().state.quest.chapter).toBe('studio')
  expect(localStorage.getItem(PAINTING_KEY)).toBeNull()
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
