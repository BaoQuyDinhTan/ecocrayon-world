import { FACTORY_SPAWN } from '../../game/factory'
import { useGame } from '../../game/store'
import { getPlayerPose } from '../player/pose'

/**
 * Enter the factory from the village door through the guarded store action.
 * The engine never writes the save directly; the store records the village
 * position and stages the approved factory spawn.
 */
export function enterFactoryFromVillage(): void {
  const pose = getPlayerPose()
  useGame.getState().enterZone('factory', { x: pose.x, z: pose.z }, FACTORY_SPAWN)
}
