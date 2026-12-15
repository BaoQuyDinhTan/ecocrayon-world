import { artPalette } from '../../theme'

/**
 * Shared opaque surface settings for the Stage 8 village. Values are plain
 * data so the engine can spread them onto three material elements without a
 * second palette drifting through individual meshes. Matte roughness keeps the
 * storybook paper feel; nothing is transparent except explicit effects.
 */
export const materials = {
  grass: { color: artPalette.ground, roughness: 1, metalness: 0 },
  groundDeep: { color: artPalette.groundDeep, roughness: 1, metalness: 0 },
  groundSun: { color: artPalette.groundSun, roughness: 1, metalness: 0 },
  sun: { color: artPalette.sun, roughness: 0.9, metalness: 0 },
  cream: { color: artPalette.cream, roughness: 0.95, metalness: 0 },
  carrot: { color: artPalette.carrot, roughness: 0.85, metalness: 0 },
  grassLight: { color: artPalette.grassLight, roughness: 1, metalness: 0 },
  grassDark: { color: artPalette.grassDark, roughness: 1, metalness: 0 },
  meadow: { color: artPalette.meadow, roughness: 1, metalness: 0 },
  meadowWarm: { color: artPalette.meadowWarm, roughness: 1, metalness: 0 },
  path: { color: artPalette.path, roughness: 1, metalness: 0 },
  pathLight: { color: artPalette.pathLight, roughness: 1, metalness: 0 },
  pathEdge: { color: artPalette.pathEdge, roughness: 1, metalness: 0 },
  stone: { color: artPalette.stone, roughness: 0.95, metalness: 0 },
  stoneLight: { color: artPalette.stoneLight, roughness: 0.95, metalness: 0 },
  stoneDark: { color: artPalette.stoneDark, roughness: 0.95, metalness: 0 },
  plaster: { color: artPalette.plaster, roughness: 0.95, metalness: 0 },
  plasterWarm: { color: artPalette.plasterWarm, roughness: 0.95, metalness: 0 },
  plasterRose: { color: artPalette.plasterRose, roughness: 0.95, metalness: 0 },
  plasterCool: { color: artPalette.plasterCool, roughness: 0.95, metalness: 0 },
  roof: { color: artPalette.roof, roughness: 0.9, metalness: 0 },
  roofDark: { color: artPalette.roofDark, roughness: 0.9, metalness: 0 },
  roofWarm: { color: artPalette.roofWarm, roughness: 0.9, metalness: 0 },
  timber: { color: artPalette.timber, roughness: 0.9, metalness: 0 },
  timberLight: { color: artPalette.timberLight, roughness: 0.9, metalness: 0 },
  timberDark: { color: artPalette.timberDark, roughness: 0.9, metalness: 0 },
  soil: { color: artPalette.soil, roughness: 1, metalness: 0 },
  soilLight: { color: artPalette.soilLight, roughness: 1, metalness: 0 },
  leaf: { color: artPalette.leaf, roughness: 0.9, metalness: 0 },
  leafLight: { color: artPalette.leafLight, roughness: 0.9, metalness: 0 },
  leafDark: { color: artPalette.leafDark, roughness: 0.9, metalness: 0 },
  leafDeep: { color: artPalette.leafDeep, roughness: 0.9, metalness: 0 },
  water: { color: artPalette.water, roughness: 0.45, metalness: 0 },
  waterDeep: { color: artPalette.waterDeep, roughness: 0.45, metalness: 0 },
  glass: { color: artPalette.glass, roughness: 0.35, metalness: 0 },
  glassDark: { color: artPalette.glassDark, roughness: 0.35, metalness: 0 },
  metal: { color: artPalette.metal, roughness: 0.7, metalness: 0.15 },
  metalLight: { color: artPalette.metalLight, roughness: 0.7, metalness: 0.15 },
  waxRed: { color: artPalette.waxRed, roughness: 0.7, metalness: 0 },
  waxGreen: { color: artPalette.waxGreen, roughness: 0.7, metalness: 0 },
  waxBlue: { color: artPalette.waxBlue, roughness: 0.7, metalness: 0 },
  ink: { color: artPalette.ink, roughness: 0.85, metalness: 0 },
  shadow: { color: artPalette.shadow, roughness: 1, metalness: 0 },
  instanceTint: { color: artPalette.instanceTint, roughness: 0.95, metalness: 0 },
  flowerPink: { color: artPalette.flowerPink, roughness: 0.9, metalness: 0 },
  flowerWhite: { color: artPalette.flowerWhite, roughness: 0.9, metalness: 0 },
  flowerYellow: { color: artPalette.flowerYellow, roughness: 0.9, metalness: 0 },
  flowerBlue: { color: artPalette.flowerBlue, roughness: 0.9, metalness: 0 },
} as const

export type MaterialName = keyof typeof materials
