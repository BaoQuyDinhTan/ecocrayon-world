import { useEffect, useRef, useState } from 'react'
import { EmptyVillage } from '../engine/EmptyVillage'
import { COPY } from '../game/data/copy.vi'
import { useSession } from '../game/session'
import { useGame } from '../game/store'
import { GuideBubble } from '../ui/hud/GuideBubble'
import { MiniMap } from '../ui/hud/MiniMap'
import { ObjectiveBar } from '../ui/hud/ObjectiveBar'
import { StatsBar } from '../ui/hud/StatsBar'
import { AvatarSetup } from '../ui/screens/AvatarSetup'
import { Title } from '../ui/screens/Title'

export type ScreenId = 'title' | 'avatar' | 'world'

function WorldScreen() {
  const frameloop = useSession((session) => session.frameloop)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <main className="world-screen" aria-labelledby="world-heading">
      <div className="world-scene">
        <EmptyVillage frameloop={frameloop} />
      </div>
      <h1 id="world-heading" className="hud-chip hud-location" tabIndex={-1} ref={heading}>
        {COPY['hud.plaza']}
      </h1>
      <StatsBar />
      <MiniMap />
      <GuideBubble />
      <ObjectiveBar />
    </main>
  )
}

export function Screens() {
  const [screen, setScreen] = useState<ScreenId>('title')
  const hasProfile = useGame((store) => Boolean(store.state.player.name.trim()))

  switch (screen) {
    case 'title':
      return <Title hasProfile={hasProfile} onPlay={() => setScreen(hasProfile ? 'world' : 'avatar')} />
    case 'avatar':
      return <AvatarSetup onBack={() => setScreen('title')} onReady={() => setScreen('world')} />
    case 'world':
      return <WorldScreen />
  }
}
