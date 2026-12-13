import { palette } from '../../theme'
import type { Point2 } from '../collision/colliders'
import { WORLD_HALF, ZONE_ANCHORS, type HeroZoneId } from '../worldLayout'
import { HeroBuilding } from './HeroBuilding'
import { GardenPlot } from './GardenPlot'
import { Trees } from './props/Tree'
import { ZoneTrigger } from './ZoneTrigger'

const HERO_ZONES: HeroZoneId[] = ['school', 'garden', 'factory', 'studio', 'gallery']
const PLAZA_RADIUS = 6
const PATH_WIDTH = 1.6

/** A cream walkway from the plaza rim out to a zone anchor. */
function Path({ target }: { target: Point2 }) {
  const reach = Math.hypot(target.x, target.z)
  const start = PLAZA_RADIUS - 0.5
  const center = (start + reach) / 2
  return (
    <mesh
      position={[(target.x / reach) * center, 0.02, (target.z / reach) * center]}
      rotation={[0, Math.atan2(target.x, target.z), 0]}
    >
      <boxGeometry args={[PATH_WIDTH, 0.04, reach - start]} />
      <meshLambertMaterial color={palette.cream} />
    </mesh>
  )
}

/** The soft world-bound fence sitting just outside the ±30 playfield. */
function BoundaryFence() {
  const at = WORLD_HALF + 0.2
  return (
    <group>
      <mesh position={[0, 0.35, at]}>
        <boxGeometry args={[2 * at + 0.4, 0.5, 0.18]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      <mesh position={[0, 0.35, -at]}>
        <boxGeometry args={[2 * at + 0.4, 0.5, 0.18]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      <mesh position={[at, 0.35, 0]}>
        <boxGeometry args={[0.18, 0.5, 2 * at + 0.4]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      <mesh position={[-at, 0.35, 0]}>
        <boxGeometry args={[0.18, 0.5, 2 * at + 0.4]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
    </group>
  )
}

/**
 * The village scene: flat leaf ground, cream plaza, five hero buildings
 * ringing it, walkways out to each zone, instanced vegetation and the world
 * fence. Geometry comes straight from the world layout so colliders always
 * match what is on screen.
 */
export function Village() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[62, 62]} />
        <meshLambertMaterial color={palette.leaf} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[PLAZA_RADIUS, 48]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      {HERO_ZONES.map((zone) => (
        <Path key={zone} target={ZONE_ANCHORS[zone]} />
      ))}
      {HERO_ZONES.map((zone) => (
        <HeroBuilding key={zone} zone={zone} />
      ))}
      <GardenPlot />
      <Trees />
      <BoundaryFence />
      <ZoneTrigger />
    </group>
  )
}
