import { COPY } from '../../game/data/copy.vi'
import { Button } from '../common/Button'
import { NotebookIcon } from '../common/NotebookIcon'
import { TitleIllustration } from './TitleIllustration'

interface Props {
  hasProfile: boolean
  onPlay: () => void
}

export function Title({ hasProfile, onPlay }: Props) {
  const [name, world] = COPY['title.name'].split(' ')

  return (
    <main className="title-screen" aria-labelledby="title-heading">
      <div className="title-page">
        <NotebookIcon name="crayon" className="title-wax-mark" />
        <h1 id="title-heading"><span>{name}</span>{' '}<span>{world}</span></h1>
        <p>{COPY['title.subtitle']}</p>
        <Button autoFocus className="menu-arrow-action" onClick={onPlay}>
          <NotebookIcon name="arrow" />
          {hasProfile ? COPY['title.continue'] : COPY['title.start']}
        </Button>
        <div className="title-stamps" aria-hidden="true">
          <NotebookIcon name="seed" />
          <NotebookIcon name="carrot" />
          <NotebookIcon name="crayon" />
        </div>
      </div>
      <TitleIllustration />
    </main>
  )
}
