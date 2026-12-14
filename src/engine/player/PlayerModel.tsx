import { Merged } from '@react-three/drei'
import type { RefObject } from 'react'
import type { Group } from 'three'
import { artPalette, palette } from '../../theme'
import { MERGED_MESHES } from '../village/buildings/shared'

/**
 * The joints `Player` animates. `body` carries the grounded bob and hop lift,
 * `upper` the idle breath and lean, `head` the resting nod/tilt, and the
 * arm/leg groups pivot at the shoulders and hips. Knees and elbows are the
 * only two-segment joints.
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

const SKIN = artPalette.skin
const SKIN_SHADE = artPalette.skinShade
const INK = palette.ink
const HAIR = artPalette.hair
const CHEEK = artPalette.flowerPink
const SHOE = artPalette.timberDark
const APRON = artPalette.chalk
const POCKET = artPalette.paperShadow
const PIGMENT = palette.carrot
const PIGMENT_DEEP = artPalette.waxRed

function Arm({ side, color, shoulderRef, elbowRef }: {
  side: -1 | 1
  color: string
  shoulderRef: RefObject<Group | null>
  elbowRef: RefObject<Group | null>
}) {
  return (
    <group ref={shoulderRef} position={[side * 0.278, 0.93, 0]}>
      {/* Short sleeve, bare forearm and rounded hand read clearly against the shirt. */}
      <mesh position={[0, -0.07, 0]}>
        <capsuleGeometry args={[0.071, 0.055, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.88} metalness={0} />
      </mesh>
      <mesh position={[0, -0.155, 0]}>
        <sphereGeometry args={[0.07, 10, 7]} />
        <meshStandardMaterial color={color} roughness={0.88} metalness={0} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.185, 0]}>
        <mesh position={[0, -0.065, 0]}>
          <capsuleGeometry args={[0.055, 0.07, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, -0.155, 0.008]}>
          <sphereGeometry args={[0.068, 10, 7]} />
          <meshStandardMaterial color={SKIN} roughness={0.9} metalness={0} />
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
    <group ref={hipRef} position={[side * 0.118, 0.46, 0]}>
      {/* Dark shorts over warm bare shins and rounded explorer shoes. */}
      <mesh position={[0, -0.09, 0]}>
        <capsuleGeometry args={[0.079, 0.07, 4, 8]} />
        <meshStandardMaterial color={INK} roughness={0.9} metalness={0} />
      </mesh>
      <group ref={kneeRef} position={[0, -0.2, 0]}>
        <mesh position={[0, -0.075, 0]}>
          <capsuleGeometry args={[0.064, 0.06, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, -0.175, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.078, 0.15, 4, 9]} />
          <meshStandardMaterial color={SHOE} roughness={0.85} metalness={0} />
        </mesh>
        <mesh position={[0, -0.235, 0.09]}>
          <boxGeometry args={[0.145, 0.044, 0.22]} />
          <meshStandardMaterial color={artPalette.timber} roughness={0.9} metalness={0} />
        </mesh>
      </group>
    </group>
  )
}

const PLAYER_MESHES = [MERGED_MESHES[0]!, MERGED_MESHES[1]!, MERGED_MESHES[3]!]

/** Face, ears, cheeks, hair, nose and preset hats, batched into three draws. */
function Head({ headRef, preset }: { headRef: RefObject<Group | null>; preset: 0 | 1 | 2 }) {
  return (
    <group ref={headRef} position={[0, PLAYER_HEAD_HEIGHT, 0]}>
      <Merged meshes={PLAYER_MESHES}>
        {(Box, Cylinder, Sphere) => (
          <>
            <Sphere scale={[0.238, 0.228, 0.218]} color={SKIN} />
            <Sphere position={[-0.228, -0.008, 0]} scale={[0.025, 0.037, 0.036]} color={SKIN} />
            <Sphere position={[0.228, -0.008, 0]} scale={[0.025, 0.037, 0.036]} color={SKIN} />
            <Sphere position={[-0.225, -0.006, 0.014]} scale={[0.011, 0.02, 0.018]} color={SKIN_SHADE} />
            <Sphere position={[0.225, -0.006, 0.014]} scale={[0.011, 0.02, 0.018]} color={SKIN_SHADE} />
            <Sphere position={[-0.118, -0.058, 0.172]} scale={[0.046, 0.034, 0.022]} color={CHEEK} />
            <Sphere position={[0.118, -0.058, 0.172]} scale={[0.046, 0.034, 0.022]} color={CHEEK} />
            <Sphere position={[-0.08, 0.016, 0.196]} scale={[0.03, 0.032, 0.028]} color={INK} />
            <Sphere position={[0.08, 0.016, 0.196]} scale={[0.03, 0.032, 0.028]} color={INK} />
            <Sphere position={[-0.071, 0.028, 0.219]} scale={[0.009, 0.009, 0.008]} color={artPalette.cream} />
            <Sphere position={[0.089, 0.028, 0.219]} scale={[0.009, 0.009, 0.008]} color={artPalette.cream} />
            <Box position={[-0.083, 0.074, 0.191]} rotation={[0, 0, -0.14]} scale={[0.068, 0.017, 0.022]} color={HAIR} />
            <Box position={[0.083, 0.074, 0.191]} rotation={[0, 0, 0.14]} scale={[0.068, 0.017, 0.022]} color={HAIR} />
            <Sphere position={[0, -0.006, 0.216]} scale={[0.03, 0.027, 0.026]} color={SKIN_SHADE} />
            {/* Hair fringe and side tufts peek out under every cap. */}
            <Sphere position={[-0.13, 0.095, 0.148]} scale={[0.075, 0.045, 0.06]} color={HAIR} />
            <Sphere position={[0.13, 0.095, 0.148]} scale={[0.075, 0.045, 0.06]} color={HAIR} />
            <Sphere position={[-0.198, 0.045, 0.065]} scale={[0.035, 0.085, 0.06]} color={HAIR} />
            <Sphere position={[0.198, 0.045, 0.065]} scale={[0.035, 0.085, 0.06]} color={HAIR} />

            {preset === 0 && (
              <group position={[0, 0.12, 0]}>
                <Sphere position={[0, 0.065, 0]} scale={[0.239, 0.14, 0.239]} color={palette.leaf} />
                <Cylinder position={[0, 0.004, 0]} scale={[0.222, 0.05, 0.222]} color={artPalette.leafDark} />
                <Box position={[0, -0.008, 0.2]} rotation={[-0.08, 0, 0]} scale={[0.3, 0.032, 0.16]} color={artPalette.leafDark} />
                <Sphere position={[0, 0.205, 0]} scale={[0.032, 0.022, 0.032]} color={artPalette.leafDark} />
                <Cylinder position={[-0.05, 0.18, 0]} rotation={[0, 0, 0.18]} scale={[0.012, 0.1, 0.016]} color={artPalette.leafDark} />
                <Sphere position={[-0.115, 0.245, 0]} rotation={[0.15, 0.25, 0.5]} scale={[0.1085, 0.021, 0.0595]} color={artPalette.leafLight} />
                <Cylinder position={[0.06, 0.2, 0.01]} rotation={[0, 0, -0.28]} scale={[0.011, 0.09, 0.015]} color={artPalette.leafDark} />
                <Sphere position={[0.125, 0.248, 0.01]} rotation={[-0.15, -0.25, -0.65]} scale={[0.093, 0.0186, 0.0527]} color={artPalette.leafLight} />
              </group>
            )}
            {preset === 1 && (
              <group position={[0, 0.12, 0]}>
                <Sphere position={[0, 0.065, 0]} scale={[0.242, 0.122, 0.242]} color={palette.sky} />
                <Cylinder position={[0, 0.002, 0]} scale={[0.222, 0.048, 0.222]} color={artPalette.waterDeep} />
                <Cylinder position={[0, -0.008, 0.14]} scale={[0.17, 0.034, 0.238]} color={artPalette.flowerBlue} />
                <Sphere position={[0, 0.165, 0.02]} scale={[0.115, 0.082, 0.095]} color={artPalette.cream} />
                <Sphere position={[-0.175, 0.12, 0.02]} scale={[0.07, 0.06, 0.068]} color={artPalette.cream} />
                <Sphere position={[0.175, 0.12, 0.02]} scale={[0.07, 0.06, 0.068]} color={artPalette.cream} />
                <Sphere position={[0.02, 0.115, 0.15]} scale={[0.085, 0.05, 0.055]} color={artPalette.cream} />
                <Sphere position={[0.045, 0.19, 0.075]} scale={[0.055, 0.04, 0.045]} color={artPalette.cream} />
              </group>
            )}
            {preset === 2 && (
              <group position={[0, 0.12, 0]}>
                <Cylinder position={[0, 0.015, 0]} scale={[0.36, 0.036, 0.36]} color={palette.sun} />
                <Sphere position={[0, 0.1, 0]} scale={[0.195, 0.155, 0.195]} color={palette.sun} />
                <Cylinder position={[0, 0.06, 0]} scale={[0.18, 0.042, 0.18]} color={PIGMENT_DEEP} />
                <Sphere position={[0, 0.245, 0]} scale={[0.038, 0.028, 0.038]} color={artPalette.carrot} />
              </group>
            )}
          </>
        )}
      </Merged>
      <mesh position={[0, -0.058, 0.205]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.044, 0.0115, 5, 10, Math.PI]} />
        <meshStandardMaterial color={INK} roughness={0.9} metalness={0} />
      </mesh>
    </group>
  )
}

/** Static torso, apron, pocket and back pigment batched into three draws. */
function Torso({ color }: { color: string }) {
  return (
    <Merged meshes={PLAYER_MESHES}>
      {(Box, Cylinder, Sphere) => (
        <>
          <Sphere position={[0, 0.77, 0]} scale={[0.238, 0.285, 0.198]} color={color} />
          <Cylinder position={[0, 0.615, 0]} scale={[0.195, 0.12, 0.16]} color={color} />
          <Cylinder position={[0, 0.945, 0]} scale={[0.078, 0.075, 0.078]} color={SKIN} />
          <Box position={[-0.052, 0.905, 0.168]} rotation={[0, 0, -0.35]} scale={[0.092, 0.026, 0.028]} color={APRON} />
          <Box position={[0.052, 0.905, 0.168]} rotation={[0, 0, 0.35]} scale={[0.092, 0.026, 0.028]} color={APRON} />
          <Box position={[0, 0.74, 0.194]} scale={[0.265, 0.35, 0.04]} color={APRON} />
          <Box position={[-0.092, 0.88, 0.16]} rotation={[-0.15, 0, -0.1]} scale={[0.038, 0.16, 0.026]} color={APRON} />
          <Box position={[0.092, 0.88, 0.16]} rotation={[-0.15, 0, 0.1]} scale={[0.038, 0.16, 0.026]} color={APRON} />
          <Box position={[0, 0.64, 0.222]} scale={[0.155, 0.105, 0.026]} color={POCKET} />
          {/* Crayon stubs tucked into the apron pocket. */}
          <Box position={[-0.045, 0.718, 0.226]} rotation={[0, 0, -0.22]} scale={[0.026, 0.095, 0.022]} color={palette.carrot} />
          <Box position={[0.015, 0.724, 0.226]} rotation={[0, 0, 0.08]} scale={[0.025, 0.105, 0.022]} color={palette.leaf} />
          <Box position={[0.065, 0.71, 0.226]} rotation={[0, 0, 0.3]} scale={[0.024, 0.08, 0.022]} color={palette.sky} />
          {/* Pigment patch on the back, visible from the follow camera. */}
          <Sphere position={[-0.052, 0.82, -0.184]} scale={[0.09, 0.108, 0.026]} color={PIGMENT} />
          <Sphere position={[0.052, 0.765, -0.19]} scale={[0.056, 0.072, 0.024]} color={PIGMENT_DEEP} />
          <Sphere position={[0.005, 0.675, -0.165]} scale={[0.058, 0.056, 0.026]} color={APRON} />
        </>
      )}
    </Merged>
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
        <Torso color={identity} />
        <Arm side={-1} color={identity} shoulderRef={parts.armLeft} elbowRef={parts.elbowLeft} />
        <Arm side={1} color={identity} shoulderRef={parts.armRight} elbowRef={parts.elbowRight} />
        <Head headRef={parts.head} preset={preset} />
      </group>
    </group>
  )
}
