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

let pose: PlayerPose = { x: 0, z: 0, yaw: 0 }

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
 * Queue an interact press (E). `Player` calls this on a clean (non-repeat)
 * keydown that passed `shouldHandleGameKey`; Task 10's zone trigger consumes
 * the edge with `consumeInteract()`.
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
