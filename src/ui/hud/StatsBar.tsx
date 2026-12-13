import { useState } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { levelFor } from '../../game/level'
import { useActiveSave } from '../../game/session'
import { useGame } from '../../game/store'
import type { SaveState } from '../../game/types'
import { AvatarBadge, avatarLabels } from '../common/AvatarBadge'
import { NotebookIcon } from '../common/NotebookIcon'
import { StarBurst } from '../common/StarBurst'

export function formatStats(state: SaveState): { stars: string; green: string; level: string } {
  return {
    stars: `${state.rewards.stars} ⭐`,
    green: `✿ ${state.rewards.greenPoints}`,
    level: `${COPY['hud.level']} ${levelFor(state.rewards.stars)}`,
  }
}

export function PlayerCard() {
  const state = useGame((store) => store.state)
  const { player } = state
  return (
    <div className="hud-chip hud-player">
      <div className="hud-portrait">
        <AvatarBadge preset={player.preset} label={`${COPY['hud.avatar']}: ${avatarLabels[player.preset]}`} />
      </div>
      <div>
        <strong className="hud-name">{player.name}</strong>
        <span>{formatStats(state).level}</span>
      </div>
    </div>
  )
}

export function StatsBar() {
  const rewards = useActiveSave().rewards
  const [starChange, setStarChange] = useState({ total: rewards.stars, increased: false })
  if (starChange.total !== rewards.stars) {
    setStarChange({ total: rewards.stars, increased: rewards.stars > starChange.total })
  }

  return (
    <dl className="hud-stats" aria-label={COPY['hud.stats']}>
      <div>
        <dt><NotebookIcon name="star" />{COPY['hud.stars']}</dt>
        <dd>
          {rewards.stars}
          {starChange.increased && <StarBurst key={starChange.total} />}
        </dd>
      </div>
      <div>
        <dt><NotebookIcon name="seed" />{COPY['hud.greenPoints']}</dt>
        <dd>{rewards.greenPoints}</dd>
      </div>
    </dl>
  )
}
