import { COPY } from '../../game/data/copy.vi'

export function ControlsReminder() {
  return (
    <ul className="hud-chip hud-controls" aria-label={COPY['hud.controls']}>
      <li>
        {COPY['controls.move']} <kbd className="hud-keycap">{COPY['controls.key.move']}</kbd> {COPY['controls.moveAlternative']}
      </li>
      <li>{COPY['controls.run']} <kbd className="hud-keycap">{COPY['controls.key.run']}</kbd></li>
      <li>{COPY['controls.camera']}</li>
      <li>{COPY['controls.interact']} <kbd className="hud-keycap">{COPY['controls.key.interact']}</kbd></li>
    </ul>
  )
}
