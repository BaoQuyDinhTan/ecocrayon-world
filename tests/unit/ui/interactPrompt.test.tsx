// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { FactoryStepId, SaveState } from '../../../src/game/types'
import { InteractPrompt } from '../../../src/ui/hud/InteractPrompt'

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

function factorySave(steps: SaveState['progress']['factoryStepsDone']): SaveState {
  const base = initialSave()
  return {
    ...base,
    player: { name: 'Bin', preset: 0 },
    world: { ...base.world, sceneId: 'factory' },
    quest: { chapter: 'factory' },
    inventory: { ...base.inventory, carrots: steps.length === 0 ? 1 : 0 },
    progress: { ...base.progress, factoryStepsDone: steps },
    rewards: { ...base.rewards, awarded: ['item.carrot'] },
  }
}

async function showPrompt(
  steps: FactoryStepId[],
  nearby: 'door' | FactoryStepId,
  dryRunning = false,
) {
  act(() => {
    useGame.setState({ state: factorySave(steps) })
    useSession.setState({ nearbyFactory: nearby, factoryDryRunning: dryRunning })
  })
  await act(async () => root.render(<InteractPrompt />))
  return container.querySelector<HTMLElement>('.hud-interact-pill')
}

function expectKeycap(pill: HTMLElement | null) {
  expect(pill?.querySelector('kbd.hud-keycap')?.textContent).toBe(COPY['controls.key.interact'])
}

it('offers the E action for the current receive station', async () => {
  const pill = await showPrompt([], 'receive')

  expectKeycap(pill)
  expect(pill?.querySelector('svg.notebook-icon')).not.toBeNull()
  expect(pill?.textContent).toContain(COPY['factory.station.receive'])
  expect(pill?.textContent).toContain(COPY['factory.action.receive'])
  expect(pill?.textContent).not.toContain(COPY['factory.station.locked'])
})

it('offers the E action for wash once receive is done', async () => {
  const pill = await showPrompt(['receive'], 'wash')

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.wash'])
  expect(pill?.textContent).toContain(COPY['factory.action.wash'])
})

it('offers the E action for the current cut station', async () => {
  const pill = await showPrompt(['receive', 'wash'], 'cut')

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.cut'])
  expect(pill?.textContent).toContain(COPY['factory.action.cut'])
})

it('offers the E action for the current dry station while the bar is idle', async () => {
  const pill = await showPrompt(['receive', 'wash', 'cut'], 'dry')

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.dry'])
  expect(pill?.textContent).toContain(COPY['factory.action.dry'])
})

it('shows a running status without a keycap while the dry bar is filling', async () => {
  const pill = await showPrompt(['receive', 'wash', 'cut'], 'dry', true)

  expect(pill?.querySelector('kbd.hud-keycap')).toBeNull()
  expect(pill?.textContent).toContain(COPY['factory.station.dry'])
  expect(pill?.textContent).toContain(COPY['factory.progress.drying'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.dry'])
})

it('shows only the working status for a current station that is not wired yet', async () => {
  const pill = await showPrompt(['receive', 'wash', 'cut', 'dry'], 'grind')

  expect(pill?.querySelector('kbd.hud-keycap')).toBeNull()
  expect(pill?.textContent).toContain(COPY['factory.station.grind'])
  expect(pill?.textContent).toContain(COPY['factory.progress.current'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.grind'])
})

it('keeps the exact locked copy for a non-current station', async () => {
  const pill = await showPrompt([], 'dry')

  expect(pill?.querySelector('kbd.hud-keycap')).toBeNull()
  expect(pill?.textContent).toContain(COPY['factory.station.locked'])
  expect(pill?.textContent).not.toContain(COPY['factory.progress.current'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.dry'])
})

it('keeps the door prompt unchanged', async () => {
  const pill = await showPrompt([], 'door')

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['prompt.factory.exit'])
})
