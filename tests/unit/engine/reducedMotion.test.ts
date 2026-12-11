// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { stepCameraDistance } from '../../../src/engine/camera/distanceStep'
import { useGame } from '../../../src/game/store'
import { useReducedMotion } from '../../../src/lib/useReducedMotion'

it('snaps zoom for system or saved reduced motion, reacts to system changes, and never saves them', () => {
  const media = new EventTarget()
  let systemReduced = true
  Object.defineProperty(media, 'matches', { get: () => systemReduced })
  const matchMedia = vi.fn(() => media)
  vi.stubGlobal('matchMedia', matchMedia)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)
  useGame.getState().reset()

  function ZoomProbe() {
    const savedReducedMotion = useGame((store) => store.state.settings.reducedMotion)
    const reducedMotion = useReducedMotion(savedReducedMotion)
    const step = stepCameraDistance(3.5, 5, Infinity, 0.016, reducedMotion)
    return createElement('output', null, step.distance)
  }

  function changeSystemPreference(next: boolean) {
    act(() => {
      systemReduced = next
      media.dispatchEvent(new Event('change'))
    })
  }

  try {
    act(() => root.render(createElement(ZoomProbe)))
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
    expect(container.textContent).toBe('5')
    expect(localStorage.getItem('ecocrayon-save')).toBeNull()
    changeSystemPreference(false)
    expect(Number(container.textContent)).toBeGreaterThan(3.5)
    expect(Number(container.textContent)).toBeLessThan(5)
    changeSystemPreference(true)
    expect(container.textContent).toBe('5')
    expect(useGame.getState().state.settings.reducedMotion).toBe(false)
    expect(localStorage.getItem('ecocrayon-save')).toBeNull()

    act(() => useGame.getState().setSave((save) => {
      save.settings.reducedMotion = true
      return save
    }))
    const saved = localStorage.getItem('ecocrayon-save')
    changeSystemPreference(false)
    expect(container.textContent).toBe('5')
    expect(localStorage.getItem('ecocrayon-save')).toBe(saved)
  } finally {
    act(() => root.unmount())
    useGame.getState().reset()
    vi.unstubAllGlobals()
  }
})
