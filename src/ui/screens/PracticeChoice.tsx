import { COPY } from '../../game/data/copy.vi'
import type { ZoneId } from '../../game/types'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'

/**
 * Offers normal entry and an isolated practice replay at a completed zone.
 * Presentational only: `PanelHost` owns the pose capture and session actions.
 */
export function PracticeChoice({ zone, onNormal, onPractice, onDismiss }: {
  zone: ZoneId
  onNormal: () => void
  onPractice: () => void
  onDismiss: () => void
}) {
  return (
    <div
      data-zone={zone}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        onDismiss()
      }}
    >
      <PanelShell title={COPY['practice.title']} className="notice-card" icon="star">
        <p>{COPY['practice.description']}</p>
        <div className="practice-actions">
          <Button onClick={onNormal}>{COPY['practice.normal']}</Button>
          <Button variant="plain" onClick={onPractice}>{COPY['practice.enter']}</Button>
        </div>
      </PanelShell>
    </div>
  )
}
