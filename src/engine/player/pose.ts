/**
 * Module-level player snapshot, updated once per frame by `Player` — never
 * React state, so any consumer (Task 10's zone triggers) can poll the latest
 * pose without subscribing to the render loop.
 */
export interface PlayerPose {
  x: number
  z: number
  yaw: number
}

export const SPAWN_PLAYER_POSE: Readonly<PlayerPose> = { x: 0, z: 0, yaw: 0 }

let pose: PlayerPose = SPAWN_PLAYER_POSE

/** Clear the old avatar's snapshot before the replacement world publishes a frame. */
export function resetPlayerPose(): void {
  pose = SPAWN_PLAYER_POSE
}

/** Replace the shared pose. Called exactly once per rendered frame. */
export function setPlayerPose(next: PlayerPose): void {
  pose = next
}

/** Latest known player pose (position on the ground plane and heading). */
export function getPlayerPose(): PlayerPose {
  return pose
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
