import type { CopyKey } from '../../../game/data/copy.vi'
import { artPalette, palette } from '../../../theme'

export interface PaintSwatch {
  id: string
  color: string
  nameKey: CopyKey
}

/**
 * Eight named colours for the studio. Six come from the shared palette; the
 * darker leaf and deep sky are derived family shades, and the red matches the
 * factory's accepted wax colour.
 */
export const STUDIO_PALETTE = [
  { id: 'leaf', color: palette.leaf, nameKey: 'studio.colour.leaf' },
  { id: 'leaf-dark', color: artPalette.waxGreen, nameKey: 'studio.colour.leafDark' },
  { id: 'sun', color: palette.sun, nameKey: 'studio.colour.sun' },
  { id: 'carrot', color: palette.carrot, nameKey: 'studio.colour.carrot' },
  { id: 'sky', color: palette.sky, nameKey: 'studio.colour.sky' },
  { id: 'sky-deep', color: artPalette.waxBlue, nameKey: 'studio.colour.skyDeep' },
  { id: 'ink', color: palette.ink, nameKey: 'studio.colour.ink' },
  { id: 'red', color: artPalette.waxRed, nameKey: 'studio.colour.red' },
] as const satisfies readonly PaintSwatch[]

export const DEFAULT_STUDIO_COLOUR = STUDIO_PALETTE[0].color

export const PAPER_COLOUR = palette.cream

export const CURSOR_COLOUR = palette.ink

export const BRUSHES = [6, 14, 26] as const

export type BrushSize = (typeof BRUSHES)[number]

export const DEFAULT_BRUSH: BrushSize = 14
