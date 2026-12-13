import type { RefObject } from 'react'
import type { Group } from 'three'
import { artPalette, palette } from '../../theme'

/**
 * The joints `Player` animates. `body` carries the hop and walk lift, `upper`
 * the idle breath, `head` the resting bob, and the arm/leg groups pivot at the
 * shoulders and hips. Knees and elbows are the only two-segment joints.
 */
export interface PlayerPartRefs {
  body: RefObject<Group | null>
  upper: RefObject<Group | null>
  head: RefObject<Group | null>
  armLeft: RefObject<Group | null>
  armRight: RefObject<Group | null>
  elbowLeft: RefObject<Group | null>
  elbowRight: RefObject<Group | null>
  legLeft: RefObject<Group | null>
  legRight: RefObject<Group | null>
  kneeLeft: RefObject<Group | null>
  kneeRight: RefObject<Group | null>
}

const PRESET_COLORS = [palette.leaf, palette.sky, palette.sun] as const

/** Head-group origin shared with the per-frame animation. */
export const PLAYER_HEAD_HEIGHT = 1.21

const SKIN = palette.cream
const INK = palette.ink
const CHEEK = artPalette.flowerPink
const SHOE = artPalette.timberDark
const APRON = palette.cream
const POCKET = artPalette.plasterWarm
const PIGMENT = palette.carrot
const PIGMENT_DEEP = artPalette.waxRed

function Arm({ side, color, shoulderRef, elbowRef }: {
  side: -1 | 1
  color: string
  shoulderRef: RefObject<Group | null>
  elbowRef: RefObject<Group | null>
}) {
  return (
    <group ref={shoulderRef} position={[side * 0.285, 0.95, 0]}>
      <mesh position={[0, -0.1, 0]}>
        <capsuleGeometry args={[0.07, 0.08, 4, 8]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.2, 0]}>
        <mesh position={[0, -0.07, 0]}>
          <capsuleGeometry args={[0.06, 0.06, 4, 8]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <sphereGeometry args={[0.072, 8, 6]} />
          <meshLambertMaterial color={SKIN} />
        </mesh>
      </group>
    </group>
  )
}

function Leg({ side, hipRef, kneeRef }: {
  side: -1 | 1
  hipRef: RefObject<Group | null>
  kneeRef: RefObject<Group | null>
}) {
  return (
    <group ref={hipRef} position={[side * 0.13, 0.46, 0]}>
      <mesh position={[0, -0.11, 0]}>
        <capsuleGeometry args={[0.075, 0.09, 4, 8]} />
        <meshLambertMaterial color={INK} />
      </mesh>
      <group ref={kneeRef} position={[0, -0.22, 0]}>
        <mesh position={[0, -0.08, 0]}>
          <capsuleGeometry args={[0.068, 0.06, 4, 8]} />
          <meshLambertMaterial color={INK} />
        </mesh>
        {/* Oversized rounded shoe, toe toward +Z (the yaw-0 heading). */}
        <mesh position={[0, -0.17, 0.06]}>
          <boxGeometry args={[0.22, 0.14, 0.34]} />
          <meshLambertMaterial color={SHOE} />
        </mesh>
      </group>
    </group>
  )
}

function LeafCap() {
  return (
    <group position={[0, 0.12, 0]}>
      <mesh position={[0, 0.07, 0]} scale={[1.02, 0.6, 1.02]}>
        <sphereGeometry args={[0.235, 12, 8]} />
        <meshLambertMaterial color={palette.leaf} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.205, 0.215, 0.055, 14]} />
        <meshLambertMaterial color={artPalette.leafDark} />
      </mesh>
      <mesh position={[0, -0.01, 0.2]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.3, 0.03, 0.16]} />
        <meshLambertMaterial color={artPalette.leafDark} />
      </mesh>
      {/* Two flat leaf blades break the round silhouette from every angle. */}
      <mesh position={[-0.05, 0.18, 0]} rotation={[0, 0, 0.18]}>
        <cylinderGeometry args={[0.012, 0.016, 0.1, 5]} />
        <meshLambertMaterial color={artPalette.leafDark} />
      </mesh>
      <mesh position={[-0.115, 0.245, 0]} rotation={[0.15, 0.25, 0.5]} scale={[1.55, 0.3, 0.85]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshLambertMaterial color={artPalette.leafLight} />
      </mesh>
      <mesh position={[0.06, 0.2, 0.01]} rotation={[0, 0, -0.28]}>
        <cylinderGeometry args={[0.011, 0.015, 0.09, 5]} />
        <meshLambertMaterial color={artPalette.leafDark} />
      </mesh>
      <mesh position={[0.125, 0.248, 0.01]} rotation={[-0.15, -0.25, -0.65]} scale={[1.5, 0.3, 0.85]}>
        <sphereGeometry args={[0.062, 8, 6]} />
        <meshLambertMaterial color={artPalette.leafLight} />
      </mesh>
    </group>
  )
}

function CloudCap() {
  return (
    <group position={[0, 0.12, 0]}>
      <mesh position={[0, 0.07, 0]} scale={[1.03, 0.52, 1.03]}>
        <sphereGeometry args={[0.235, 12, 8]} />
        <meshLambertMaterial color={palette.sky} />
      </mesh>
      <mesh position={[0, -0.005, 0]}>
        <cylinderGeometry args={[0.205, 0.215, 0.05, 14]} />
        <meshLambertMaterial color={artPalette.waterDeep} />
      </mesh>
      {/* Soft rounded brim, not the flat leaf visor. */}
      <mesh position={[0, -0.01, 0.14]} scale={[1, 0.8, 1.4]}>
        <cylinderGeometry args={[0.17, 0.17, 0.034, 14]} />
        <meshLambertMaterial color={artPalette.flowerBlue} />
      </mesh>
      {/* A cream cloud puffs out past the cap so the silhouette reads as sky. */}
      <mesh position={[0, 0.17, 0]} scale={[1.3, 0.9, 1]}>
        <sphereGeometry args={[0.09, 8, 6]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      <mesh position={[-0.18, 0.12, 0.01]} scale={[1.05, 0.9, 1]}>
        <sphereGeometry args={[0.065, 8, 6]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
      <mesh position={[0.18, 0.12, -0.01]} scale={[1.05, 0.9, 1]}>
        <sphereGeometry args={[0.065, 8, 6]} />
        <meshLambertMaterial color={palette.cream} />
      </mesh>
    </group>
  )
}

function SunHat() {
  return (
    <group position={[0, 0.12, 0]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.034, 18]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.168, 0.172, 0.045, 14]} />
        <meshLambertMaterial color={PIGMENT_DEEP} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.15, 0.162, 0.105, 14]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
    </group>
  )
}

function Head({ headRef, preset }: { headRef: RefObject<Group | null>; preset: 0 | 1 | 2 }) {
  return (
    <group ref={headRef} position={[0, PLAYER_HEAD_HEIGHT, 0]}>
      <mesh scale={[1.02, 0.96, 0.92]}>
        <sphereGeometry args={[0.235, 14, 10]} />
        <meshLambertMaterial color={SKIN} />
      </mesh>
      {/* Ears stay visible under the cap bands. */}
      <mesh position={[-0.228, -0.01, 0]} scale={[0.55, 0.8, 0.8]}>
        <sphereGeometry args={[0.045, 6, 5]} />
        <meshLambertMaterial color={SKIN} />
      </mesh>
      <mesh position={[0.228, -0.01, 0]} scale={[0.55, 0.8, 0.8]}>
        <sphereGeometry args={[0.045, 6, 5]} />
        <meshLambertMaterial color={SKIN} />
      </mesh>
      <mesh position={[-0.12, -0.045, 0.171]} scale={[1, 0.75, 0.5]}>
        <sphereGeometry args={[0.048, 7, 5]} />
        <meshLambertMaterial color={CHEEK} />
      </mesh>
      <mesh position={[0.12, -0.045, 0.171]} scale={[1, 0.75, 0.5]}>
        <sphereGeometry args={[0.048, 7, 5]} />
        <meshLambertMaterial color={CHEEK} />
      </mesh>
      <mesh position={[-0.082, 0.018, 0.197]}>
        <sphereGeometry args={[0.028, 7, 5]} />
        <meshLambertMaterial color={INK} />
      </mesh>
      <mesh position={[0.082, 0.018, 0.197]}>
        <sphereGeometry args={[0.028, 7, 5]} />
        <meshLambertMaterial color={INK} />
      </mesh>
      {/* Half-torus, rotated so the arc bows down into a smile. */}
      <mesh position={[0, -0.062, 0.203]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.045, 0.011, 5, 10, Math.PI]} />
        <meshLambertMaterial color={INK} />
      </mesh>
      {preset === 0 ? <LeafCap /> : preset === 1 ? <CloudCap /> : <SunHat />}
    </group>
  )
}

/**
 * The player's presentational body. It owns no state: `Player` drives every
 * articulated group through `parts` in `useFrame`, and preset selection only
 * chooses the identity colour and the leaf/cloud/sun hat silhouette.
 */
export function PlayerModel({ preset, parts }: { preset: 0 | 1 | 2; parts: PlayerPartRefs }) {
  const identity = PRESET_COLORS[preset]
  return (
    <group ref={parts.body}>
      <Leg side={-1} hipRef={parts.legLeft} kneeRef={parts.kneeLeft} />
      <Leg side={1} hipRef={parts.legRight} kneeRef={parts.kneeRight} />
      <group ref={parts.upper}>
        {/* Small torso, cream apron panel, and the story's pigment patch behind. */}
        <mesh position={[0, 0.76, 0]}>
          <capsuleGeometry args={[0.225, 0.2, 5, 10]} />
          <meshLambertMaterial color={identity} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.075, 0.085, 0.07, 10]} />
          <meshLambertMaterial color={SKIN} />
        </mesh>
        <mesh position={[0, 0.75, 0.208]}>
          <boxGeometry args={[0.285, 0.38, 0.045]} />
          <meshLambertMaterial color={APRON} />
        </mesh>
        <mesh position={[0, 0.63, 0.237]}>
          <boxGeometry args={[0.16, 0.1, 0.022]} />
          <meshLambertMaterial color={POCKET} />
        </mesh>
        <mesh position={[-0.055, 0.84, -0.212]} scale={[1, 1.25, 0.22]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshLambertMaterial color={PIGMENT} />
        </mesh>
        <mesh position={[0.055, 0.79, -0.222]} scale={[1, 0.85, 0.2]}>
          <sphereGeometry args={[0.055, 7, 5]} />
          <meshLambertMaterial color={PIGMENT_DEEP} />
        </mesh>
        <Arm side={-1} color={identity} shoulderRef={parts.armLeft} elbowRef={parts.elbowLeft} />
        <Arm side={1} color={identity} shoulderRef={parts.armRight} elbowRef={parts.elbowRight} />
        <Head headRef={parts.head} preset={preset} />
      </group>
    </group>
  )
}
