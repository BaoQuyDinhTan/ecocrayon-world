import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { COPY } from '../../game/data/copy.vi'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { AvatarBadge, avatarLabels } from '../common/AvatarBadge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { NotebookIcon } from '../common/NotebookIcon'
import { TitleIllustration } from './TitleIllustration'

type ProfileResult =
  | { ok: true; name: string; preset: 0 | 1 | 2 }
  | { ok: false; error: string }

const nameCharacters = new Intl.Segmenter('vi', { granularity: 'grapheme' })
const presets = [0, 1, 2] as const

export function validateProfile(name: string, preset: number): ProfileResult {
  const trimmed = name.trim()
  if (!trimmed) return { ok: false, error: COPY['avatar.nameEmpty'] }
  if ([...nameCharacters.segment(trimmed)].length > 16) {
    return { ok: false, error: COPY['avatar.nameTooLong'] }
  }
  if (preset !== 0 && preset !== 1 && preset !== 2) {
    return { ok: false, error: COPY['avatar.presetInvalid'] }
  }
  return { ok: true, name: trimmed, preset }
}

interface Props {
  onBack: () => void
  onReady: () => void
  /** App-composed live 3D portrait slot; UI keeps the flat badge fallback. */
  renderPreview?: (preset: (typeof presets)[number]) => ReactNode
}

export function AvatarSetup({ onBack, onReady, renderPreview }: Props) {
  const existing = useGame.getState().state.player
  const [name, setName] = useState(existing.name)
  const [preset, setPreset] = useState<(typeof presets)[number]>(existing.preset)
  const [error, setError] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateProfile(name, preset)
    if (!result.ok) {
      setError(result.error)
      nameInput.current?.focus()
      return
    }

    useGame.getState().restartAdventure({ name: result.name, preset: result.preset })
    useSession.getState().resetWorld()
    onReady()
  }

  return (
    <main
      className="menu-screen avatar-screen"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
        event.preventDefault()
        onBack()
      }}
    >
      <TitleIllustration backdrop />
      <Card className="menu-card avatar-card" aria-labelledby="avatar-heading">
        <h1 id="avatar-heading">{COPY['avatar.heading']}</h1>
        <form className="avatar-form" onSubmit={submit}>
          <div className="name-field">
            <label htmlFor="avatar-name">{COPY['avatar.name']}</label>
            <input
              id="avatar-name"
              ref={nameInput}
              type="text"
              autoFocus
              autoComplete="off"
              value={name}
              aria-required="true"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'avatar-hint avatar-error' : 'avatar-hint'}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
            />
            <div>
              <small id="avatar-hint">{COPY['avatar.nameHint']}</small>
              <p id="avatar-error" role="alert">{error}</p>
            </div>
          </div>
          <fieldset>
            <legend>{COPY['avatar.presets']}</legend>
            <div className="preset-options">
              {presets.map((choice) => (
                <label key={choice} className="preset-option" data-selected={preset === choice}>
                  <input
                    type="radio"
                    name="avatar-preset"
                    value={choice}
                    checked={preset === choice}
                    onChange={() => setPreset(choice)}
                  />
                  {renderPreview ? renderPreview(choice) : <AvatarBadge preset={choice} />}
                  <span>{avatarLabels[choice]}</span>
                  {preset === choice && <NotebookIcon name="check" className="preset-check" />}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="menu-actions">
            <Button variant="plain" onClick={onBack}>{COPY['avatar.back']}</Button>
            <Button type="submit" className="menu-arrow-action">
              <NotebookIcon name="arrow" />{COPY['avatar.enter']}
            </Button>
          </div>
        </form>
      </Card>
    </main>
  )
}
