import { COPY } from '../../game/data/copy.vi'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

interface Props {
  hasProfile: boolean
  onPlay: () => void
}

export function Title({ hasProfile, onPlay }: Props) {
  return (
    <main className="menu-screen">
      <Card className="menu-card title-card" aria-labelledby="title-heading">
        <span className="title-mark" aria-hidden="true">✿</span>
        <h1 id="title-heading">{COPY['title.name']}</h1>
        <p>{COPY['title.subtitle']}</p>
        <Button autoFocus onClick={onPlay}>
          {hasProfile ? COPY['title.continue'] : COPY['title.start']}
        </Button>
      </Card>
    </main>
  )
}
