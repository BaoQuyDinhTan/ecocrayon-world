// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PanelHost } from '../../../src/app/PanelHost'
import { COPY } from '../../../src/game/data/copy.vi'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState(), true)
  vi.unstubAllGlobals()
})

it('renders registry credits and marks them seen exactly once', async () => {
  useGame.setState({ state: initialSave() })
  useSession.getState().openPanel('credits')
  root = createRoot(container)
  await act(async () => root.render(<PanelHost />))

  const dialog = container.querySelector<HTMLElement>('[role="dialog"]')
  expect(dialog?.getAttribute('aria-labelledby')).toBeTruthy()
  expect(dialog?.textContent).toContain(COPY['credits.assets'])
  expect(dialog?.textContent).toContain('generated.player')
  expect(dialog?.textContent).toContain('PROJECT-OWNED-UNLICENSED')
  expect(useGame.getState().state.flags.creditsSeen).toBe(true)

  await act(async () => {
    useSession.getState().closePanel()
    useSession.getState().openPanel('credits')
  })
  expect(useGame.getState().state.flags.creditsSeen).toBe(true)
})
