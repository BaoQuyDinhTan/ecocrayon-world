import type { ComponentType } from 'react'
import { getAsset } from '../assets/registry'
import { HERO_FOOTPRINTS, type HeroZoneId } from '../worldLayout'
import { Factory } from './buildings/Factory'
import { Gallery } from './buildings/Gallery'
import { Garden } from './buildings/Garden'
import { School } from './buildings/School'
import { Studio } from './buildings/Studio'

// One registered silhouette descriptor per hero zone.
const HERO_ASSETS: Record<HeroZoneId, string> = {
  school: 'generated.hero.school',
  garden: 'generated.hero.garden',
  factory: 'generated.hero.factory',
  studio: 'generated.hero.studio',
  gallery: 'generated.hero.gallery',
}

const BUILDINGS: Record<HeroZoneId, ComponentType> = {
  school: School,
  garden: Garden,
  factory: Factory,
  studio: Studio,
  gallery: Gallery,
}

/**
 * A hero building placed at its approved footprint. Each building is built from
 * shared merged primitives, so its authored massing costs four instanced draw
 * calls rather than dozens; the footprint remains its collision authority.
 */
export function HeroBuilding({ zone }: { zone: HeroZoneId }) {
  getAsset(HERO_ASSETS[zone])
  const Building = BUILDINGS[zone]
  const rect = HERO_FOOTPRINTS[zone]
  return (
    <group position={[rect.x, 0, rect.z]}>
      <Building />
    </group>
  )
}
