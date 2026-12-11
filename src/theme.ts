export const palette = {
  leaf: '#4CAF50',
  sun: '#FFC93C',
  sky: '#4FB3E8',
  carrot: '#F58220',
  cream: '#FFF8E7',
  ink: '#2E3A2F',
} as const

export const spacing = {
  small: '8px',
  medium: '16px',
  large: '24px',
  screen: '32px',
} as const

export const themeVariables = {
  ...Object.fromEntries(Object.entries(palette).map(([name, value]) => [`--${name}`, value])),
  ...Object.fromEntries(Object.entries(spacing).map(([name, value]) => [`--space-${name}`, value])),
}
