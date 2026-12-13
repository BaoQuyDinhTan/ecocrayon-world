import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { Button } from '../common/Button'
import { PanelShell } from '../common/PanelShell'
import { InventoryStrip } from '../hud/InventoryStrip'

export function BagPanel() {
  const badges = useGame((store) => store.state.rewards.badges)
  const paintings = useGame((store) => store.state.paintings)
  const closePanel = useSession((session) => session.closePanel)

  return (
    <PanelShell title={COPY['bag.title']} className="bag-card">
      <section className="bag-section">
        <h3>{COPY['hud.inventory']}</h3>
        <InventoryStrip className="bag-slots" variant="slots" />
      </section>
      <section className="bag-section">
        <h3>{COPY['bag.badges']}</h3>
        {badges.length === 0 ? <p>{COPY['bag.noBadges']}</p> :
          <ul>{badges.map((badge) => <li key={badge}>{COPY[`badge.${badge}`]}</li>)}</ul>}
      </section>
      <section className="bag-section">
        <h3>{COPY['bag.paintings']}</h3>
        {paintings.length === 0 ? <p>{COPY['bag.noPaintings']}</p> :
          <ul>{paintings.map(({ id, title, createdAt }) => {
            const date = new Date(createdAt)
            return (
              <li key={id}>
                {title.trim() || COPY['bag.untitled']}
                {!Number.isNaN(date.getTime()) && <> · <time dateTime={date.toISOString()}>{date.toLocaleDateString('vi-VN')}</time></>}
              </li>
            )
          })}</ul>}
      </section>
      <Button onClick={closePanel}>{COPY['panel.close']}</Button>
    </PanelShell>
  )
}
