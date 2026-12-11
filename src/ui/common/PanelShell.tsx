import { useId, useRef, type ReactNode } from 'react'
import { useFocusTrap } from './useFocusTrap'

export function PanelShell({ title, children }: { title: string; children: ReactNode }) {
  const dialog = useRef<HTMLElement>(null)
  const headingId = useId()
  useFocusTrap(dialog, true)

  return (
    <div className="panel-backdrop">
      <section className="card panel-card" role="dialog" aria-modal="true" aria-labelledby={headingId} ref={dialog} tabIndex={-1}>
        <h2 id={headingId}>{title}</h2>
        {children}
      </section>
    </div>
  )
}
