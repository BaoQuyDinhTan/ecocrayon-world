import { useId, useState, type FormEvent } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { isWebpDataUrl, readPainting } from '../../game/paintings'
import { applyActiveEvent, useActiveSave, useSession } from '../../game/session'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'
import { StarBurst } from '../common/StarBurst'
import { SampleArt } from './gallery/SampleArt'

const MAX_TITLE_LENGTH = 24

/**
 * Gallery wall and hang action. The panel reads the active save and routes the
 * hang through the shared event router; it never applies the reducer or awards
 * directly. Practice keeps the control visible but inert.
 */
export function GalleryPanel({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const mode = useSession((session) => session.mode)
  const practice = mode === 'practice'
  const newest = save.paintings.at(-1)
  const alreadyHung = save.rewards.badges.includes('master')
  const [title, setTitle] = useState(() => newest?.title ?? '')
  const [status, setStatus] = useState('')
  const inputId = useId()
  const hintId = useId()
  const trimmedTitle = title.trim()
  const canHang = !practice && newest !== undefined && !alreadyHung
    && trimmedTitle.length >= 1 && trimmedTitle.length <= MAX_TITLE_LENGTH
  const showForm = practice || !alreadyHung
  const storedImage = newest ? readPainting(newest.id) : null
  const image = storedImage !== null && isWebpDataUrl(storedImage) ? storedImage : null
  const statusText = status
    || (newest === undefined ? COPY['gallery.empty'] : alreadyHung ? COPY['gallery.hung'] : '')

  function hang(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canHang) return
    applyActiveEvent({ type: 'PAINTING_HUNG', title: trimmedTitle, at: Date.now() })
    setStatus(COPY['gallery.hung'])
  }

  function openPanel(panel: 'achievements' | 'certificate') {
    useSession.getState().openPanel(panel)
  }

  return (
    <PanelShell
      title={COPY['gallery.title']}
      className="gallery-card"
      icon="frame"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      <div className="gallery-wall-header">
        <h3>{COPY['gallery.wall']}</h3>
        <p>{COPY['gallery.samples']}</p>
      </div>

      <div className="gallery-wall">
        <figure className="gallery-frame gallery-frame-side">
          <SampleArt name="sun" />
          <figcaption>{COPY['gallery.sample.sun']}</figcaption>
        </figure>

        <figure className="gallery-frame gallery-frame-player">
          {image !== null
            ? <img className="gallery-player-art" src={image} alt={newest?.title ?? ''} />
            : <div className="gallery-placeholder" aria-hidden="true"><NotebookIcon name="crayon" /></div>}
          <figcaption>
            <span>{COPY['gallery.yourPainting']}</span>
            {newest !== undefined && <strong>{newest.title}</strong>}
          </figcaption>
        </figure>

        <figure className="gallery-frame gallery-frame-side">
          <SampleArt name="leaf" />
          <figcaption>{COPY['gallery.sample.leaf']}</figcaption>
        </figure>
      </div>

      {showForm && (
        <form className="gallery-form" onSubmit={hang}>
          <label htmlFor={inputId}>{COPY['gallery.titleLabel']}</label>
          <input
            id={inputId}
            type="text"
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            aria-describedby={hintId}
            onChange={(event) => {
              setTitle(event.currentTarget.value)
              setStatus('')
            }}
          />
          <p id={hintId} className="gallery-hint">{COPY['gallery.titleHint']}</p>
          {trimmedTitle.length === 0 && <p className="gallery-hint">{COPY['gallery.titleEmpty']}</p>}
          <Button
            className="gallery-hang"
            type="submit"
            disabled={!canHang}
          >
            <NotebookIcon name={practice ? 'lock' : 'frame'} />
            {practice ? COPY['gallery.practiceHang'] : COPY['gallery.hang']}
          </Button>
        </form>
      )}

      <div className="gallery-feedback">
        <p className="gallery-status" role="status" aria-live="polite">{statusText}</p>
        {status === COPY['gallery.hung'] && <StarBurst key={newest?.id ?? 'hang'} />}
      </div>

      <div className="gallery-actions">
        <Button variant="plain" onClick={() => openPanel('achievements')}>
          <NotebookIcon name="palette" />{COPY['gallery.viewAchievements']}
        </Button>
        {save.flags.certificateAt !== null && (
          <Button variant="plain" onClick={() => openPanel('certificate')}>
            <NotebookIcon name="star" />{COPY['gallery.viewCertificate']}
          </Button>
        )}
        <Button className="gallery-close" variant="plain" onClick={onClose}>
          {practice ? COPY['practice.exit'] : COPY['panel.close']}
        </Button>
      </div>
    </PanelShell>
  )
}
