import { RoundedBox } from '@react-three/drei'
import type { ComponentType } from 'react'
import { useGame } from '../../game/store'
import { isUnlocked } from '../../game/world'
import { palette } from '../../theme'
import { getAsset } from '../assets/registry'
import {
  GARDEN_FENCE,
  GARDEN_GATE_BAR,
  GARDEN_GATE_PILLARS,
  HERO_FOOTPRINTS,
  type HeroZoneId,
  type Rectangle,
} from '../worldLayout'

// One registered silhouette descriptor per hero zone (plan Task 8).
const HERO_ASSETS: Record<HeroZoneId, string> = {
  school: 'generated.hero.school', // bell tower
  garden: 'generated.hero.garden', // gate
  factory: 'generated.hero.factory', // chimney
  studio: 'generated.hero.studio', // easel
  gallery: 'generated.hero.gallery', // frame
}

type Face = 'north' | 'south' | 'east' | 'west'

interface PlateProps {
  face: Face
  rect: Rectangle
  /** Offset along the face, away from its centre. */
  shift?: number
  y: number
  width: number
  height: number
  color: string
}

/** A thin panel (door or window) mounted on one face of a building. */
function Plate({ face, rect, shift = 0, y, width, height, color }: PlateProps) {
  // 0.08 offset keeps the plate's back face clear of the wall surface.
  const position: [number, number, number] = face === 'north'
    ? [shift, y, -rect.hd - 0.08]
    : face === 'south'
      ? [shift, y, rect.hd + 0.08]
      : face === 'east'
        ? [rect.hw + 0.08, y, shift]
        : [-rect.hw - 0.08, y, shift]
  const args: [number, number, number] = face === 'north' || face === 'south'
    ? [width, height, 0.14]
    : [0.14, height, width]
  return (
    <RoundedBox args={args} radius={0.04} smoothness={2} position={position}>
      <meshLambertMaterial color={color} />
    </RoundedBox>
  )
}

function Door({ face, rect, shift = 0 }: { face: Face; rect: Rectangle; shift?: number }) {
  return <Plate face={face} rect={rect} shift={shift} y={0.78} width={0.95} height={1.56} color={palette.ink} />
}

interface WindowProps {
  face: Face
  rect: Rectangle
  shift?: number
  y?: number
}

function Window({ face, rect, shift, y = 1.9 }: WindowProps) {
  return <Plate face={face} rect={rect} shift={shift} y={y} width={0.6} height={0.6} color={palette.sky} />
}

function Walls({ rect, height }: { rect: Rectangle; height: number }) {
  return (
    <RoundedBox args={[rect.hw * 2, height, rect.hd * 2]} radius={0.12} smoothness={2} position={[0, height / 2, 0]}>
      <meshLambertMaterial color={palette.cream} />
    </RoundedBox>
  )
}

/** School at the north of the ring: gabled roof, bell tower, door facing the plaza. */
function School() {
  const rect = HERO_FOOTPRINTS.school
  return (
    <group>
      <Walls rect={rect} height={3} />
      {/* two roof slabs meeting at a ridge that runs along x; raised so the
          wall's top corners clear the roof plane at the eaves */}
      <RoundedBox args={[7.6, 0.24, 3.2]} radius={0.08} smoothness={2} position={[0, 3.9, -1.35]} rotation={[-0.62, 0, 0]}>
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      <RoundedBox args={[7.6, 0.24, 3.2]} radius={0.08} smoothness={2} position={[0, 3.9, 1.35]} rotation={[0.62, 0, 0]}>
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      {/* bell tower rising through the ridge */}
      <RoundedBox args={[1.5, 2.3, 1.5]} radius={0.1} smoothness={2} position={[0, 4.3, -1]}>
        <meshLambertMaterial color={palette.cream} />
      </RoundedBox>
      <mesh position={[0, 5.85, -1]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.15, 0.8, 4]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
      <mesh position={[0, 4.8, -0.2]}>
        <sphereGeometry args={[0.2, 10, 8]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
      <Door face="south" rect={rect} />
      <Window face="south" rect={rect} shift={-2.2} />
      <Window face="south" rect={rect} shift={2.2} />
    </group>
  )
}

/** Garden at the east of the ring: fenced plot whose open gate faces the plaza. */
function Garden() {
  const rect = HERO_FOOTPRINTS.garden
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))
  // Layout rects are absolute; positions inside this group are relative to the
  // plot centre (rect.x, rect.z), keeping visuals and colliders in lockstep.
  // Raised beds sit east of the gate path; visual only until Stage 3 gameplay.
  const beds: Array<[number, number]> = [
    [1.8, -1.8],
    [1.8, 1.8],
    [3, 0],
  ]
  const gatePost = GARDEN_GATE_PILLARS[0]!
  return (
    <group>
      {GARDEN_FENCE.map((segment, index) => (
        <RoundedBox
          key={index}
          args={[segment.hw * 2, 0.55, segment.hd * 2]}
          radius={0.05}
          smoothness={2}
          position={[segment.x - rect.x, 0.62, segment.z - rect.z]}
        >
          <meshLambertMaterial color={palette.cream} />
        </RoundedBox>
      ))}
      {GARDEN_GATE_PILLARS.map((pillar, index) => (
        <group key={index}>
          <RoundedBox args={[0.7, 2.4, 0.7]} radius={0.08} smoothness={2} position={[pillar.x - rect.x, 1.2, pillar.z - rect.z]}>
            <meshLambertMaterial color={palette.cream} />
          </RoundedBox>
          <RoundedBox args={[0.82, 0.16, 0.82]} radius={0.04} smoothness={2} position={[pillar.x - rect.x, 2.48, pillar.z - rect.z]}>
            <meshLambertMaterial color={palette.leaf} />
          </RoundedBox>
        </group>
      ))}
      {/* arch bridging the two posts over the open gate */}
      <RoundedBox args={[0.5, 0.4, 3.2]} radius={0.08} smoothness={2} position={[gatePost.x - rect.x, 2.72, 0]}>
        <meshLambertMaterial color={palette.leaf} />
      </RoundedBox>
      {beds.map(([x, z], index) => (
        <RoundedBox key={index} args={[2, 0.5, 1.1]} radius={0.08} smoothness={2} position={[x, 0.25, z]}>
          <meshLambertMaterial color={palette.ink} />
        </RoundedBox>
      ))}
      {/* watering can waiting inside the gate */}
      <mesh position={[-2.9, 0.28, -1.2]}>
        <cylinderGeometry args={[0.3, 0.32, 0.55, 12]} />
        <meshLambertMaterial color={palette.sky} />
      </mesh>
      <mesh position={[-3.22, 0.5, -1.2]} rotation={[0, 0, 0.7]}>
        <cylinderGeometry args={[0.05, 0.05, 0.55, 8]} />
        <meshLambertMaterial color={palette.sky} />
      </mesh>
      {!gardenUnlocked && <ClosedGate rect={rect} />}
    </group>
  )
}

/**
 * The locked gate: a closed bar matching `GARDEN_GATE_BAR` plus a blank
 * signboard. The readable locked text is player-facing copy and lives in the
 * HUD prompt, never in the engine layer.
 */
function ClosedGate({ rect }: { rect: Rectangle }) {
  const x = GARDEN_GATE_BAR.x - rect.x
  const z = GARDEN_GATE_BAR.z - rect.z
  return (
    <group>
      <RoundedBox
        args={[GARDEN_GATE_BAR.hw * 2, 1.5, GARDEN_GATE_BAR.hd * 2]}
        radius={0.05}
        smoothness={2}
        position={[x, 0.8, z]}
      >
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      {[0.45, 1.1].map((y) => (
        <RoundedBox
          key={y}
          args={[GARDEN_GATE_BAR.hw * 2 + 0.04, 0.12, GARDEN_GATE_BAR.hd * 2 + 0.04]}
          radius={0.03}
          smoothness={2}
          position={[x, y, z]}
        >
          <meshLambertMaterial color={palette.ink} />
        </RoundedBox>
      ))}
      {/* signboard hanging on the plaza side of the bar */}
      <group position={[x - 0.18, 1.95, z]}>
        <RoundedBox args={[0.12, 0.8, 1.3]} radius={0.04} smoothness={2}>
          <meshLambertMaterial color={palette.cream} />
        </RoundedBox>
        <mesh position={[-0.08, 0.12, 0]}>
          <boxGeometry args={[0.04, 0.32, 0.1]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        <mesh position={[-0.08, -0.16, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
      </group>
    </group>
  )
}

/** Factory at the south-east: flat roof and a tall chimney in the back corner. */
function Factory() {
  const rect = HERO_FOOTPRINTS.factory
  return (
    <group>
      <Walls rect={rect} height={3.2} />
      <RoundedBox args={[8.5, 0.35, 6.5]} radius={0.1} smoothness={2} position={[0, 3.37, 0]}>
        <meshLambertMaterial color={palette.ink} />
      </RoundedBox>
      <mesh position={[2.4, 5, 1.8]}>
        <cylinderGeometry args={[0.55, 0.62, 3.6, 12]} />
        <meshLambertMaterial color={palette.ink} />
      </mesh>
      <mesh position={[2.4, 6.55, 1.8]}>
        <cylinderGeometry args={[0.68, 0.68, 0.5, 12]} />
        <meshLambertMaterial color={palette.carrot} />
      </mesh>
      <Door face="north" rect={rect} />
      <Window face="north" rect={rect} shift={-2.4} />
      <Window face="north" rect={rect} shift={2.4} />
      <Window face="west" rect={rect} shift={1} />
    </group>
  )
}

/** Studio at the south-west: an easel A-frame on the roof, canvas facing the plaza. */
function Studio() {
  const rect = HERO_FOOTPRINTS.studio
  return (
    <group>
      <Walls rect={rect} height={2.8} />
      <RoundedBox args={[2.4, 2.6, 0.28]} radius={0.08} smoothness={2} position={[0, 3.6, 0.55]} rotation={[-0.5, 0, 0]}>
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      <RoundedBox args={[2.4, 2.6, 0.28]} radius={0.08} smoothness={2} position={[0, 3.6, -0.55]} rotation={[0.5, 0, 0]}>
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      <RoundedBox args={[1.5, 1.15, 0.08]} radius={0.03} smoothness={2} position={[0, 3.55, -0.78]} rotation={[0.5, 0, 0]}>
        <meshLambertMaterial color={palette.cream} />
      </RoundedBox>
      <RoundedBox args={[2, 0.14, 0.14]} radius={0.04} smoothness={2} position={[0, 3.3, -1.02]}>
        <meshLambertMaterial color={palette.carrot} />
      </RoundedBox>
      <Door face="north" rect={rect} />
      <Window face="north" rect={rect} shift={-1.9} />
      <Window face="north" rect={rect} shift={1.9} />
    </group>
  )
}

/** Gallery at the west: a giant picture frame on the plaza-facing wall. */
function Gallery() {
  const rect = HERO_FOOTPRINTS.gallery
  return (
    <group>
      <Walls rect={rect} height={3} />
      {/* frame bars crown the east wall slightly, like a mounted painting */}
      <RoundedBox args={[0.14, 0.4, 2.9]} radius={0.04} smoothness={2} position={[3.58, 3, -1.25]}>
        <meshLambertMaterial color={palette.ink} />
      </RoundedBox>
      <RoundedBox args={[0.14, 0.4, 2.9]} radius={0.04} smoothness={2} position={[3.58, 0.5, -1.25]}>
        <meshLambertMaterial color={palette.ink} />
      </RoundedBox>
      <RoundedBox args={[0.14, 2.9, 0.4]} radius={0.04} smoothness={2} position={[3.58, 1.75, -1.25]}>
        <meshLambertMaterial color={palette.ink} />
      </RoundedBox>
      <RoundedBox args={[0.14, 2.9, 0.4]} radius={0.04} smoothness={2} position={[3.58, 1.75, 1.25]}>
        <meshLambertMaterial color={palette.ink} />
      </RoundedBox>
      <RoundedBox args={[0.1, 2.5, 2.5]} radius={0.03} smoothness={2} position={[3.53, 1.75, 0]}>
        <meshLambertMaterial color={palette.cream} />
      </RoundedBox>
      {/* a sun and a leaf dab hanging in the frame */}
      <mesh position={[3.66, 2.2, -0.4]}>
        <sphereGeometry args={[0.3, 12, 10]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
      <mesh position={[3.66, 1.25, 0.5]} scale={[0.14, 0.28, 0.28]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color={palette.leaf} flatShading />
      </mesh>
      <Door face="east" rect={rect} shift={1.9} />
      <Window face="north" rect={rect} shift={-1.8} />
    </group>
  )
}

const BUILDINGS: Record<HeroZoneId, ComponentType> = {
  school: School,
  garden: Garden,
  factory: Factory,
  studio: Studio,
  gallery: Gallery,
}

/**
 * A hero building, placed at its layout footprint. Everything is built from
 * palette-coloured rounded primitives (no models, no textures) with one
 * distinct silhouette per zone, and the footprint doubles as its collider.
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
