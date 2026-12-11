import type { ReactNode } from 'react'
import { COPY, type CopyKey } from '../../game/data/copy.vi'

export function GuideBubble({ line, children }: { line: CopyKey; children: ReactNode }) {
  return (
    <aside className="hud-chip hud-guide" aria-label={COPY['hud.guide']}>
      <span aria-hidden="true">🥕</span>
      <p aria-live="polite" aria-atomic="true">{COPY[line]}</p>
      {children}
    </aside>
  )
}
