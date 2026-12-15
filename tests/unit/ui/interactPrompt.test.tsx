// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { FACTORY_COLOURS } from '../../../src/game/data/factoryProcess'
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
  factoryColour: string | null = null,
) {
  act(() => {
    useGame.setState({ state: factorySave(steps) })
    useSession.setState({ nearbyFactory: nearby, factoryDryRunning: dryRunning, factoryColour })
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
  expect(pill?.querySelector('svg[data-icon="tray"]')).not.toBeNull()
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

it('offers the E action for the current pour station', async () => {
  const pill = await showPrompt(
    ['receive', 'wash', 'cut', 'dry', 'grind', 'mix'],
    'pour',
  )

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.pour'])
  expect(pill?.textContent).toContain(COPY['factory.action.pour'])
  expect(pill?.textContent).not.toContain(COPY['factory.progress.current'])
})

it('offers the E action for the current pack station', async () => {
  const pill = await showPrompt(
    ['receive', 'wash', 'cut', 'dry', 'grind', 'mix', 'pour'],
    'pack',
  )

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.pack'])
  expect(pill?.textContent).toContain(COPY['factory.action.pack'])
  expect(pill?.textContent).not.toContain(COPY['factory.progress.current'])
})

it('offers the E action for the current grind station', async () => {
  const pill = await showPrompt(['receive', 'wash', 'cut', 'dry'], 'grind')

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.grind'])
  expect(pill?.textContent).toContain(COPY['factory.action.grind'])
})

it('shows the choose-colour prompt with three pots and no E action for current mix', async () => {
  const pill = await showPrompt(
    ['receive', 'wash', 'cut', 'dry', 'grind'],
    'mix',
    false,
    null,
  )

  expect(pill?.textContent).toContain(COPY['factory.mix.choose'])
  for (const colour of FACTORY_COLOURS) {
    expect(pill?.textContent).toContain(COPY[colour.nameKey])
  }
  const keys = Array.from(pill?.querySelectorAll('kbd') ?? []).map((key) => key.textContent)
  expect(keys).toEqual(['1', '2', '3'])
  expect(keys).not.toContain(COPY['controls.key.interact'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.mix'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.mixReady'])
})

it('offers the mix-ready E action for current mix once a colour is selected', async () => {
  const pill = await showPrompt(
    ['receive', 'wash', 'cut', 'dry', 'grind'],
    'mix',
    false,
    '#F58220',
  )

  expectKeycap(pill)
  expect(pill?.textContent).toContain(COPY['factory.station.mix'])
  expect(pill?.textContent).toContain(COPY['factory.action.mixReady'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.mix'])
  expect(pill?.textContent).not.toContain(COPY['factory.mix.choose'])
  expect(pill?.getAttribute('data-mix-choose')).toBeNull()
  const keys = Array.from(pill?.querySelectorAll('kbd') ?? []).map((key) => key.textContent)
  expect(keys).toEqual([COPY['controls.key.interact']])
})

it('switches from the choose prompt to the mix-ready action after a colour is selected', async () => {
  const steps: FactoryStepId[] = ['receive', 'wash', 'cut', 'dry', 'grind']
  const choosing = await showPrompt(steps, 'mix', false, null)
  expect(choosing?.textContent).toContain(COPY['factory.mix.choose'])
  expect(choosing?.textContent).not.toContain(COPY['factory.action.mixReady'])

  const ready = await showPrompt(steps, 'mix', false, '#F58220')
  expect(ready?.textContent).toContain(COPY['factory.action.mixReady'])
  expect(ready?.textContent).not.toContain(COPY['factory.mix.choose'])
})

it('keeps the exact locked copy for a non-current mix station with a colour', async () => {
  const pill = await showPrompt([], 'mix', false, '#F58220')

  expect(pill?.querySelector('kbd.hud-keycap')).toBeNull()
  expect(pill?.textContent).toContain(COPY['factory.station.locked'])
  expect(pill?.textContent).not.toContain(COPY['factory.progress.current'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.mix'])
  expect(pill?.textContent).not.toContain(COPY['factory.action.mixReady'])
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
