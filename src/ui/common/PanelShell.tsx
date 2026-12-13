import { useId, useRef, type ReactNode } from 'react'
import { NotebookIcon, type NotebookIconName } from './NotebookIcon'
import { useFocusTrap } from './useFocusTrap'

export function PanelShell({ title, children, getReturnFocus, icon, className }: {
  title: string
  children: ReactNode
  getReturnFocus?: () => HTMLElement | null
  icon?: NotebookIconName
  className?: string
}) {
  const dialog = useRef<HTMLElement>(null)
  const headingId = useId()
  useFocusTrap(dialog, true, getReturnFocus)

  return (
    <div className="panel-backdrop">
      <section className={className ? `card panel-card ${className}` : 'card panel-card'} role="dialog" aria-modal="true" aria-labelledby={headingId} ref={dialog} tabIndex={-1}>
        <h2 id={headingId}>{title}</h2>
        {icon && <div className="panel-stamp" data-stamp={icon} aria-hidden="true"><NotebookIcon name={icon} /></div>}
        {children}
      </section>
    </div>
  )
}
