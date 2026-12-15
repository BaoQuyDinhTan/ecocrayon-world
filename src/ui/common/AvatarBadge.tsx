import { COPY } from '../../game/data/copy.vi'
import type { SaveState } from '../../game/types'

export const avatarLabels = [COPY['avatar.leaf'], COPY['avatar.sky'], COPY['avatar.sun']] as const

// Portraits are miniature vector counterparts of the three sculpted 3D
// avatars: same hats, hair shapes, skin tones and outfit accents so setup and
// HUD portraits always match the character on screen.
const portraits = [
  <>
    <rect x="1" y="1" width="46" height="46" rx="11" fill="#EAF1D8" />
    <path d="M12 46c1-8 6-11 12-11s11 3 12 11" fill="#4FA952" />
    <path d="M18 43c1-5 3-7 6-7s5 2 6 7" fill="#FFF1D4" />
    <path d="M17 29c0-7 3-10 7-10s7 3 7 10v4c0 5-3 8-7 8s-7-3-7-8z" fill="#6A4229" />
    <path d="M6 43c1-7 6-10 18-10s17 3 18 10v4H6z" fill="#55B158" />
    <path d="M17 27c0-7 3-10 7-10s7 3 7 10v4c0 5-3 8-7 8s-7-3-7-8z" fill="#F2BE92" />
    <path d="M17 26c1-7 4-10 8-10 4 0 6 3 7 8-4 2-10 3-15 2z" fill="#6A4229" />
    <circle cx="20.5" cy="31" r="1.6" fill="#273329" /><circle cx="27.5" cy="31" r="1.6" fill="#273329" />
    <circle cx="20" cy="30.4" r=".55" fill="#FFFDF5" /><circle cx="27" cy="30.4" r=".55" fill="#FFFDF5" />
    <path d="M19.2 28.3c1.1-.9 2.2-.8 3 0m3.6 0c.8-.8 1.9-.9 3 0" fill="none" stroke="#3B2012" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="17.8" cy="34.4" r="1.4" fill="#EE9A88" /><circle cx="30.2" cy="34.4" r="1.4" fill="#EE9A88" />
    <path d="M22 36.4c1.4 1.7 3 1.7 4.4 0" fill="none" stroke="#6B352C" strokeWidth="1.2" strokeLinecap="round" />
    <g data-hat="leaf">
      <path d="M11 25c0-8 6-12 13-12s12 4 13 11c-7 3-18 4-26 1z" fill="#56B05A" />
      <path d="M12 26c7 2 17 2 25-1l1 3c-8 3-19 3-27 0z" fill="#358542" />
      <path d="M24 14c0-4 3-7 8-7-1 5-3 7-8 7z" fill="#84D174" />
      <path d="M23 14c-1-4-4-5-7-4 1 4 3 5 7 4z" fill="#64BE5C" />
      <path d="M23.5 15v-3" stroke="#358542" strokeWidth="1.2" strokeLinecap="round" />
    </g>
    <path d="M20 40.5l1.3 1.5 1.2-1.5" fill="none" stroke="#55B158" strokeWidth="1.2" strokeLinecap="round" />
  </>,
  <>
    <rect x="1" y="1" width="46" height="46" rx="11" fill="#DCEEF8" />
    <path d="M6 43c1-7 6-10 18-10s17 3 18 10v4H6z" fill="#F2E0B9" />
    <circle cx="15.5" cy="25" r="4" fill="#352722" /><circle cx="32.5" cy="25" r="4" fill="#352722" />
    <circle cx="15.8" cy="31" r="4" fill="#352722" /><circle cx="32.2" cy="31" r="4" fill="#352722" />
    <path d="M17 29c0-7 3-10 7-10s7 3 7 10v4c0 5-3 8-7 8s-7-3-7-8z" fill="#B97B53" />
    <path d="M9 43c0-7 5-10 15-10s15 3 15 10v4H9z" fill="#55B7E8" />
    <path d="M17 42c0-6 3-8 7-8s7 2 7 8c-2 3-12 3-14 0z" fill="#FFF5E2" />
    <path d="M20 42c1.3 2 2.8 2 4 0 1.2 2 2.7 2 4 0" fill="none" stroke="#FFD15C" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="20.5" cy="31" r="1.6" fill="#222827" /><circle cx="27.5" cy="31" r="1.6" fill="#222827" />
    <circle cx="20" cy="30.4" r=".55" fill="#FFFDF5" /><circle cx="27" cy="30.4" r=".55" fill="#FFFDF5" />
    <path d="M19.2 28.3c1.1-.9 2.2-.8 3 0m3.6 0c.8-.8 1.9-.9 3 0" fill="none" stroke="#231611" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="17.8" cy="34.4" r="1.4" fill="#D98C73" /><circle cx="30.2" cy="34.4" r="1.4" fill="#D98C73" />
    <path d="M22 36.4c1.4 1.7 3 1.7 4.4 0" fill="none" stroke="#59302A" strokeWidth="1.2" strokeLinecap="round" />
    <g data-hat="cloud">
      <path d="M10 24c0-8 6-13 14-13 8 0 14 5 14 11-7 4-19 5-28 2z" fill="#52B4E7" />
      <path d="M11 25c8 2 19 2 27-1l1 3c-9 3-21 3-29 0z" fill="#2E84B5" />
      <circle cx="26.5" cy="11.5" r="1.8" fill="#2E84B5" />
      <path d="M14 21a5 5 0 0 1 4-6 6 6 0 0 1 11-1 5 5 0 0 1 6 7z" fill="#FFF8E8" />
      <circle cx="21" cy="22" r="4" fill="none" stroke="none" />
    </g>
  </>,
  <>
    <rect x="1" y="1" width="46" height="46" rx="11" fill="#F8EFCF" />
    <path d="M11 29c0-6 4-8 6-8m20 8c0-6-4-8-6-8" fill="none" stroke="#964B2B" strokeWidth="5" strokeLinecap="round" />
    <path d="M14 35c-1 6 0 9 3 11h14c3-2 4-5 3-11z" fill="#964B2B" />
    <path d="M17 29c0-7 3-10 7-10s7 3 7 10v4c0 5-3 8-7 8s-7-3-7-8z" fill="#F2C89D" />
    <path d="M16.5 27c1-6 5-10 9-10 4 0 6 4 6 8-4 2-10 3-15 2z" fill="#964B2B" />
    <path d="M10 43c1-7 5-10 14-10s13 3 14 10v4H10z" fill="#FFC93C" />
    <path d="M12 44c3 2 21 2 24 0l1-3c-4 2-22 2-26 0z" fill="#F58A38" />
    <path d="M29 35l5 5-4 3" fill="none" stroke="#C3522D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="20.5" cy="31" r="1.6" fill="#2D3328" /><circle cx="27.5" cy="31" r="1.6" fill="#2D3328" />
    <circle cx="20" cy="30.4" r=".55" fill="#FFFDF5" /><circle cx="27" cy="30.4" r=".55" fill="#FFFDF5" />
    <path d="M19.2 28.3c1.1-.9 2.2-.8 3 0m3.6 0c.8-.8 1.9-.9 3 0" fill="none" stroke="#63301C" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="17.6" cy="34" r="1.2" fill="#ED9B8B" /><circle cx="30.4" cy="34" r="1.2" fill="#ED9B8B" />
    <circle cx="19" cy="35" r=".35" fill="#C6805F" /><circle cx="29" cy="35" r=".35" fill="#C6805F" />
    <path d="M22 36.4c1.4 1.7 3 1.7 4.4 0" fill="none" stroke="#70362C" strokeWidth="1.2" strokeLinecap="round" />
    <g data-hat="sun">
      <ellipse cx="24" cy="22" rx="21" ry="5" fill="#FFCF4A" />
      <path d="M14 21c0-8 4-12 10-12s10 4 10 12c-6 2-14 2-20 0z" fill="#FFE58A" />
      <path d="M14 20c6 2 14 2 20 0l.5 3c-7 2-15 2-21 0z" fill="#F58A38" />
      <circle cx="24" cy="21" r="2.2" fill="#FFF5DF" stroke="#E97748" strokeWidth="1" />
    </g>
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
      {portraits[preset]}
    </svg>
  )
}
