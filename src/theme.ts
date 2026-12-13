export const palette = {
  leaf: '#4CAF50',
  sun: '#FFC93C',
  sky: '#4FB3E8',
  carrot: '#F58220',
  cream: '#FFF8E7',
  ink: '#2E3A2F',
} as const

/**
 * Derived Stage 8 art tokens. The six approved palette colours above remain
 * the source identities; these are audited companion shades for 3D surfaces,
 * not new UI palette entries. Keep them opaque and deterministic so the
 * village reads the same on every load.
 */
export const artPalette = {
  grass: palette.leaf,
  sun: palette.sun,
  sky: palette.sky,
  cream: palette.cream,
  carrot: palette.carrot,
  ink: palette.ink,
  grassLight: '#6FBF58',
  grassDark: '#3F8F47',
  meadow: '#7FBF62',
  meadowWarm: '#93C46A',
  path: '#E8CF9B',
  pathLight: '#F3E2B8',
  pathEdge: '#C4A36C',
  stone: '#B8B09A',
  stoneLight: '#D4CCB7',
  stoneDark: '#847C69',
  plaster: '#F4E2BA',
  plasterWarm: '#E8C98F',
  plasterRose: '#F0C8A2',
  plasterCool: '#EFE4C8',
  roof: '#C65A3A',
  roofDark: '#98402B',
  roofWarm: '#D8754F',
  timber: '#8B5A3C',
  timberLight: '#A9714C',
  timberDark: '#603D2A',
  soil: '#5A3A29',
  soilLight: '#7A543B',
  leaf: palette.leaf,
  leafLight: '#78C96A',
  leafDark: '#2F7D3A',
  leafDeep: '#245F30',
  water: palette.sky,
  waterDeep: '#2D7FAE',
  glass: '#BCE6F5',
  glassDark: '#5A9DB8',
  metal: '#6C7A72',
  metalLight: '#95A39A',
  waxRed: '#E5484D', // promoted from the accepted factory red; VD-25
  waxGreen: '#2E7D32',
  waxBlue: '#1E5F8C',
  shadow: palette.ink,
  skyTop: '#86CFF0',
  skyHorizon: '#DDF2E9',
  distant: '#8FB89B',
  distantFar: '#B9D4C0',
  flowerPink: '#F29BB5',
  flowerWhite: palette.cream,
  flowerYellow: palette.sun,
  flowerBlue: '#7EC8E3',
  instanceTint: '#FFFFFF',
  keyLight: '#FFF1C9',
  fillLight: '#DCEEFF',
  lampLight: '#FFF0C4',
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
