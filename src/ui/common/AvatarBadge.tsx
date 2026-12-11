import { COPY } from '../../game/data/copy.vi'
import type { SaveState } from '../../game/types'

export const avatarLabels = [COPY['avatar.leaf'], COPY['avatar.sky'], COPY['avatar.sun']] as const

export function AvatarBadge({ preset, label }: { preset: SaveState['player']['preset']; label?: string }) {
  return (
    <svg
      className="avatar-badge"
      data-preset={preset}
      viewBox="0 0 48 48"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="24" cy="24" r="24" fill="var(--preset-color)" />
      <path d="M11 43a13 13 0 0 1 26 0" fill="var(--ink)" />
      <circle cx="24" cy="22" r="10" fill="var(--cream)" />
      <path d="M12 19a12 12 0 0 1 24 0h-8l-4-4-4 4z" fill="var(--ink)" />
      <circle cx="20.5" cy="23" r="1.25" fill="var(--ink)" />
      <circle cx="27.5" cy="23" r="1.25" fill="var(--ink)" />
      <path d="M21 27q3 3 6 0" fill="none" stroke="var(--ink)" strokeLinecap="round" />
    </svg>
  )
}
