import type { InputFrame } from '../../game/types'

const FORWARD = ['KeyW', 'ArrowUp']
const BACK = ['KeyS', 'ArrowDown']
const LEFT = ['KeyA', 'ArrowLeft']
const RIGHT = ['KeyD', 'ArrowRight']
const RUN = ['ShiftLeft', 'ShiftRight']

/**
 * Map held `KeyboardEvent.code` values to a movement frame.
 * WASD and the arrow keys drive the same axes; `moveZ` is forward (+Z).
 */
export function readInput(keys: ReadonlySet<string>): InputFrame {
  const isHeld = (codes: string[]) => codes.some((code) => keys.has(code))
  return {
    moveX: (isHeld(RIGHT) ? 1 : 0) - (isHeld(LEFT) ? 1 : 0),
    moveZ: (isHeld(FORWARD) ? 1 : 0) - (isHeld(BACK) ? 1 : 0),
    run: isHeld(RUN),
  }
}

/**
 * Whether a keyboard event may reach gameplay: never while a panel is
 * open, and never when the focus sits in a text field. A missing target
 * is treated like the page body, so keyboard play fails open.
 */
export function shouldHandleGameKey(target: EventTarget | null, panelOpen: boolean): boolean {
  if (panelOpen) return false
  if (target == null) return true
  const element = target as HTMLElement
  if (element.isContentEditable) return false
  const tag = element.tagName
  return tag !== 'INPUT' && tag !== 'TEXTAREA'
}
