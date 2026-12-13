// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FactoryTrigger } from '../../../../src/engine/factory/FactoryTrigger'
import {
  consumeInteract,
  consumePlayerTeleport,
  requestInteract,
  setPlayerPose,
} from '../../../../src/engine/player/pose'
import { advance } from '../../../../src/game/advance'
import { FACTORY_COLOURS } from '../../../../src/game/data/factoryProcess'
import { applyFactoryStep, FACTORY_SPAWN, FACTORY_STATIONS, nextStep } from '../../../../src/game/factory'
import { initialSave } from '../../../../src/game/initial'
import { FACTORY_STEP_ORDER } from '../../../../src/game/invariants'
import { useSession } from '../../../../src/game/session'
import { useGame } from '../../../../src/game/store'
import type { FactoryStepId, SaveState } from '../../../../src/game/types'
import { playSfx } from '../../../../src/lib/audio'
import { completedSave } from '../../../fixtures/saves'

let frame: (state?: unknown, delta?: number) => void
let root: Root

vi.mock('@react-three/fiber', () => ({
  useFrame(callback: typeof frame) {
    frame = callback
  },
}))
// The bar is engine-side decoration; the sensor contract is what these tests drive.
vi.mock('../../../../src/engine/factory/DryBar', () => ({ DryBar: () => null }))
// Station feedback is an audible side effect; assert the call contract only.
vi.mock('../../../../src/lib/audio', () => ({ playSfx: vi.fn() }))

function factorySave(factoryPosition = { x: 0, y: 0, z: 4.4 }): SaveState {
  const base = initialSave()
  return {
    ...base,
    player: { name: 'Bin', preset: 0 },
    world: {
      ...base.world,
      sceneId: 'factory',
      positions: { village: { x: 14, y: 0, z: 11 }, factory: factoryPosition },
      unlockedZones: ['plaza', 'school', 'factory'],
    },
  }
}

/** Real replay up to the factory door: the only valid state holding a carrot. */
function factoryReady(): SaveState {
  let state: SaveState = { ...initialSave(), player: { name: 'Bin', preset: 0 } }
  state = advance(state, { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const) {
    state = advance(state, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  }
  state = advance(state, { type: 'PLANTED' })
  for (let watering = 0; watering < 3; watering += 1) state = advance(state, { type: 'WATERED' })
  const harvested = advance(state, { type: 'HARVESTED' })
  return { ...harvested, world: { ...harvested.world, sceneId: 'factory' } }
}

function factoryWithSteps(steps: readonly FactoryStepId[]): SaveState {
  return steps.reduce(applyFactoryStep, factoryReady())
}

function standAt(step: FactoryStepId): void {
  const station = FACTORY_STATIONS.find(({ id }) => id === step)
  if (!station) throw new Error(`Expected the ${step} station`)
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
}

function pressAt(step: FactoryStepId): void {
  standAt(step)
  frame()
  requestInteract()
  frame()
}

function tickFrames(count: number, delta = 0.05): void {
  for (let index = 0; index < count; index += 1) frame(undefined, delta)
}

function pressColour(code: string, init: KeyboardEventInit = {}, target?: HTMLElement): void {
  const event = new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true, ...init })
  act(() => {
    if (target) target.dispatchEvent(event)
    else window.dispatchEvent(event)
  })
}

/** Seed a state whose next station is mix. */
function mixCurrent(): SaveState {
  return factoryWithSteps(['receive', 'wash', 'cut', 'dry', 'grind'])
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  consumeInteract()
  consumePlayerTeleport()
  vi.mocked(playSfx).mockClear()
  root = createRoot(document.createElement('div'))
  await act(async () => root.render(<FactoryTrigger />))
})

afterEach(async () => {
  await act(async () => root.unmount())
  useGame.getState().reset()
  useSession.setState(useSession.getInitialState())
  consumeInteract()
  consumePlayerTeleport()
  vi.unstubAllGlobals()
})

it('does not consume input while the village scene is active', () => {
  requestInteract()
  frame()
  expect(consumeInteract()).toBe(true)
  expect(useSession.getState().nearbyFactory).toBeNull()
})

it('publishes the door only when the active factory player faces it', () => {
  useGame.setState({ state: factorySave() })
  setPlayerPose({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBeNull()

  setPlayerPose({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')
})

it('publishes the nearest station step while walking the line', () => {
  useGame.setState({ state: factorySave() })
  const station = FACTORY_STATIONS[4]
  if (!station) throw new Error('Expected the grind station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)
})

it('records the interior pose and returns the quest player to the saved village door', () => {
  useGame.setState({ state: factorySave({ x: 1.25, y: 0, z: -2.5 }) })
  const village = useGame.getState().state.world.positions.village
  setPlayerPose({ x: 0, z: 4.4, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')

  requestInteract()
  frame()

  const state = useGame.getState().state
  expect(state.world.sceneId).toBe('village')
  expect(state.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(state.world.positions.village).toEqual(village)
  expect(useSession.getState()).toMatchObject({ nearbyFactory: null, panel: null, frameloop: 'always' })
  expect(consumePlayerTeleport()).toMatchObject({ x: village.x, z: village.z })
})

it('keeps the station prompt and queued edge when the practice clone changes identity', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  const station = FACTORY_STATIONS[0]
  if (!station) throw new Error('Expected the receive station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)

  requestInteract()

  const practice = useSession.getState().practice
  if (!practice) throw new Error('Expected the practice clone')
  act(() => useSession.setState({ practice: structuredClone(practice) }))

  expect(useSession.getState().nearbyFactory).toBe(station.id)
  expect(consumeInteract()).toBe(true)
})

it('clears the station prompt when practice ends back at the village', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  const station = FACTORY_STATIONS[0]
  if (!station) throw new Error('Expected the receive station')
  setPlayerPose({ x: station.x, z: station.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe(station.id)

  act(() => useSession.setState({
    mode: 'quest',
    practice: null,
    practiceZone: null,
    practiceReturn: null,
    practiceBaseline: null,
  }))

  expect(useSession.getState().nearbyFactory).toBeNull()
})

it('dispatches receive then wash from the current stations through the save', () => {
  useGame.setState({ state: factoryReady() })
  const receive = FACTORY_STATIONS[0]
  const wash = FACTORY_STATIONS[1]
  if (!receive || !wash) throw new Error('Expected the receive and wash stations')

  setPlayerPose({ x: receive.x, z: receive.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('receive')
  requestInteract()
  frame()

  let state = useGame.getState().state
  expect(state.progress.factoryStepsDone).toEqual(['receive'])
  expect(state.inventory.carrots).toBe(0)

  // A repeated press at the spent station cannot duplicate the step.
  requestInteract()
  frame()
  expect(useGame.getState().state).toBe(state)

  setPlayerPose({ x: wash.x, z: wash.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('wash')
  requestInteract()
  frame()

  state = useGame.getState().state
  expect(state.progress.factoryStepsDone).toEqual(['receive', 'wash'])
  expect(state.inventory.carrots).toBe(0)
})

it('does not advance from a future station press', () => {
  const ready = factoryReady()
  useGame.setState({ state: ready })
  const pack = FACTORY_STATIONS[7]
  if (!pack) throw new Error('Expected the pack station')

  setPlayerPose({ x: pack.x, z: pack.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('pack')
  requestInteract()
  frame()

  expect(useGame.getState().state).toBe(ready)
})

it('plays station feedback only for accepted presses', () => {
  const feedback = vi.mocked(playSfx)
  useGame.setState({ state: factoryReady() })

  // A locked future station press is refused.
  pressAt('pack')
  expect(feedback).not.toHaveBeenCalled()

  pressAt('receive')
  expect(feedback).toHaveBeenCalledTimes(1)
  expect(feedback).toHaveBeenCalledWith('click', useGame.getState().state.settings)

  // The spent station is a no-op, as is mix before a pot is chosen.
  pressAt('receive')
  expect(feedback).toHaveBeenCalledTimes(1)

  useGame.setState({ state: mixCurrent() })
  pressAt('mix')
  expect(feedback).toHaveBeenCalledTimes(1)

  standAt('mix')
  frame()
  pressColour('Digit1')
  requestInteract()
  frame()
  expect(feedback).toHaveBeenCalledTimes(2)
  expect(useGame.getState().state.progress.factoryStepsDone).toContain('mix')
})

it('plays dry feedback when the bar starts, not on repeated presses', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  const feedback = vi.mocked(playSfx)

  pressAt('dry')
  expect(feedback).toHaveBeenCalledTimes(1)

  requestInteract()
  frame()
  requestInteract()
  frame()
  expect(feedback).toHaveBeenCalledTimes(1)
  expect(useSession.getState().factoryDryRunning).toBe(true)
})

it('advances pour then pack, granting the box once and moving to the studio', () => {
  useGame.setState({ state: factoryWithSteps(FACTORY_STEP_ORDER.slice(0, 6)) })

  pressAt('pour')
  let state = useGame.getState().state
  expect(state.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER.slice(0, 7))
  expect(state.quest.chapter).toBe('factory')
  expect(state.inventory.crayonBoxes).toBe(0)
  expect(state.rewards.badges).not.toContain('maker')

  pressAt('pack')
  state = useGame.getState().state
  expect(state.progress.factoryStepsDone).toEqual(FACTORY_STEP_ORDER)
  expect(state.quest.chapter).toBe('studio')
  expect(state.world.unlockedZones).toContain('studio')
  expect(state.inventory.crayonBoxes).toBe(1)
  expect(state.rewards.badges.filter((badge) => badge === 'maker')).toEqual(['maker'])
  expect(nextStep(state)).toBeNull()
})

it('advances every station from the current stand in order', () => {
  useGame.setState({ state: factoryReady() })

  FACTORY_STEP_ORDER.forEach((step, index) => {
    if (step === 'dry') {
      // The dry station completes on its own 2 s bar after the E press.
      pressAt('dry')
      tickFrames(40)
    } else if (step === 'mix') {
      standAt('mix')
      frame()
      pressColour('Digit1')
      requestInteract()
      frame()
    } else {
      pressAt(step)
    }
    expect(useGame.getState().state.progress.factoryStepsDone, step)
      .toEqual(FACTORY_STEP_ORDER.slice(0, index + 1))
  })
})

it('emits pack exactly once and leaves later frames untouched', () => {
  useGame.setState({ state: factoryWithSteps(FACTORY_STEP_ORDER.slice(0, 7)) })

  pressAt('pack')
  const packed = useGame.getState().state
  expect(packed.inventory.crayonBoxes).toBe(1)

  tickFrames(20)
  expect(useGame.getState().state).toBe(packed)

  requestInteract()
  frame()
  expect(useGame.getState().state).toBe(packed)
})

it('does not dispatch a station press while a panel freezes the loop', () => {
  const ready = factoryReady()
  useGame.setState({ state: ready })
  useSession.setState({ panel: 'bag', frameloop: 'never' })
  const receive = FACTORY_STATIONS[0]
  if (!receive) throw new Error('Expected the receive station')

  setPlayerPose({ x: receive.x, z: receive.z + 1.5, yaw: Math.PI })
  requestInteract()
  frame()

  expect(useGame.getState().state).toBe(ready)
  expect(useSession.getState().nearbyFactory).toBeNull()
})

it('applies receive to the practice clone without writing the durable save', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  useSession.getState().enterPractice(durable, 'factory', {
    sceneId: 'village',
    position: { x: 3, y: 0, z: 4 },
  })
  const receive = FACTORY_STATIONS[0]
  if (!receive) throw new Error('Expected the receive station')

  setPlayerPose({ x: receive.x, z: receive.z + 1.5, yaw: Math.PI })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('receive')
  requestInteract()
  frame()

  expect(useSession.getState().practice?.progress.factoryStepsDone).toEqual(['receive'])
  expect(useSession.getState().practice?.inventory.carrots).toBe(0)
  expect(useGame.getState().state).toBe(durable)
})

it('advances cut from the current cut station through the save', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash']) })
  pressAt('cut')

  const state = useGame.getState().state
  expect(state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
  expect(useSession.getState().factoryDryRunning).toBe(false)
})

it('starts the dry bar on E without completing the step', () => {
  const ready = factoryWithSteps(['receive', 'wash', 'cut'])
  useGame.setState({ state: ready })
  pressAt('dry')

  expect(useGame.getState().state).toBe(ready)
  expect(useSession.getState().factoryDryRunning).toBe(true)
})

it('completes dry exactly once after two seconds of frames', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')

  tickFrames(39)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
  expect(useSession.getState().factoryDryRunning).toBe(true)

  tickFrames(1)
  const done = useGame.getState().state
  expect(done.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry'])
  expect(useSession.getState().factoryDryRunning).toBe(false)

  tickFrames(20)
  expect(useGame.getState().state).toBe(done)
})

it('does not finish the dry bar early when E is mashed', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')

  for (let index = 0; index < 20; index += 1) {
    requestInteract()
    frame(undefined, 0.05)
  }
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
  expect(useSession.getState().factoryDryRunning).toBe(true)

  tickFrames(19)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])

  tickFrames(1)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut', 'dry'])
})

it('resets the dry bar when a panel opens so it cannot complete behind it', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')
  tickFrames(20)

  act(() => useSession.getState().openPanel('bag'))
  frame(undefined, 0.05)
  expect(useSession.getState().factoryDryRunning).toBe(false)

  tickFrames(50)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])

  act(() => useSession.getState().closePanel())
  tickFrames(50)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
})

it('resets the dry bar on a scene change so it cannot complete after returning', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')
  tickFrames(20)

  const current = useGame.getState().state
  act(() => useGame.setState({
    state: { ...current, world: { ...current.world, sceneId: 'village' } },
  }))
  frame(undefined, 0.05)
  expect(useSession.getState().factoryDryRunning).toBe(false)

  act(() => useGame.setState({ state: current }))
  tickFrames(50)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
})

it('resets the dry bar on blur so it cannot complete in the background', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')
  tickFrames(20)

  act(() => window.dispatchEvent(new Event('blur')))
  expect(useSession.getState().factoryDryRunning).toBe(false)

  tickFrames(50)
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
})

it('leaves the step at cut when unmounted mid-bar and resets the running flag', async () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut']) })
  pressAt('dry')
  tickFrames(20)

  await act(async () => root.render(null))

  expect(useGame.getState().state.progress.factoryStepsDone).toEqual(['receive', 'wash', 'cut'])
  expect(useSession.getState().factoryDryRunning).toBe(false)
})

it('completes grind when E is pressed at the current grind station', () => {
  const ready = factoryWithSteps(['receive', 'wash', 'cut', 'dry'])
  useGame.setState({ state: ready })
  pressAt('grind')

  expect(useGame.getState().state.progress.factoryStepsDone).toEqual([
    'receive', 'wash', 'cut', 'dry', 'grind',
  ])
  expect(nextStep(useGame.getState().state)).toBe('mix')
  expect(useSession.getState().factoryColour).toBeNull()
})

it('does not start mix without a colour, consuming the press as a no-op', () => {
  const ready = mixCurrent()
  useGame.setState({ state: ready })
  pressAt('mix')

  expect(useGame.getState().state).toBe(ready)
  expect(useSession.getState().nearbyFactory).toBe('mix')
  expect(useSession.getState().factoryColour).toBeNull()
})

it('selects each colour pot with the digit and numpad keys at the current mix station', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('mix')
  frame()

  for (const [index, colour] of FACTORY_COLOURS.entries()) {
    pressColour(`Digit${index + 1}`)
    expect(useSession.getState().factoryColour, `Digit${index + 1}`).toBe(colour.value)

    pressColour(`Numpad${index + 1}`)
    expect(useSession.getState().factoryColour, `Numpad${index + 1}`).toBe(colour.value)
  }
})

it('ignores colour keys outside the factory scene', () => {
  const ready = mixCurrent()
  useGame.setState({
    state: { ...ready, world: { ...ready.world, sceneId: 'village' } },
  })
  frame()
  // Keep every other gate satisfied so only the scene check can reject this.
  act(() => useSession.setState({ nearbyFactory: 'mix' }))
  pressColour('Digit1')

  expect(useSession.getState().factoryColour).toBeNull()
})

it('ignores colour keys when mix is not the current station', () => {
  useGame.setState({ state: factoryWithSteps(['receive', 'wash', 'cut', 'dry']) })
  standAt('mix')
  frame()
  expect(useSession.getState().nearbyFactory).toBe('mix')

  pressColour('Digit1')
  expect(useSession.getState().factoryColour).toBeNull()
})

it('ignores colour keys away from the mix station', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('receive')
  frame()

  pressColour('Digit1')
  expect(useSession.getState().factoryColour).toBeNull()
})

it('ignores colour keys while a panel freezes the loop', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('mix')
  frame()
  act(() => useSession.getState().openPanel('bag'))

  pressColour('Digit1')
  expect(useSession.getState().factoryColour).toBeNull()
})

it('ignores repeated, modified and focused colour keys', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('mix')
  frame()

  pressColour('Digit1', { repeat: true })
  pressColour('Digit2', { ctrlKey: true })
  pressColour('Digit3', { altKey: true })
  pressColour('Digit1', { metaKey: true })

  const input = document.createElement('input')
  document.body.append(input)
  pressColour('Digit1', {}, input)
  input.remove()

  expect(useSession.getState().factoryColour).toBeNull()
})

it('ignores Shift-modified and composing colour keys', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('mix')
  frame()

  pressColour('Digit1', { shiftKey: true })
  pressColour('Digit2', { isComposing: true })

  expect(useSession.getState().factoryColour).toBeNull()
})

it('advances mix from E once a colour is selected and clears it afterwards', () => {
  useGame.setState({ state: mixCurrent() })
  standAt('mix')
  frame()
  pressColour('Digit1')
  expect(useSession.getState().factoryColour).toBe('#F58220')

  requestInteract()
  frame()

  expect(useGame.getState().state.progress.factoryStepsDone).toEqual([
    'receive', 'wash', 'cut', 'dry', 'grind', 'mix',
  ])
  frame()
  expect(useSession.getState().factoryColour).toBeNull()
})

it('returns to choose a colour after a reload-shaped session reset without losing progress', () => {
  const ready = mixCurrent()
  useGame.setState({ state: ready })
  standAt('mix')
  frame()
  pressColour('Digit2')
  expect(useSession.getState().factoryColour).toBe(FACTORY_COLOURS[1]?.value)

  act(() => useSession.setState(useSession.getInitialState(), true))

  expect(useSession.getState().factoryColour).toBeNull()
  expect(nextStep(useGame.getState().state)).toBe('mix')
  expect(useGame.getState().state.progress.factoryStepsDone).toEqual([
    'receive', 'wash', 'cut', 'dry', 'grind',
  ])
})

it('keeps the mix colour out of the practice clone and the durable save', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const durableRef = useGame.getState().state
  const stored = localStorage.getItem('ecocrayon-save')
  const returnTo = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)

  const staged = useSession.getState().practice
  if (!staged) throw new Error('Expected the practice clone')
  act(() => useSession.setState({
    practice: {
      ...staged,
      progress: { ...staged.progress, factoryStepsDone: ['receive', 'wash', 'cut', 'dry', 'grind'] },
    },
  }))

  standAt('mix')
  frame()
  pressColour('Digit1')
  expect(useSession.getState().factoryColour).toBe('#F58220')
  requestInteract()
  frame()

  expect(useSession.getState().practice?.progress.factoryStepsDone).toEqual([
    'receive', 'wash', 'cut', 'dry', 'grind', 'mix',
  ])
  expect(useGame.getState().state).toBe(durableRef)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(JSON.stringify(useSession.getState().practice)).not.toContain('colour')
  expect(JSON.stringify(useSession.getState().practice)).not.toContain('#F58220')
  expect(JSON.stringify(durableRef)).not.toContain('#F58220')
})

it('exits factory practice to the captured village pose without writing the durable save', () => {
  const durable = completedSave()
  useGame.setState({ state: durable })
  const stored = localStorage.getItem('ecocrayon-save')
  const returnTo = { sceneId: 'village' as const, position: { x: 12.5, y: 0, z: 10.5 } }
  useSession.getState().enterPractice(durable, 'factory', returnTo)
  expect(useSession.getState().practice?.world.sceneId).toBe('factory')

  setPlayerPose({ x: 0, z: 4.4, yaw: 0 })
  frame()
  expect(useSession.getState().nearbyFactory).toBe('door')

  requestInteract()
  frame()

  expect(useSession.getState().mode).toBe('quest')
  expect(useSession.getState().practice).toBeNull()
  expect(useGame.getState().state).toBe(durable)
  expect(localStorage.getItem('ecocrayon-save')).toBe(stored)
  expect(consumePlayerTeleport()).toMatchObject({ x: returnTo.position.x, z: returnTo.position.z })
})
