import { useEffect, type RefObject } from 'react'

const focusSelector = 'button, input, select, textarea, a[href], [tabindex], [contenteditable="true"]'

function focusableElements(dialog: HTMLElement): HTMLElement[] {
  return Array.from(dialog.querySelectorAll<HTMLElement>(focusSelector)).filter((element) => (
    element.tabIndex >= 0 && !element.matches(':disabled') &&
    !element.closest('[hidden], [inert]') && getComputedStyle(element).visibility === 'visible'
  ))
}

export function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  getReturnFocus?: () => HTMLElement | null,
) {
  useEffect(() => {
    const dialog = ref.current
    if (!active || !dialog) return
    const previous = document.activeElement

    const focusFirst = () => (focusableElements(dialog)[0] ?? dialog).focus()
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !dialog.contains(event.target)) focusFirst()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const focusable = focusableElements(dialog)
      const current = document.activeElement
      const edge = event.shiftKey ? focusable[0] : focusable.at(-1)
      if (!focusable.some((element) => element === current) || current === edge) {
        event.preventDefault()
        const opposite = (event.shiftKey ? focusable.at(-1) : focusable[0]) ?? dialog
        opposite.focus()
      }
    }

    focusFirst()
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      const target = getReturnFocus?.() ?? previous
      if (target instanceof HTMLElement && target.isConnected) target.focus()
    }
  }, [active, ref, getReturnFocus])
}
