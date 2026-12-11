import { useState } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { levelFor } from '../../game/level'
import { useGame } from '../../game/store'
import type { SaveState } from '../../game/types'
import { AvatarBadge, avatarLabels } from '../common/AvatarBadge'
import { StarBurst } from '../common/StarBurst'

export function formatStats(state: SaveState): { stars: string; green: string; level: string } {
  return {
    stars: `${state.rewards.stars} ⭐`,
    green: `✿ ${state.rewards.greenPoints}`,
    level: `${COPY['hud.level']} ${levelFor(state.rewards.stars)}`,
  }
}

export function StatsBar() {
  const state = useGame((store) => store.state)
  const { player, rewards } = state
  const stats = formatStats(state)
  const [starChange, setStarChange] = useState({ total: rewards.stars, increased: false })
  if (starChange.total !== rewards.stars) {
    setStarChange({ total: rewards.stars, increased: rewards.stars > starChange.total })
  }

  return (
    <>
      <div className="hud-chip hud-player">
        <AvatarBadge preset={player.preset} label={`${COPY['hud.avatar']}: ${avatarLabels[player.preset]}`} />
        <div>
          <strong className="hud-name">{player.name}</strong>
          <span>{stats.level}</span>
        </div>
      </div>
      <dl className="hud-chip hud-stats" aria-label={COPY['hud.stats']}>
        <div>
          <dt>{COPY['hud.stars']}</dt>
          <dd>
            {stats.stars}
            {starChange.increased && <StarBurst key={starChange.total} />}
          </dd>
        </div>
        <div>
          <dt>{COPY['hud.greenPoints']}</dt>
          <dd>{stats.green}</dd>
        </div>
      </dl>
    </>
  )
}
