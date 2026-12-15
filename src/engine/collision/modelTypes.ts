import type { Bounds } from './colliders'

/**
 * Engine-only classification of the physical world (Stage 11 spec §2.1–2.2).
 * Every rendered solid/walkable/camera object is described here once; player
 * movement and the collision debug view read it. Camera blockers still use the
 * `sceneCameraBlockerBoxes` projection until 11B.1 migrates them.
 *
 * None of these types are persisted or part of `SaveState`.
 */

export type Footprint =
  | { kind: 'box'; x: number; z: number; hw: number; hd: number }
  | { kind: 'circle'; x: number; z: number; r: number }

export type SolidCategory =
  | 'building'
  | 'wall'
  | 'fence'
  | 'prop'
  | 'vegetation'
  | 'station'

export interface SolidVolume {
  /** Stable, unique, e.g. `village.gallery.bench`. */
  id: string
  shape: Footprint
  /** World Y of the bottom of the volume. */
  bottom: number
  /** World Y of the top of the volume. */
  top: number
  /** Does the camera spring arm collide with this volume? */
  camera: boolean
  category: SolidCategory
}

export interface WalkableSurface {
  id: string
  shape: Extract<Footprint, { kind: 'box' }>
  /** World Y of the supported top face. */
  top: number
  category: 'step' | 'platform' | 'threshold'
}

export interface CameraVolume {
  id: string
  /** Centre of the axis-aligned volume. */
  position: [number, number, number]
  size: [number, number, number]
  mode: 'blocker' | 'keep-inside'
}

export interface InteractionClearance {
  id: string
  x: number
  z: number
  /** Required free circle around the interaction anchor. */
  radius: number
}

export type WorldScene = 'village' | 'factory'

export interface WorldModel {
  scene: WorldScene
  solids: readonly SolidVolume[]
  surfaces: readonly WalkableSurface[]
  cameraVolumes: readonly CameraVolume[]
  interactionClearances: readonly InteractionClearance[]
  bounds: Bounds
}
