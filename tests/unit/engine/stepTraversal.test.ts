import { describe, expect, it } from 'vitest'
import type { SolidVolume, WalkableSurface, WorldModel } from '../../../src/engine/collision/modelTypes'
import {
  MAX_STEP_DOWN,
  MAX_STEP_UP,
  PLAYER_HEIGHT,
  surfaceHeightAt,
} from '../../../src/engine/collision/surfaces'
import { CAMERA_PIVOT_HEIGHT, cameraPivotY } from '../../../src/engine/player/pose'
import { stepPlayer } from '../../../src/engine/player/stepPlayer'
import { initialSave } from '../../../src/game/initial'
import type { InputFrame, PlayerState } from '../../../src/game/types'

const WORLD = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }
const SPAWN: PlayerState = {
  position: { x: 0, y: 0, z: 0 },
  velocity: { x: 0, z: 0 },
  yaw: 0,
}
const FORWARD: InputFrame = { moveX: 1, moveZ: 0, run: false }

function stepSurface(overrides: Partial<WalkableSurface> = {}): WalkableSurface {
  return {
    id: 'test.step',
    shape: { kind: 'box', x: 1, z: 0, hw: 0.5, hd: 2 },
    top: 0.16,
    category: 'step',
    ...overrides,
  }
}

function solid(overrides: Partial<SolidVolume> & Pick<SolidVolume, 'shape'>): SolidVolume {
  return {
    id: 'test.solid',
    bottom: 0,
    top: 1,
    camera: false,
    category: 'prop',
    ...overrides,
  }
}

function model(
  solids: readonly SolidVolume[] = [],
  surfaces: readonly WalkableSurface[] = [],
): Pick<WorldModel, 'solids' | 'surfaces' | 'bounds'> {
  return { solids, surfaces, bounds: WORLD }
}

function walk(
  start: PlayerState,
  world: Pick<WorldModel, 'solids' | 'surfaces' | 'bounds'>,
  frames: number,
  input: InputFrame = FORWARD,
  bodyHeight?: number,
): PlayerState {
  let player = start
  for (let frame = 0; frame < frames; frame += 1) {
    player = stepPlayer(player, input, 0.05, world, bodyHeight)
  }
  return player
}

describe('surface sampling', () => {
  it('publishes the approved step constants', () => {
    expect(PLAYER_HEIGHT).toBe(1.7)
    expect(MAX_STEP_UP).toBe(0.3)
    expect(MAX_STEP_DOWN).toBe(0.5)
  })

  it('samples the highest surface under the player footprint', () => {
    const surfaces = [
      stepSurface({ id: 'low', top: 0.1 }),
      stepSurface({ id: 'high', top: 0.16 }),
    ]
    expect(surfaceHeightAt(1, 0, surfaces, 0)).toBeCloseTo(0.16, 6)
    expect(surfaceHeightAt(1.85, 0, [stepSurface()], 0)).toBeCloseTo(0.16, 6)
    expect(surfaceHeightAt(1.95, 0, [stepSurface()], 0)).toBe(0)
  })

  it('rejects a surface higher than one step above the feet', () => {
    expect(surfaceHeightAt(1, 0, [stepSurface({ top: 0.4 })], 0)).toBe(0)
    expect(surfaceHeightAt(1, 0, [stepSurface({ top: 0.4 })], 0.3)).toBeCloseTo(0.4, 6)
  })

  it('settles onto the highest lower surface when stepping down beyond MAX_STEP_DOWN', () => {
    const surfaces = [
      stepSurface({ id: 'low', top: 0.1 }),
      stepSurface({ id: 'high', top: 0.2 }),
    ]
    expect(surfaceHeightAt(1, 0, surfaces, 0.8)).toBeCloseTo(0.2, 6)
    expect(surfaceHeightAt(1, 0, [stepSurface({ top: 0.2 })], 0.6)).toBeCloseTo(0.2, 6)
    expect(surfaceHeightAt(3, 0, surfaces, 0.8)).toBe(0)
  })

  it('accepts exactly 0.30 m and rejects 0.3001 m', () => {
    expect(surfaceHeightAt(1, 0, [stepSurface({ top: 0.3 })], 0)).toBeCloseTo(0.3, 6)
    expect(surfaceHeightAt(1, 0, [stepSurface({ top: 0.3001 })], 0)).toBe(0)
  })

  it('ignores unusable surface data and non-finite samples', () => {
    const invalid = stepSurface({ id: 'invalid', top: Number.NaN })
    const centred = stepSurface({
      id: 'centred',
      shape: { kind: 'box', x: 0, z: 0, hw: 1, hd: 1 },
    })
    expect(surfaceHeightAt(Number.NaN, Number.POSITIVE_INFINITY, [invalid, centred], Number.NaN))
      .toBeCloseTo(0.16, 6)
  })
})

describe('step traversal', () => {
  it('lifts the player onto a 0.16 m step and settles on the ground after it', () => {
    const world = model([], [stepSurface()])
    const onStep = walk(SPAWN, world, 12)
    expect(onStep.position.y).toBeCloseTo(0.16, 6)
    expect(onStep.position.x).toBeGreaterThan(1)

    const offStep = walk(onStep, world, 24)
    expect(offStep.position.x).toBeGreaterThan(2)
    expect(offStep.position.y).toBe(0)
  })

  it('blocks a 0.40 m step instead of lifting or tunnelling', () => {
    const obstacle = solid({
      id: 'test.high-step',
      shape: { kind: 'box', x: 1, z: 0, hw: 0.5, hd: 2 },
      bottom: 0,
      top: 0.4,
    })
    const world = model([obstacle], [stepSurface({ top: 0.4 })])
    const blocked = walk(SPAWN, world, 80)

    expect(blocked.position.y).toBe(0)
    expect(blocked.position.x).toBeLessThanOrEqual(0.1 + 1e-6)
  })

  it('lifts onto an exact 0.30 m step', () => {
    const lifted = walk(SPAWN, model([], [stepSurface({ top: 0.3 })]), 12)
    expect(lifted.position.y).toBeCloseTo(0.3, 6)
  })

  it('keeps non-finite feet and body heights safe', () => {
    const nonFiniteFeet = stepPlayer(
      { ...SPAWN, position: { x: 1, y: Number.NaN, z: 0 } },
      FORWARD,
      0.05,
      model([], [stepSurface()]),
      Number.NaN,
    )
    expect(Number.isFinite(nonFiniteFeet.position.y)).toBe(true)
    expect(nonFiniteFeet.position.y).toBeCloseTo(0.16, 6)

    const awning = solid({
      id: 'test.infinite-body-awning',
      shape: { kind: 'box', x: 2, z: 0, hw: 1, hd: 2 },
      bottom: 1.8,
      top: 2,
    })
    const passed = walk(SPAWN, model([awning]), 16, FORWARD, Number.POSITIVE_INFINITY)
    expect(passed.position.x).toBeGreaterThan(1.5)
  })

  it('does not block the body under an overhead volume above PLAYER_HEIGHT', () => {
    const awning = solid({
      id: 'test.awning',
      shape: { kind: 'box', x: 2, z: 0, hw: 1, hd: 2 },
      bottom: 1.8,
      top: 2,
      category: 'prop',
    })
    const world = model([awning])
    const passed = walk(SPAWN, world, 16)
    expect(passed.position.x).toBeGreaterThan(1.5)
    expect(passed.position.y).toBe(0)
  })

  it('ignores a low bench once it is below the feet', () => {
    const bench = solid({
      id: 'test.bench',
      shape: { kind: 'box', x: 2, z: 0, hw: 1, hd: 2 },
      bottom: 0,
      top: 0.45,
    })
    const platform = stepSurface({
      id: 'test.platform',
      shape: { kind: 'box', x: 2, z: 0, hw: 3, hd: 3 },
      top: 0.5,
      category: 'platform',
    })
    const start: PlayerState = {
      position: { x: 0, y: 0.5, z: 0 },
      velocity: { x: 0, z: 0 },
      yaw: 0,
    }
    const passed = walk(start, model([bench], [platform]), 12)
    expect(passed.position.x).toBeGreaterThan(1)
    expect(passed.position.y).toBeCloseTo(0.5, 6)
  })

  it('honours an optional shorter body height', () => {
    const lowAwning = solid({
      id: 'test.low-awning',
      shape: { kind: 'box', x: 2, z: 0, hw: 1, hd: 2 },
      bottom: 0.8,
      top: 1,
    })
    const blocked = walk(SPAWN, model([lowAwning]), 16)
    expect(blocked.position.x).toBeLessThanOrEqual(0.6 + 1e-6)

    const shortBody = walk(SPAWN, model([lowAwning]), 16, FORWARD, 0.5)
    expect(shortBody.position.x).toBeGreaterThan(1.5)
  })

  it('never writes the derived y into SaveState.world.positions', () => {
    const save = initialSave()
    const before = structuredClone(save)
    const saved = save.world.positions.village
    const start: PlayerState = {
      position: { x: saved.x, y: saved.y, z: saved.z },
      velocity: { x: 0, z: 0 },
      yaw: 0,
    }

    const stepped = walk(start, model([], [stepSurface()]), 12)
    expect(stepped.position.y).toBeCloseTo(0.16, 6)
    expect(saved.y).toBe(0)
    expect(save).toEqual(before)
  })

  it('keeps the camera pivot at feet y + 1.4 and finite', () => {
    expect(CAMERA_PIVOT_HEIGHT).toBe(1.4)
    expect(cameraPivotY(0)).toBeCloseTo(1.4, 6)
    expect(cameraPivotY(0.16)).toBeCloseTo(1.56, 6)
    expect(cameraPivotY(Number.NaN)).toBeCloseTo(1.4, 6)
  })
})
