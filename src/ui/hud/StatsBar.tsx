import { COPY } from '../../game/data/copy.vi'
import { levelFor } from '../../game/level'
import { useGame } from '../../game/store'
import { AvatarBadge, avatarLabels } from '../common/AvatarBadge'

export function StatsBar() {
  const player = useGame((store) => store.state.player)
  const stars = useGame((store) => store.state.rewards.stars)
  const greenPoints = useGame((store) => store.state.rewards.greenPoints)

  return (
    <>
      <div className="hud-chip hud-player">
        <AvatarBadge preset={player.preset} label={`${COPY['hud.avatar']}: ${avatarLabels[player.preset]}`} />
        <div>
          <strong className="hud-name">{player.name}</strong>
          <span>{COPY['hud.level']} {levelFor(stars)}</span>
        </div>
      </div>
      <dl className="hud-chip hud-stats" aria-label={COPY['hud.stats']}>
        <div>
          <dt><span aria-hidden="true">★ </span>{COPY['hud.stars']}</dt>
          <dd>{stars}</dd>
        </div>
        <div>
          <dt><span aria-hidden="true">✿ </span>{COPY['hud.greenPoints']}</dt>
          <dd>{greenPoints}</dd>
        </div>
      </dl>
    </>
  )
}
