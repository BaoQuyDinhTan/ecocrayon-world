import { COPY } from '../../game/data/copy.vi'
import { badgeProgress } from '../../game/gallery'
import { useActiveSave, useSession } from '../../game/session'
import type { BadgeId } from '../../game/types'
import { Button } from '../common/Button'
import { NotebookIcon, type NotebookIconName } from '../common/NotebookIcon'
import { PanelShell } from '../common/PanelShell'

const BADGE_ICONS: Record<BadgeId, NotebookIconName> = {
  scholar: 'book',
  gardener: 'seed',
  maker: 'gear',
  artist: 'crayon',
  master: 'star',
  ecohero: 'sun',
}

/** Five MVP achievements, earned state carried by a glyph and a text label. */
export function Achievements({ onClose, getReturnFocus }: {
  onClose: () => void
  getReturnFocus?: () => HTMLElement | null
}) {
  const save = useActiveSave()
  const progress = badgeProgress(save)
  const earned = progress.filter((badge) => badge.earned).length

  return (
    <PanelShell
      title={COPY['achievements.title']}
      className="achievements-card"
      icon="palette"
      getReturnFocus={getReturnFocus}
      onEscape={onClose}
    >
      <p className="achievements-summary">
        {COPY['achievements.summary']} <strong>{earned}/{progress.length}</strong>
      </p>
      <ul className="achievements-list">
        {progress.map(({ id, earned: isEarned }) => (
          <li key={id} className="achievements-item" data-earned={isEarned}>
            <span className="achievements-stamp" aria-hidden="true">
              <NotebookIcon name={BADGE_ICONS[id]} />
            </span>
            <span className="achievements-name">{COPY[`badge.${id}`]}</span>
            <span className="achievements-state">
              <NotebookIcon name={isEarned ? 'check' : 'lock'} />
              {COPY[isEarned ? 'achievements.earned' : 'achievements.locked']}
            </span>
          </li>
        ))}
      </ul>
      <div className="achievements-actions">
        {save.flags.certificateAt !== null && (
          <Button onClick={() => useSession.getState().openPanel('certificate')}>
            <NotebookIcon name="star" />{COPY['achievements.viewCertificate']}
          </Button>
        )}
        <Button variant="plain" onClick={onClose}>{COPY['panel.close']}</Button>
      </div>
    </PanelShell>
  )
}
