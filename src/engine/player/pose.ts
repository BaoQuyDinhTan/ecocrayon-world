/**
 * Module-level player snapshot, updated once per frame by `Player` — never
 * React state, so any consumer (Task 10's zone triggers) can poll the latest
 * pose without subscribing to the render loop.
 */
export interface PlayerPose {
  x: number
  z: number
  /** Derived feet height; callers may omit it and get ground level. */
  y?: number
  yaw: number
}

export const SPAWN_PLAYER_POSE: Readonly<PlayerPose> = { x: 0, y: 0, z: 0, yaw: 0 }

/** Camera arm pivot above the derived feet height (Stage 11 spec §2.5). */
export const CAMERA_PIVOT_HEIGHT = 1.4

export function cameraPivotY(feetY: number): number {
  return (Number.isFinite(feetY) ? feetY : 0) + CAMERA_PIVOT_HEIGHT
}

let pose: PlayerPose = SPAWN_PLAYER_POSE
let pendingTeleport: PlayerTeleport | null = null

/** A one-shot ground teleport for the authoritative `Player` state. */
export interface PlayerTeleport {
  x: number
  z: number
  /** Optional one-shot heading; omitted teleports keep the current heading. */
  yaw?: number
}

/** Clear the old avatar's snapshot before the replacement world publishes a frame. */
export function resetPlayerPose(): void {
  pose = SPAWN_PLAYER_POSE
  pendingTeleport = null
}

/** Replace the shared pose. Called exactly once per rendered frame. */
export function setPlayerPose(next: PlayerPose): void {
  pose = next
}

/** Latest known player pose (derived feet height, ground plane and heading). */
export function getPlayerPose(): PlayerPose {
  return pose
}

/**
 * Queue a one-shot teleport for the live player. `Player` owns its position in
 * a ref and rewrites the snapshot every frame, so the snapshot alone cannot move
 * it; this command is consumed at the top of its next frame.
 */
export function teleportPlayer(x: number, z: number, yaw?: number): void {
  pendingTeleport = yaw === undefined ? { x, z } : { x, z, yaw }
}

/** Read and clear the pending teleport, if any. */
export function consumePlayerTeleport(): PlayerTeleport | null {
  const next = pendingTeleport
  pendingTeleport = null
  return next
}

let interactRequested = false

/**
 * Queue an interact press. `Player` handles E and the world screen routes
 * Enter when a zone prompt claims it. The zone trigger consumes either edge
 * with `consumeInteract()`.
 */
export function requestInteract(): void {
  interactRequested = true
}

/** Read and clear the pending interact press. */
export function consumeInteract(): boolean {
  const requested = interactRequested
  interactRequested = false
  return requested
}
