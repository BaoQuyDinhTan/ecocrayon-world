import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'

function readSystemPreference() {
  return window.matchMedia?.(query).matches ?? false
}

function subscribeToSystemPreference(notify: () => void) {
  const media = window.matchMedia?.(query)
  media?.addEventListener('change', notify)
  return () => media?.removeEventListener('change', notify)
}

export function useReducedMotion(savedReducedMotion: boolean): boolean {
  const systemReducedMotion = useSyncExternalStore(subscribeToSystemPreference, readSystemPreference, () => false)
  return savedReducedMotion || systemReducedMotion
}
