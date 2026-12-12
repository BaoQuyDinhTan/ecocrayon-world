import type { InputFrame } from '../../game/types'

const FORWARD = ['KeyW', 'ArrowUp']
const BACK = ['KeyS', 'ArrowDown']
const LEFT = ['KeyA', 'ArrowLeft']
const RIGHT = ['KeyD', 'ArrowRight']
const RUN = ['ShiftLeft', 'ShiftRight']

/**
 * Map held `KeyboardEvent.code` values to a movement frame.
 * WASD and the arrow keys drive the same view-space axes; `moveZ` is forward.
 */
export function readInput(keys: ReadonlySet<string>): InputFrame {
  const isHeld = (codes: string[]) => codes.some((code) => keys.has(code))
  return {
    moveX: (isHeld(RIGHT) ? 1 : 0) - (isHeld(LEFT) ? 1 : 0),
    moveZ: (isHeld(FORWARD) ? 1 : 0) - (isHeld(BACK) ? 1 : 0),
    run: isHeld(RUN),
  }
}

/** Project the held view-space axes into the world axes used by physics. */
export function projectMovement(input: InputFrame, viewYaw: number): InputFrame {
  const sinYaw = Math.sin(viewYaw)
  const cosYaw = Math.cos(viewYaw)
  return {
    moveX: input.moveZ * sinYaw - input.moveX * cosYaw,
    moveZ: input.moveZ * cosYaw + input.moveX * sinYaw,
    run: input.run,
  }
}

/**
 * Whether a keyboard event may reach gameplay: never while a panel is
 * open, and never when focus sits in an interactive control. A missing target
 * is treated like the page body, so keyboard play fails open.
 */
export function shouldHandleGameKey(target: EventTarget | null, panelOpen: boolean): boolean {
  if (panelOpen) return false
  if (target == null) return true
  const element = target as HTMLElement
  if (element.isContentEditable) return false
  const tag = element.tagName
  return !['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT', 'A'].includes(tag)
}
