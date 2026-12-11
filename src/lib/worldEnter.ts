const interactive = 'button, a[href], input, textarea, select, summary, [contenteditable], [role="button"], [tabindex]:not([tabindex="-1"])'

/** Leave Enter to the browser and the focused control whenever there is one. */
export function isWorldEnter(event: KeyboardEvent): boolean {
  if (event.key !== 'Enter' || event.defaultPrevented || event.repeat || event.isComposing) return false
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false
  if (event.target instanceof Element && event.target.closest(interactive)) return false
  return !document.activeElement?.closest(interactive)
}
