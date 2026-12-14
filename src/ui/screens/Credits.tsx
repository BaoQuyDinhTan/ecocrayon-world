import { useEffect, useRef } from 'react'
import registry from '../../assets/registry.json'
import { COPY } from '../../game/data/copy.vi'
import { markCreditsSeen } from '../../game/credits'
import { applyActive, useActiveSave } from '../../game/session'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'

/** Registry-backed credits, with one first-view flag write through applyActive. */
export function Credits({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const seen = useActiveSave().flags.creditsSeen
  const marked = useRef(false)

  useEffect(() => {
    if (seen || marked.current) return
    marked.current = true
    applyActive(markCreditsSeen)
  }, [seen])

  return (
    <PanelShell
      title={COPY['credits.title']}
      className="credits-card"
      icon="book"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      <Button className="credits-close" onClick={onClose}>{COPY['credits.close']}</Button>
      <section className="credits-section">
        <h3>{COPY['credits.assets']}</h3>
        <ul className="credits-list">
          {registry.map((entry) => (
            <li key={entry.id}>
              <strong>{entry.id}</strong>
              <span>{entry.author}</span>
              <span>{entry.license}</span>
              <small>{entry.source}</small>
            </li>
          ))}
        </ul>
      </section>
    </PanelShell>
  )
}
