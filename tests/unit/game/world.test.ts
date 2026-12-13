// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { isPanelZone, isZoneId } from '../../../src/game/data/zones'
import { initialSave } from '../../../src/game/initial'
import { useSession } from '../../../src/game/session'
import type { SaveState, ZoneId } from '../../../src/game/types'
import { enterZone, entryFor, exitZone, isUnlocked, restoreScene, setScene } from '../../../src/game/world'

afterEach(() => {
  useSession.setState(useSession.getInitialState(), true)
})

function unlocked(zones: ZoneId[]): SaveState {
  return {
    ...initialSave(),
    world: { ...initialSave().world, unlockedZones: ['plaza', ...zones] },
  }
}

// --- Verbatim from the plan (Task 10, Step 1) ---

it('refuses to enter a locked zone but records the attempt in the session', () => {
  const s = enterZone(initialSave(), 'garden', { x: 1, z: 2 })
  expect(s.world.sceneId).toBe('village')
  expect(s.world.positions.village).toEqual({ x: 1, y: 0, z: 2 })
  useSession.getState().noteLockedAttempt('garden')
  expect(useSession.getState().lockedAttempt).toBe('garden')
  expect('lockedAttempt' in s).toBe(false)
})
it('entering a zone never advances the quest', () => {
  const before = initialSave()
  const after = enterZone({ ...before, world: { ...before.world, unlockedZones: ['plaza','school','garden'] } }, 'garden', { x: 0, z: 0 })
  expect(after.quest.chapter).toBe(before.quest.chapter)
})
it('writes the position and destination spawn on scene change and exit', () => {
  const factory = enterZone(
    { ...initialSave(), world: { ...initialSave().world, unlockedZones: ['plaza','school','factory'] } },
    'factory', { x: 4, z: 5 }, { x: 0, y: 0, z: 4.4 },
  )
  expect(factory.world.sceneId).toBe('factory')
  expect(factory.world.positions.village).toEqual({ x: 4, y: 0, z: 5 })
  expect(factory.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  const back = exitZone(factory, 'factory', { x: 0, z: 4.4 })
  expect(back.world.sceneId).toBe('village')
  expect(back.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
})

// --- Focused world/state coverage ---

it('keeps the plaza always open and gates every other zone by the unlock list', () => {
  const closed = { ...initialSave(), world: { ...initialSave().world, unlockedZones: [] as ZoneId[] } }
  expect(isUnlocked(closed, 'plaza')).toBe(true)
  expect(isUnlocked(closed, 'garden')).toBe(false)
  expect(isUnlocked(closed, 'school')).toBe(false)
  expect(isUnlocked(unlocked(['garden']), 'garden')).toBe(true)
  expect(isUnlocked(unlocked(['garden']), 'factory')).toBe(false)
})

it('maps each zone to its entry kind', () => {
  expect(entryFor('plaza')).toBe('walk')
  expect(entryFor('garden')).toBe('walk')
  expect(entryFor('factory')).toBe('scene')
  expect(entryFor('school')).toBe('panel')
  expect(entryFor('studio')).toBe('panel')
  expect(entryFor('gallery')).toBe('panel')
})

it('guards runtime zone ids and panel membership', () => {
  expect(isZoneId('school')).toBe(true)
  expect(isZoneId('moon')).toBe(false)
  expect(entryFor('moon' as ZoneId)).toBe('walk')
  expect(isPanelZone('school')).toBe(true)
  expect(isPanelZone('studio')).toBe(true)
  expect(isPanelZone('gallery')).toBe(true)
  expect(isPanelZone('factory')).toBe(false)
  expect(isPanelZone('garden')).toBe(false)
  expect(isPanelZone('plaza')).toBe(false)
})

it('leaves quest, unlocks, inventory, progress, rewards and paintings untouched', () => {
  const before = initialSave()
  const after = enterZone(before, 'school', { x: 1, z: 2 })
  expect(after.quest).toEqual(before.quest)
  expect(after.world.unlockedZones).toEqual(before.world.unlockedZones)
  expect(after.inventory).toEqual(before.inventory)
  expect(after.progress).toEqual(before.progress)
  expect(after.rewards).toEqual(before.rewards)
  expect(after.paintings).toEqual(before.paintings)
  expect(after.settings).toEqual(before.settings)
  expect(after.flags).toEqual(before.flags)
})

it('does not mutate the save passed in', () => {
  const before = initialSave()
  enterZone(before, 'factory', { x: 4, z: 5 }, { x: 0, y: 0, z: 4.4 })
  expect(before.world.positions.village).toEqual({ x: 0, y: 0, z: 0 })
  expect(before.world.sceneId).toBe('village')
})

it('defaults a scene destination to that scene’s saved position', () => {
  const saved = unlocked(['factory'])
  saved.world.positions.factory = { x: 2, y: 0, z: 3 }
  const after = enterZone(saved, 'factory', { x: 1, z: 2 })
  expect(after.world.sceneId).toBe('factory')
  expect(after.world.positions.village).toEqual({ x: 1, y: 0, z: 2 })
  expect(after.world.positions.factory).toEqual({ x: 2, y: 0, z: 3 })
})

it('setScene writes the current scene position and reuses the saved destination', () => {
  const factory = enterZone(unlocked(['factory']), 'factory', { x: 0, z: 0 }, { x: 0, y: 0, z: 4.4 })
  const back = setScene(factory, 'village', { x: 3, z: 4 })
  expect(back.world.sceneId).toBe('village')
  expect(back.world.positions.factory).toEqual({ x: 3, y: 0, z: 4 })
  expect(back.world.positions.village).toEqual({ x: 0, y: 0, z: 0 })
})

it('exitZone records the exited scene and returns to the village', () => {
  const factory = enterZone(unlocked(['factory']), 'factory', { x: 0, z: 0 }, { x: 0, y: 0, z: 4.4 })
  const back = exitZone(factory, 'factory', { x: 1.5, z: 3.5 })
  expect(back.world.sceneId).toBe('village')
  expect(back.world.positions.factory).toEqual({ x: 1.5, y: 0, z: 3.5 })
  expect(back.world.positions.village).toEqual({ x: 0, y: 0, z: 0 })
})

it('restoreScene returns to the captured scene and writes its ground position', () => {
  const factory = enterZone(unlocked(['factory']), 'factory', { x: 0, z: 0 }, { x: 0, y: 0, z: 4.4 })
  const restored = restoreScene(factory, 'village', { x: 3, z: 4 })
  expect(restored.world.sceneId).toBe('village')
  expect(restored.world.positions.village).toEqual({ x: 3, y: 0, z: 4 })
  // The captured return pose is authoritative; the current interior pose is not recorded.
  expect(restored.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  expect(restored.quest).toEqual(factory.quest)
  expect(restored.rewards).toEqual(factory.rewards)
  expect(restored.inventory).toEqual(factory.inventory)
})

it('restoreScene can restore the scene already active without touching other state', () => {
  const before = initialSave()
  const restored = restoreScene(before, 'village', { x: 1, z: 2 })
  expect(restored.world.sceneId).toBe('village')
  expect(restored.world.positions.village).toEqual({ x: 1, y: 0, z: 2 })
  expect(restored.world.unlockedZones).toEqual(before.world.unlockedZones)
  expect(before.world.positions.village).toEqual({ x: 0, y: 0, z: 0 })
})

it('ignores unknown zones and non-finite positions without throwing', () => {
  const before = initialSave()
  expect(() => enterZone(before, 'moon' as ZoneId, { x: 1, z: 2 })).not.toThrow()
  expect(enterZone(before, 'moon' as ZoneId, { x: 1, z: 2 })).toEqual(before)
  expect(enterZone(before, 'school', { x: Number.NaN, z: 0 })).toEqual(before)
  expect(exitZone(before, 'moon' as SaveState['world']['sceneId'], { x: 0, z: 0 })).toEqual(before)
  expect(setScene(before, 'moon' as SaveState['world']['sceneId'], { x: 0, z: 0 })).toEqual(before)
  expect(restoreScene(before, 'moon' as SaveState['world']['sceneId'], { x: 0, z: 0 })).toEqual(before)
  expect(restoreScene(before, 'village', { x: Number.NaN, z: 0 })).toEqual(before)
})

it('ignores an invalid scene spawn and non-object positions', () => {
  const before = initialSave()
  expect(enterZone(before, 'factory', { x: 0, z: 0 }, { x: 0, y: 0, z: Number.NaN })).toEqual(before)
  expect(enterZone(before, 'school', null as unknown as { x: number; z: number })).toEqual(before)
})

it('publishes nearby zones only on change and never saves them', () => {
  const listener = vi.fn()
  const unsubscribe = useSession.subscribe(listener)
  try {
    useSession.getState().setNearbyZone('school')
    useSession.getState().setNearbyZone('school')
    expect(useSession.getState().nearbyZone).toBe('school')
    expect(listener).toHaveBeenCalledTimes(1)

    useSession.getState().setNearbyZone(null)
    expect(useSession.getState().nearbyZone).toBeNull()
    expect(listener).toHaveBeenCalledTimes(2)
    expect('nearbyZone' in initialSave()).toBe(false)
  } finally {
    unsubscribe()
  }
})

it('clears the nearby bridge when a panel opens', () => {
  useSession.getState().setNearbyZone('school')
  useSession.getState().openPanel('school')
  expect(useSession.getState()).toMatchObject({ nearbyZone: null, panel: 'school', frameloop: 'never' })
})
