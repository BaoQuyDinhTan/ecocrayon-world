// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FACTORY_STEPS } from '../../../src/game/data/factoryProcess'
import { FACTORY_STATION_ICONS } from '../../../src/ui/common/factoryIcons'
import { NotebookIcon, type NotebookIconName } from '../../../src/ui/common/NotebookIcon'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

it('defines a unique original station glyph for every factory step', () => {
  const icons = FACTORY_STEPS.map(({ id }) => FACTORY_STATION_ICONS[id])
  expect(icons).toHaveLength(8)
  expect(icons).toEqual(['tray', 'drop', 'knife', 'sun', 'grind', 'mix', 'mould', 'box'])
  expect(new Set(icons).size).toBe(8)
})

it('renders accessible-hidden 24-unit stamps for the new tool and station icons', async () => {
  const names: NotebookIconName[] = ['tray', 'drop', 'knife', 'grind', 'mix', 'mould', 'box', 'eraser', 'bin', 'speaker']
  await act(async () => root.render(<>{names.map((name) => <NotebookIcon key={name} name={name} />)}</>))
  const stamps = Array.from(container.querySelectorAll('svg'))
  expect(stamps).toHaveLength(names.length)
  for (const [index, stamp] of stamps.entries()) {
    expect(stamp.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(stamp.getAttribute('aria-hidden')).toBe('true')
    expect(stamp.getAttribute('focusable')).toBe('false')
    expect(stamp.getAttribute('data-icon')).toBe(names[index])
    expect(stamp.querySelector('path, rect, circle')?.outerHTML.length).toBeGreaterThan(10)
  }
})
