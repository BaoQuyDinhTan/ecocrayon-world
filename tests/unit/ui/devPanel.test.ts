import { expect, it } from 'vitest'
import { isDevPanelAvailable } from '../../../src/ui/screens/DevPanel'

it.each([undefined, '0', 'true', ''])('disables the dev panel for VITE_TEST_HOOKS=%s', (flag) => {
  expect(isDevPanelAvailable({ VITE_TEST_HOOKS: flag })).toBe(false)
})

it('enables the dev panel for VITE_TEST_HOOKS=1', () => {
  expect(isDevPanelAvailable({ VITE_TEST_HOOKS: '1' })).toBe(true)
})
