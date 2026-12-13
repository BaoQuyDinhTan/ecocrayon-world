// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { createPractice } from '../../../src/game/practice'
import { activeSceneId, useSession } from '../../../src/game/session'
import { useGame } from '../../../src/game/store'
import { completedSave } from '../../fixtures/saves'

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
    nearbyZone: null,
    nearbyGarden: null,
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

it('selects the active scene from the practice clone before the durable save', () => {
  const durable = completedSave()
  expect(activeSceneId({ practice: null }, durable)).toBe('village')
  expect(activeSceneId({ practice: createPractice(durable, 'factory') }, durable)).toBe('factory')
  expect(durable.world.sceneId).toBe('village')
})

it('publishes nearby garden actions only on change and never saves them', () => {
  const listener = vi.fn()
  const unsubscribe = useSession.subscribe(listener)
  try {
    useSession.getState().setNearbyGarden('plant')
    useSession.getState().setNearbyGarden('plant')
    expect(useSession.getState().nearbyGarden).toBe('plant')
    expect(listener).toHaveBeenCalledTimes(1)

    useSession.getState().setNearbyGarden(null)
    expect(useSession.getState().nearbyGarden).toBeNull()
    expect(listener).toHaveBeenCalledTimes(2)
    expect('nearbyGarden' in initialSave()).toBe(false)
  } finally {
    unsubscribe()
  }
})

it('clears the nearby garden bridge on panel, freeze, practice and reset transitions', () => {
  const save = initialSave()
  const returnTo = { sceneId: save.world.sceneId, position: save.world.positions.village }

  useSession.getState().setNearbyGarden('plant')
  useSession.getState().openPanel('school')
  expect(useSession.getState().nearbyGarden).toBeNull()

  useSession.getState().setNearbyGarden('water')
  useSession.getState().closePanel()
  expect(useSession.getState().nearbyGarden).toBeNull()

  useSession.getState().setNearbyGarden('harvest')
  useSession.getState().setFrameloop('never')
  expect(useSession.getState().nearbyGarden).toBeNull()
  useSession.getState().setFrameloop('always')

  useSession.getState().setNearbyGarden('plant')
  useSession.getState().offerPractice('school')
  expect(useSession.getState().nearbyGarden).toBeNull()
  useSession.getState().dismissPractice()

  useSession.getState().setNearbyGarden('water')
  useSession.getState().enterPractice(save, 'school', returnTo)
  expect(useSession.getState().nearbyGarden).toBeNull()

  useSession.getState().setNearbyGarden('harvest')
  useSession.getState().exitPractice()
  expect(useSession.getState().nearbyGarden).toBeNull()

  useSession.getState().setNearbyGarden('plant')
  useSession.getState().resetWorld()
  expect(useSession.getState().nearbyGarden).toBeNull()
})
