/**
 * Browser transient activation probe (User Activation API). Pointer lock may
 * only be requested while the document has transient activation; when the API
 * is unavailable we optimistically try once from the trusted call path.
 */
export function hasTransientUserActivation(): boolean {
  if (typeof navigator === 'undefined') return false
  const activation = (navigator as Navigator & { userActivation?: { isActive?: boolean } }).userActivation
  // Without the probe we cannot prove activation, so fall back to the visible
  // single-click capture affordance instead of making a doomed request.
  return activation?.isActive === true
}
