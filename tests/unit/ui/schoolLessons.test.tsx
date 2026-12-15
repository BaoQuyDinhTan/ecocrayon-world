// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
import { COPY } from '../../../src/game/data/copy.vi'
import { LESSONS, type ColorLesson } from '../../../src/game/data/lessons'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import { ColorMatch } from '../../../src/ui/zones/school/ColorMatch'

const COLOR_LESSON = LESSONS.find((lesson): lesson is ColorLesson => lesson.kind === 'color')!

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function carrotFill(): string | null {
  return container.querySelector('.carrot-art path')?.getAttribute('fill') ?? null
}

function buttonByText(scope: ParentNode, text: string): HTMLButtonElement {
  const button = Array.from(scope.querySelectorAll<HTMLButtonElement>('button'))
    .find((candidate) => candidate.textContent?.trim() === text || candidate.getAttribute('aria-label') === text)
  if (!button) throw new Error(`Missing button ${text}`)
  return button
}

it('fills a wrong colour briefly, returns to the outline, and reveals the face only when correct', async () => {
  vi.useFakeTimers()
  const onAnswer = vi.fn()
  await act(async () => root.render(
    <ColorMatch lesson={COLOR_LESSON} done={false} onAnswer={onAnswer} reducedMotion={false} />,
  ))
  expect(carrotFill()).toBe('#f1e3c6')
  expect(container.querySelectorAll('.carrot-art circle')).toHaveLength(0)

  const purple = buttonByText(container, COPY['lesson.color.purple'])
  act(() => purple.click())
  expect(onAnswer).toHaveBeenCalledWith('purple')
  expect(purple.getAttribute('aria-pressed')).toBe('true')
  expect(carrotFill()).toBe('#7E57C2')

  act(() => { vi.advanceTimersByTime(520) })
  expect(purple.getAttribute('aria-pressed')).toBe('false')
  expect(carrotFill()).toBe('#f1e3c6')

  const orange = buttonByText(container, COPY['lesson.color.orange'])
  act(() => orange.click())
  expect(onAnswer).toHaveBeenLastCalledWith('orange')
  expect(carrotFill()).toBe('#F58220')
  expect(orange.getAttribute('aria-pressed')).toBe('true')

  await act(async () => root.render(
    <ColorMatch lesson={COLOR_LESSON} done onAnswer={onAnswer} reducedMotion={false} />,
  ))
  expect(container.querySelectorAll('.carrot-art circle')).toHaveLength(4)
  expect(orange.disabled).toBe(true)
})

it('snaps a wrong colour straight back to the outline under reduced motion', async () => {
  const onAnswer = vi.fn()
  await act(async () => root.render(
    <ColorMatch lesson={COLOR_LESSON} done={false} onAnswer={onAnswer} reducedMotion />,
  ))
  const green = buttonByText(container, COPY['lesson.color.green'])
  act(() => green.click())
  expect(onAnswer).toHaveBeenCalledWith('green')
  expect(green.getAttribute('aria-pressed')).toBe('false')
  expect(carrotFill()).toBe('#f1e3c6')
})

it('moves focus to each new lesson heading and to the completion status', async () => {
  const save = {
    ...initialSave(),
    player: { name: 'Bin', preset: 0 as const },
    quest: { chapter: 'school' as const },
  }
  useGame.setState({ state: save })
  useSession.getState().openPanel('school')
  await act(async () => root.render(<PanelHost />))
  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')!
  const headingText = () => dialog.querySelector('.lesson-stage-card h3')?.textContent

  expect(headingText()).toBe(COPY['lesson.name.prompt'])
  expect(document.activeElement).toBe(dialog.querySelector('.lesson-stage-card h3'))

  act(() => buttonByText(dialog, COPY['lesson.name.carrot']).click())
  act(() => buttonByText(dialog, COPY['school.next']).click())
  expect(headingText()).toBe(COPY['lesson.color.prompt'])
  expect(document.activeElement).toBe(dialog.querySelector('.lesson-stage-card h3'))

  act(() => buttonByText(dialog, COPY['lesson.color.orange']).click())
  act(() => buttonByText(dialog, COPY['school.next']).click())
  expect(headingText()).toBe(COPY['lesson.shape.prompt'])
  expect(document.activeElement).toBe(dialog.querySelector('.lesson-stage-card h3'))

  act(() => buttonByText(dialog, COPY['lesson.shape.carrot']).click())
  act(() => buttonByText(dialog, COPY['school.finish']).click())
  const complete = dialog.querySelector<HTMLElement>('.school-complete')
  expect(complete).not.toBeNull()
  expect(document.activeElement).toBe(complete)
  expect(complete?.getAttribute('role')).toBe('status')
  expect(complete?.getAttribute('aria-live')).toBe('polite')
})
