// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'

afterEach(() => {
  useSession.setState(useSession.getInitialState(), true)
  useGame.getState().reset()
})

it('starts in quest mode with no active panel, lock or practice state', () => {
  expect(useSession.getState()).toMatchObject({
    mode: 'quest',
    panel: null,
    frameloop: 'always',
    lockedAttempt: null,
    practice: null,
    practiceZone: null,
    practicePrompt: null,
    practiceReturn: null,
    practiceBaseline: null,
  })
})

it('opens one panel at a time and freezes the frame loop until close', () => {
  useSession.getState().openPanel('school')
  expect(useSession.getState()).toMatchObject({ panel: 'school', frameloop: 'never' })
  useSession.getState().openPanel('gallery')
  expect(useSession.getState()).toMatchObject({ panel: 'gallery', frameloop: 'never' })
  useSession.getState().closePanel()
  expect(useSession.getState()).toMatchObject({ panel: null, frameloop: 'always' })
})

it('sets the frame loop independently of panel selection', () => {
  useSession.getState().setFrameloop('never')
  expect(useSession.getState()).toMatchObject({ panel: null, frameloop: 'never' })
  useSession.getState().setFrameloop('always')
  expect(useSession.getState().frameloop).toBe('always')
})

it('records and clears locked attempts without touching the durable save', () => {
  useGame.getState().setSave((state) => ({ ...state, player: { name: 'Bin', preset: 1 } }))
  const durable = useGame.getState().state
  const stored = localStorage.getItem('ecocrayon-save')
  expect(stored).not.toBeNull()

  useSession.getState().noteLockedAttempt('garden')
  expect(useSession.getState().lockedAttempt).toBe('garden')
  expect('lockedAttempt' in initialSave()).toBe(false)
  useSession.getState().clearLockedAttempt()

  expect(useSession.getState().lockedAttempt).toBeNull()
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(localStorage.length).toBe(1)
})
