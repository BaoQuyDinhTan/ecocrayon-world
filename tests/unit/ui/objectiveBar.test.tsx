// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { objectiveFor } from '../../../src/game/advance'
import { COPY } from '../../../src/game/data/copy.vi'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import { ObjectiveBar } from '../../../src/ui/hud/ObjectiveBar'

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
  vi.unstubAllGlobals()
})

async function renderBar(): Promise<HTMLElement> {
  await act(async () => root.render(<ObjectiveBar />))
  const bar = container.querySelector<HTMLElement>('.hud-objective')
  if (!bar) throw new Error('Expected the objective bar')
  return bar
}

it('shows the quest objective with its live region in quest mode', async () => {
  const bar = await renderBar()

  expect(bar.getAttribute('aria-live')).toBe('polite')
  expect(bar.getAttribute('aria-atomic')).toBe('true')
  expect(bar.textContent).toContain(`${COPY['hud.objective']}:`)
  expect(bar.textContent).toContain(objectiveFor(useGame.getState().state).text)
})

it('shows the practice label instead of the objective in practice mode', async () => {
  act(() => useSession.setState({ mode: 'practice' }))
  const bar = await renderBar()

  expect(bar.getAttribute('aria-live')).toBe('polite')
  expect(bar.getAttribute('aria-atomic')).toBe('true')
  expect(bar.textContent).toBe(COPY['practice.header'])
  expect(bar.textContent).not.toContain(COPY['hud.objective'])
  expect(bar.textContent).not.toContain(objectiveFor(useGame.getState().state).text)
})
