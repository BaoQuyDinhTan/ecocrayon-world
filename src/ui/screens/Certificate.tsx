import { useEffect, useRef } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { markCertificateSeen } from '../../game/gallery'
import { applyActive, useActiveSave } from '../../game/session'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'

const DATE_FORMAT = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

/** Dated maker certificate. Opening it marks the first view once, even under StrictMode. */
export function Certificate({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const certificateAt = save.flags.certificateAt
  const certificateSeen = save.flags.certificateSeen
  const marked = useRef(false)
  const newest = save.paintings.at(-1)
  const date = certificateAt === null ? null : new Date(certificateAt)
  const validDate = date !== null && !Number.isNaN(date.getTime())
  const playerName = save.player.name.trim() || '—'
  const paintingTitle = newest?.title.trim() || COPY['bag.untitled']

  useEffect(() => {
    if (certificateAt === null || certificateSeen || marked.current) return
    marked.current = true
    applyActive(markCertificateSeen)
  }, [certificateAt, certificateSeen])

  return (
    <PanelShell
      title={COPY['certificate.title']}
      className="certificate-card"
      icon="star"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      {certificateAt === null || !validDate ? (
        <div className="certificate-not-ready">
          <p>{COPY['certificate.notReady']}</p>
          <Button onClick={onClose}>{COPY['panel.close']}</Button>
        </div>
      ) : (
        <>
          <article className="certificate-paper">
            <p className="certificate-awarded">{COPY['certificate.awardedTo']}</p>
            <p className="certificate-name">{playerName}</p>
            <p className="certificate-body">{COPY['certificate.body']}</p>
            <p className="certificate-painting">{paintingTitle}</p>
            <p className="certificate-date-label">{COPY['certificate.date']}</p>
            <time className="certificate-date" dateTime={date.toISOString()}>
              {DATE_FORMAT.format(date)}
            </time>
            <span className="certificate-seal" aria-hidden="true">
              <NotebookIcon name="crayon" />
            </span>
          </article>
          <div className="certificate-actions">
            <Button variant="plain" onClick={onClose}>{COPY['panel.close']}</Button>
          </div>
        </>
      )}
    </PanelShell>
  )
}
