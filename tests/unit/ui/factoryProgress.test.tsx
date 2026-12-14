// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { FACTORY_STEPS } from '../../../src/game/data/factoryProcess'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import type { SaveState } from '../../../src/game/types'
import { ProgressDots } from '../../../src/ui/common/ProgressDots'
import { FACTORY_STATION_ICONS } from '../../../src/ui/common/factoryIcons'
import { FactoryProgress } from '../../../src/ui/hud/FactoryProgress'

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
    inventory: { ...base.inventory, carrots: 0 },
    progress: { ...base.progress, factoryStepsDone: steps },
    rewards: { ...base.rewards, awarded: ['item.carrot'] },
  }
}

it('renders eight dots with one current step and copy text alternatives', async () => {
  const labels = FACTORY_STEPS.map(({ stationKey }) => COPY[stationKey])
  await act(async () => root.render(
    <ProgressDots
      total={8}
      completed={3}
      currentIndex={3}
      label={COPY['factory.progress.label']}
      labels={labels}
    />,
  ))

  const items = Array.from(container.querySelectorAll<HTMLLIElement>('li.progress-dot'))
  expect(items).toHaveLength(8)
  expect(items.map((item) => item.dataset.state)).toEqual([
    'done', 'done', 'done', 'current', 'upcoming', 'upcoming', 'upcoming', 'upcoming',
  ])
  expect(items.filter((item) => item.dataset.state === 'current')).toHaveLength(1)
  expect(items[3]?.getAttribute('aria-current')).toBe('step')
  expect(items[0]?.textContent).toContain(labels[0] ?? '')
  expect(items[3]?.textContent).toContain(COPY['factory.progress.current'])
  expect(items[4]?.textContent).toContain(COPY['factory.station.locked'])
  expect(container.querySelector('ol')?.getAttribute('aria-label')).toBe(COPY['factory.progress.label'])
})

it('shows the eight-dot progress overlay only while the factory is active', async () => {
  await act(async () => root.render(<FactoryProgress />))
  expect(container.querySelector('.hud-factory-progress')).toBeNull()

  act(() => useGame.setState({ state: factorySave(['receive', 'wash']) }))

  const overlay = container.querySelector('.hud-factory-progress')
  expect(overlay).not.toBeNull()
  expect(overlay?.textContent).toContain(`2/8 ${COPY['factory.progress.unit']}`)
  const items = Array.from(overlay?.querySelectorAll<HTMLLIElement>('li.factory-rail-row') ?? [])
  expect(items).toHaveLength(8)
  expect(items.filter((item) => item.dataset.state === 'current')).toHaveLength(1)
  expect(items[2]?.dataset.state).toBe('current')
  expect(items[2]?.textContent).toContain(COPY['factory.station.cut'])
  for (const [index, step] of FACTORY_STEPS.entries()) {
    expect(items[index]?.querySelector('svg[data-icon]')?.getAttribute('data-icon'))
      .toBe(FACTORY_STATION_ICONS[step.id])
  }
  expect(overlay?.getAttribute('aria-label')).toBe(COPY['factory.progress.label'])
  const list = overlay?.querySelector('ol')
  expect(list?.getAttribute('aria-label')).toBe(COPY['factory.progress.steps'])
  expect(list?.getAttribute('aria-label')).not.toBe(COPY['factory.progress.label'])

  act(() => useGame.setState({ state: initialSave() }))
  expect(container.querySelector('.hud-factory-progress')).toBeNull()
})

it('teaches the current station inside the single polite progress live region', async () => {
  await act(async () => root.render(<FactoryProgress />))
  act(() => useGame.setState({ state: factorySave(['receive', 'wash']) }))

  const line = container.querySelector('.hud-factory-education')
  expect(line?.textContent).toBe(COPY['factory.education.cut'])
  // The chip is the one polite live region; nesting a second one would repeat
  // the count, dot labels, and lesson sentence on every step change.
  expect(line?.hasAttribute('aria-live')).toBe(false)
  expect(container.querySelectorAll('[aria-live]')).toHaveLength(1)
  const chip = container.querySelector('.hud-factory-progress')
  expect(chip?.getAttribute('aria-live')).toBe('polite')
  expect(chip?.getAttribute('aria-atomic')).toBe('true')
  expect(chip?.contains(line)).toBe(true)

  act(() => useGame.setState({ state: factorySave(['receive', 'wash', 'cut']) }))
  expect(container.querySelector('.hud-factory-education')?.textContent)
    .toBe(COPY['factory.education.dry'])

  act(() => useGame.setState({ state: factorySave([...FACTORY_STEPS.map(({ id }) => id)]) }))
  expect(container.querySelector('.hud-factory-education')).toBeNull()
})
