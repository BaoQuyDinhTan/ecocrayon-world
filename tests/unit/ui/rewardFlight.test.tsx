// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { award } from '../../../src/game/rewards'
import { useGame } from '../../../src/game/store'
import { RewardFlight } from '../../../src/ui/common/RewardFlight'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  useGame.getState().reset()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  useGame.getState().reset()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('renders the reward token when the box arrives and removes it on the timer', async () => {
  await act(async () => root.render(<RewardFlight />))
  expect(container.querySelector('.reward-flight')).toBeNull()

  await act(async () => {
    useGame.setState((store) => ({
      state: award(store.state, 'item.crayonbox'),
    }))
  })
  expect(container.querySelector('.reward-flight')).not.toBeNull()

  await act(async () => { vi.advanceTimersByTime(1_900) })
  expect(container.querySelector('.reward-flight')).toBeNull()
})

it('does not show the token when reduced motion is enabled', async () => {
  const base = initialSave()
  useGame.setState({ state: { ...base, settings: { ...base.settings, reducedMotion: true } } })
  await act(async () => root.render(<RewardFlight />))
  await act(async () => {
    useGame.setState((store) => ({
      state: award(store.state, 'item.crayonbox'),
    }))
  })
  expect(useGame.getState().state.inventory.crayonBoxes).toBe(1)
  expect(container.querySelector('.reward-flight')).toBeNull()
})
