import { expect, it } from 'vitest'
import { readInput, shouldHandleGameKey } from '../../../src/engine/player/input'

it('maps WASD, arrows and shift', () => {
  expect(readInput(new Set(['KeyW']))).toEqual({ moveX: 0, moveZ: 1, run: false })
  expect(readInput(new Set(['ArrowUp', 'ShiftLeft'])).run).toBe(true)
})
it('ignores game keys while typing or a panel is open', () => {
  expect(shouldHandleGameKey({ tagName: 'INPUT' } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'TEXTAREA' } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ isContentEditable: true } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'BODY' } as unknown as EventTarget, true)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'BODY' } as unknown as EventTarget, false)).toBe(true)
})
it('allows game shortcuts on HUD buttons but not selects or links', () => {
  expect(shouldHandleGameKey({ tagName: 'BUTTON' } as unknown as EventTarget, false)).toBe(true)
  for (const tagName of ['SELECT', 'A']) {
    expect(shouldHandleGameKey({ tagName } as unknown as EventTarget, false)).toBe(false)
  }
})
it('maps every WASD and arrow direction', () => {
  expect(readInput(new Set(['KeyS']))).toEqual({ moveX: 0, moveZ: -1, run: false })
  expect(readInput(new Set(['KeyA']))).toEqual({ moveX: -1, moveZ: 0, run: false })
  expect(readInput(new Set(['KeyD']))).toEqual({ moveX: 1, moveZ: 0, run: false })
  expect(readInput(new Set(['ArrowDown']))).toEqual({ moveX: 0, moveZ: -1, run: false })
  expect(readInput(new Set(['ArrowLeft']))).toEqual({ moveX: -1, moveZ: 0, run: false })
  expect(readInput(new Set(['ArrowRight']))).toEqual({ moveX: 1, moveZ: 0, run: false })
  expect(readInput(new Set(['KeyW', 'KeyD']))).toEqual({ moveX: 1, moveZ: 1, run: false })
})
it('runs on either shift key and reports no input for an empty set', () => {
  expect(readInput(new Set(['ShiftRight'])).run).toBe(true)
  expect(readInput(new Set<string>())).toEqual({ moveX: 0, moveZ: 0, run: false })
})
it('allows keys for a null target only when no panel is open', () => {
  expect(shouldHandleGameKey(null, false)).toBe(true)
  expect(shouldHandleGameKey(null, true)).toBe(false)
})
