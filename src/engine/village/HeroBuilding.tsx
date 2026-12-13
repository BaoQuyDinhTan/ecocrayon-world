import { RoundedBox } from '@react-three/drei'
import type { ComponentType } from 'react'
import { useGame } from '../../game/store'
import { isUnlocked } from '../../game/world'
import { palette } from '../../theme'
import { getAsset } from '../assets/registry'
import {
  GARDEN_ARCH_BOX,
  GARDEN_GATE_BOX,
  GARDEN_GATE_SIGN_BOX,
  GARDEN_GATE_SIGN_DOT,
  GARDEN_GATE_SIGN_STEM,
  GARDEN_GATE_TRIM_BOXES,
  GARDEN_POST_BOXES,
  GARDEN_POST_CAP_BOXES,
  GARDEN_RAIL_BOXES,
  HERO_FOOTPRINTS,
  type HeroZoneId,
  type LayoutBox,
  type Rectangle,
} from '../worldLayout'
import { GARDEN_BED_LOCAL, GARDEN_CAN_LOCAL } from './gardenPoints'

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

// Garden layout boxes are world-space; the building group is at the plot centre.
function gardenPosition({ position: [x, y, z] }: LayoutBox): [number, number, number] {
  const rect = HERO_FOOTPRINTS.garden
  return [x - rect.x, y, z - rect.z]
}

function GardenBox({ box, radius, color }: { box: LayoutBox; radius: number; color: string }) {
  return (
    <RoundedBox args={box.size} radius={radius} smoothness={2} position={gardenPosition(box)}>
      <meshLambertMaterial color={color} />
    </RoundedBox>
  )
}

/** Garden at the east of the ring: fenced plot whose open gate faces the plaza. */
function Garden() {
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))
  // Raised beds sit east of the gate path; the first is the gameplay bed.
  const beds: Array<[number, number]> = [
    [GARDEN_BED_LOCAL.x, GARDEN_BED_LOCAL.z],
    [1.8, 1.8],
    [3, 0],
  ]
  return (
    <group>
      {GARDEN_RAIL_BOXES.map((box, index) => (
        <GardenBox key={index} box={box} radius={0.05} color={palette.cream} />
      ))}
      {GARDEN_POST_BOXES.map((box, index) => (
        <GardenBox key={index} box={box} radius={0.08} color={palette.cream} />
      ))}
      {GARDEN_POST_CAP_BOXES.map((box, index) => (
        <GardenBox key={index} box={box} radius={0.04} color={palette.leaf} />
      ))}
      {/* arch bridging the two posts over the open gate */}
      <GardenBox box={GARDEN_ARCH_BOX} radius={0.08} color={palette.leaf} />
      {beds.map(([x, z], index) => (
        <RoundedBox key={index} args={[2, 0.5, 1.1]} radius={0.08} smoothness={2} position={[x, 0.25, z]}>
          <meshLambertMaterial color={palette.ink} />
        </RoundedBox>
      ))}
      {/* watering can waiting inside the gate */}
      <mesh position={[GARDEN_CAN_LOCAL.x, 0.28, GARDEN_CAN_LOCAL.z]}>
        <cylinderGeometry args={[0.3, 0.32, 0.55, 12]} />
        <meshLambertMaterial color={palette.sky} />
      </mesh>
      <mesh position={[GARDEN_CAN_LOCAL.x - 0.32, 0.5, GARDEN_CAN_LOCAL.z]} rotation={[0, 0, 0.7]}>
        <cylinderGeometry args={[0.05, 0.05, 0.55, 8]} />
        <meshLambertMaterial color={palette.sky} />
      </mesh>
      {!gardenUnlocked && <ClosedGate />}
    </group>
  )
}

/**
 * The locked gate: a closed bar matching `GARDEN_GATE_BAR` plus a blank
 * signboard. The readable locked text is player-facing copy and lives in the
 * HUD prompt, never in the engine layer.
 */
function ClosedGate() {
  return (
    <group>
      <GardenBox box={GARDEN_GATE_BOX} radius={0.05} color={palette.carrot} />
      {GARDEN_GATE_TRIM_BOXES.map((box, index) => (
        <GardenBox key={index} box={box} radius={0.03} color={palette.ink} />
      ))}
      {/* signboard hanging on the plaza side of the bar */}
      <GardenBox box={GARDEN_GATE_SIGN_BOX} radius={0.04} color={palette.cream} />
      <mesh position={gardenPosition(GARDEN_GATE_SIGN_STEM)}>
        <boxGeometry args={GARDEN_GATE_SIGN_STEM.size} />
        <meshLambertMaterial color={palette.ink} />
      </mesh>
      <mesh position={gardenPosition(GARDEN_GATE_SIGN_DOT)}>
        <sphereGeometry args={[GARDEN_GATE_SIGN_DOT.size[0] / 2, 8, 8]} />
        <meshLambertMaterial color={palette.ink} />
      </mesh>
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
