import { MeshStandardMaterial, type Group } from 'three'
import type { RefObject } from 'react'
import { avatarGeometry, type AvatarPreset } from './character/avatars'
import { PLAYER_RIG as RIG } from './rig'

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

/** Head-group origin shared with the per-frame animation. */
export const PLAYER_HEAD_HEIGHT = RIG.headY

// One shared matte vertex-coloured material: every rigid joint group is a
// single baked mesh, and the colour blocking lives in the geometry itself.
const characterMaterial = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.86,
  metalness: 0,
})

/**
 * Presentational sculpted avatar. It owns no state: `Player` drives every
 * articulated group through `parts` in `useFrame`, and preset selection chooses
 * the identity hair, hat, face, outfit and back emblem.
 */
export function PlayerModel({ preset, parts }: { preset: 0 | 1 | 2; parts: PlayerPartRefs }) {
  const geometry = avatarGeometry(preset as AvatarPreset)
  return (
    <group ref={parts.body}>
      <group ref={parts.legLeft} position={[-RIG.hipX, RIG.hipY, 0]}>
        <mesh geometry={geometry.legLeft} material={characterMaterial} castShadow />
        <group ref={parts.kneeLeft} position={[0, RIG.kneeY, 0]}>
          <mesh geometry={geometry.kneeLeft} material={characterMaterial} castShadow />
        </group>
      </group>
      <group ref={parts.legRight} position={[RIG.hipX, RIG.hipY, 0]}>
        <mesh geometry={geometry.legRight} material={characterMaterial} castShadow />
        <group ref={parts.kneeRight} position={[0, RIG.kneeY, 0]}>
          <mesh geometry={geometry.kneeRight} material={characterMaterial} castShadow />
        </group>
      </group>

      <group ref={parts.upper}>
        <mesh geometry={geometry.torso} material={characterMaterial} castShadow />
        <group ref={parts.armLeft} position={[-RIG.shoulderX, RIG.shoulderY, 0]}>
          <mesh geometry={geometry.armLeft} material={characterMaterial} castShadow />
          <group ref={parts.elbowLeft} position={[0, RIG.elbowY, 0]}>
            <mesh geometry={geometry.elbowLeft} material={characterMaterial} castShadow />
          </group>
        </group>
        <group ref={parts.armRight} position={[RIG.shoulderX, RIG.shoulderY, 0]}>
          <mesh geometry={geometry.armRight} material={characterMaterial} castShadow />
          <group ref={parts.elbowRight} position={[0, RIG.elbowY, 0]}>
            <mesh geometry={geometry.elbowRight} material={characterMaterial} castShadow />
          </group>
        </group>
        <group ref={parts.head} position={[0, PLAYER_HEAD_HEIGHT, 0]}>
          <mesh geometry={geometry.head} material={characterMaterial} castShadow />
        </group>
      </group>
    </group>
  )
}
