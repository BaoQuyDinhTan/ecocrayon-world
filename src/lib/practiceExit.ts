import { getPlayerPose, setPlayerPose, teleportPlayer } from '../engine/player/pose'
import { useSession } from '../game/session'
import { useGame } from '../game/store'
import { restoreScene } from '../game/world'

/**
 * Practice exit shared by the HUD control, the school panel and the factory
 * door. It ends practice in the session, restores a differing captured scene
 * with one pure save transition, teleports the authoritative player back to the
 * captured ground pose, and returns focus to the world heading.
 */
export function exitPracticeToWorld(): void {
  const session = useSession.getState()
  if (session.mode !== 'practice') return

  const returned = session.exitPractice()
  if (returned !== null) {
    const durable = useGame.getState().state
    if (durable.world.sceneId !== returned.sceneId) {
      useGame.getState().setSave((state) => restoreScene(state, returned.sceneId, returned.position))
    }
    // `Player` rewrites the shared snapshot every frame, so update both the
    // immediate DOM/test value and the next-frame authoritative position.
    setPlayerPose({ ...getPlayerPose(), x: returned.position.x, z: returned.position.z })
    teleportPlayer(returned.position.x, returned.position.z)
  }

  document.getElementById('world-heading')?.focus()
}
