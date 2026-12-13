import { COPY } from '../../game/data/copy.vi'
import type { SaveState } from '../../game/types'

export const avatarLabels = [COPY['avatar.leaf'], COPY['avatar.sky'], COPY['avatar.sun']] as const

const portraits = [
  <>
    <path d="M6 46c1-9 8-13 18-13s17 4 18 13" fill="var(--notebook-active)" />
    <path d="m18 36 6 6 6-6m-6 6v4" fill="none" stroke="var(--notebook-selected)" strokeWidth="1.5" />
    <path d="M13 21c0-8 22-9 22 0v6c0 7-5 11-11 11s-11-4-11-11z" fill="var(--notebook-sign)" />
    <g data-hat="leaf">
      <path d="M10 23c0-8 5-12 14-12 7 0 12 4 14 8-6 4-19 6-28 4z" fill="var(--notebook-active)" />
      <path d="M23 16C21 9 26 5 34 4c0 7-4 11-11 12z" fill="var(--notebook-map-grove)" stroke="var(--notebook-ink)" strokeWidth="1.4" />
    </g>
    <path d="M19 27h.1m9.8 0h.1m-8 4q3 4 6 0" fill="none" stroke="var(--notebook-ink)" strokeWidth="1.5" strokeLinecap="round" />
  </>,
  <>
    <path d="M8 46v-5c3-6 9-8 16-8 8 0 13 3 16 8v5" fill="var(--notebook-focus)" />
    <path d="M16 38q8 5 16 0m-8 2v5" fill="none" stroke="var(--notebook-paper)" strokeWidth="1.5" />
    <path d="M13 21h22v7c0 6-4 10-11 10-5 0-11-4-11-10z" fill="var(--notebook-sign)" />
    <g data-hat="cloud">
      <path d="M12 19v-6h23l3 7c-8 4-18 4-27 1z" fill="var(--notebook-focus)" />
      <path d="M12 16a4 4 0 0 1 2-7 6 6 0 0 1 11-1 5 5 0 0 1 8 8z" fill="var(--notebook-paper)" stroke="var(--notebook-focus)" strokeWidth="1.4" />
    </g>
    <path d="M17 27q2-2 4 0m6 0q2-2 4 0m-9 5h4" fill="none" stroke="var(--notebook-ink)" strokeWidth="1.4" strokeLinecap="round" />
  </>,
  <>
    <path d="M5 46c2-6 5-10 11-12h16c6 2 9 6 11 12" fill="var(--notebook-action)" />
    <path d="M14 39v7m20-7v7" fill="none" stroke="var(--notebook-edge)" strokeWidth="2.5" />
    <path d="M13 22h22v5c0 6-5 11-11 11s-11-5-11-11z" fill="var(--notebook-sign)" />
    <g data-hat="sun">
      <path d="M15 17c0-6 3-10 9-10s9 4 9 10" fill="var(--notebook-action)" stroke="var(--notebook-edge)" strokeWidth="1.3" />
      <ellipse cx="24" cy="21" rx="19" ry="5" fill="var(--notebook-action)" stroke="var(--notebook-edge)" strokeWidth="1.3" />
      <path d="M12 10l-2-3m26 3 2-3M24 3v1M17 15h14" fill="none" stroke="var(--notebook-edge)" strokeWidth="1.4" />
    </g>
    <circle cx="19" cy="28" r="2.5" fill="none" stroke="var(--notebook-edge)" strokeWidth="1.2" />
    <circle cx="29" cy="28" r="2.5" fill="none" stroke="var(--notebook-edge)" strokeWidth="1.2" />
    <path d="M22 28h4m-4 5q2 2 4 0" fill="none" stroke="var(--notebook-ink)" strokeWidth="1.3" strokeLinecap="round" />
  </>,
] as const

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
      <rect x="1" y="1" width="46" height="46" rx="11" fill="var(--notebook-inset)" stroke="var(--notebook-edge)" />
      {portraits[preset]}
    </svg>
  )
}
