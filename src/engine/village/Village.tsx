import { getAsset } from '../assets/registry'
import type { HeroZoneId } from '../worldLayout'
import { GardenPlot } from './GardenPlot'
import { HeroBuilding } from './HeroBuilding'
import { Trees } from './props/Tree'
import { Scenery } from './Scenery'
import { Terrain } from './Terrain'
import { ZoneTrigger } from './ZoneTrigger'

const HERO_ZONES: HeroZoneId[] = ['school', 'garden', 'factory', 'studio', 'gallery']

/**
 * The village scene: layered meadow, plaza and sand paths, five hero buildings,
 * the garden plot, instanced vegetation, distant scenery and the world fence.
 * Visual data comes from the shared world layout; none of the Stage 8 decor is
 * a collider, and the approved movement authority is unchanged.
 */
export function Village() {
  getAsset('generated.stage.village')
  getAsset('generated.props.vegetation')
  return (
    <group>
      <Terrain />
      {HERO_ZONES.map((zone) => (
        <HeroBuilding key={zone} zone={zone} />
      ))}
      <GardenPlot />
      <Trees />
      <Scenery />
      <ZoneTrigger />
    </group>
  )
}
