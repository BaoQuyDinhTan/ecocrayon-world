// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { getPlayerPose, resetPlayerPose, setPlayerPose } from '../../../src/engine/player/pose'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import { exitPracticeToWorld } from '../../../src/lib/practiceExit'

const SAVE_KEY = 'ecocrayon-save'

beforeEach(() => {
  useSession.setState(useSession.getInitialState(), true)
  useGame.getState().reset()
  localStorage.clear()
  resetPlayerPose()
})

it('keeps durable save positions at y = 0 through a real practice exit', () => {
  const save = { ...initialSave(), player: { name: 'Bin', preset: 0 as const } }
  useGame.getState().setSave(() => save)
  const durable = useGame.getState().state
  const stored = localStorage.getItem(SAVE_KEY)
  expect(stored).not.toBeNull()

  // A non-zero feet pose is published from the engine, as it is on a step.
  setPlayerPose({ x: 0.4, y: 0.16, z: -1, yaw: 0 })
  useSession.getState().enterPractice(durable, 'school', {
    sceneId: 'village',
    position: { x: 3, y: 0, z: 4 },
  })
  expect(useSession.getState().mode).toBe('practice')

  exitPracticeToWorld()

  expect(useGame.getState().state).toBe(durable)
  expect(JSON.stringify(useGame.getState().state)).toBe(JSON.stringify(durable))
  expect(localStorage.getItem(SAVE_KEY)).toBe(stored)
  expect(useGame.getState().state.world.positions.village.y).toBe(0)
  expect(useGame.getState().state.world.positions.factory.y).toBe(0)
  expect(getPlayerPose()).toMatchObject({ x: 3, z: 4 })
})
