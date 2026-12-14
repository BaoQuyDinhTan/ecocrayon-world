import { describe, expect, it } from 'vitest'
import { distanceToCollider, distanceToPoint } from '../../../src/engine/collision/colliders'
import { pushOutOfCollider, resolveMove } from '../../../src/engine/collision/resolve'
import type { Collider } from '../../../src/game/types'

const WORLD = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }
const box: Collider = { kind: 'box', x: 0, z: 0, hw: 1, hd: 1 } // radius 0.4
const circle: Collider = { kind: 'circle', x: 0, z: 0, r: 1 }
it('pushes the circle out of a box from a legal start', () => {
  const p = resolveMove({ x: 1.6, z: 0 }, { x: -0.8, z: 0 }, [box], WORLD)
  expect(p.x).toBeGreaterThanOrEqual(1.4 - 1e-6) // hw 1 + radius 0.4
})
it('slides along a wall instead of stopping', () => {
  const p = resolveMove({ x: 1.5, z: 0 }, { x: -0.3, z: 0.5 }, [box], WORLD)
  expect(p.z).toBeCloseTo(0.5, 5)
  expect(p.x).toBeGreaterThanOrEqual(1.4 - 1e-6)
})
it('resolves a corner without overlap', () => {
  const p = resolveMove({ x: 1.6, z: 1.6 }, { x: -0.8, z: -0.8 }, [box], WORLD)
  expect(distanceToCollider(p, box)).toBeGreaterThanOrEqual(0.4 - 1e-6)
})
it('pushes out of a circle collider', () => {
  const p = resolveMove({ x: 1.8, z: 0 }, { x: -0.8, z: 0 }, [circle], WORLD)
  expect(Math.hypot(p.x, p.z)).toBeGreaterThanOrEqual(1.4 - 1e-6)
})
it('clamps to world bounds', () =>
  expect(resolveMove({ x: 29, z: 0 }, { x: 5, z: 0 }, [], WORLD).x).toBe(30))
it('never returns NaN', () => {
  const p = resolveMove({ x: 3, z: 0 }, { x: 0, z: 0 }, [box], WORLD)
  expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
})

it('measures the distance from a point to a collider', () => {
  expect(distanceToPoint(box, { x: 2, z: 0 })).toBeCloseTo(1)
  expect(distanceToPoint(circle, { x: 2, z: 0 })).toBeCloseTo(1)
})

it('pushes out along z from a circle collider', () => {
  const p = resolveMove({ x: 0, z: 1.8 }, { x: 0, z: -0.8 }, [circle], WORLD)
  expect(p.z).toBeGreaterThanOrEqual(1.4 - 1e-6)
})

it('pushes out on the opposite side of a box', () => {
  const p = resolveMove({ x: -1.6, z: 0 }, { x: 0.8, z: 0 }, [box], WORLD)
  expect(p.x).toBeCloseTo(-1.4, 5)
})

it('keeps output finite for non-finite inputs and bounds', () => {
  const p = resolveMove(
    { x: Number.NaN, z: Number.POSITIVE_INFINITY },
    { x: Number.NaN, z: Number.NEGATIVE_INFINITY },
    [],
    { minX: Number.NaN, maxX: Number.POSITIVE_INFINITY, minZ: Number.NaN, maxZ: Number.POSITIVE_INFINITY },
  )
  expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
})

// --- Stage 11A.2: sprint, thin wall, overlapping colliders, options ---

const RADIUS = 0.4
const EPSILON = 1e-6
const thinBox: Collider = { kind: 'box', x: 0, z: 0, hw: 0.05, hd: 1 }

it('cannot tunnel through a 0.10 m wall at sprint speed and diagonal contact', () => {
  const p = resolveMove({ x: -1.2, z: 0.8 }, { x: 2.4, z: -1.6 }, [thinBox], WORLD)
  expect(p.x).toBeLessThanOrEqual(-0.05 - RADIUS + EPSILON)
  expect(distanceToCollider(p, thinBox)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
})

it('cannot tunnel through two overlapping boxes at a seam', () => {
  const first: Collider = { kind: 'box', x: 0, z: 0, hw: 1, hd: 1 }
  const second: Collider = { kind: 'box', x: 0, z: 1.95, hw: 1, hd: 1 } // 0.05 m overlap
  const solids = [first, second]
  const p = resolveMove({ x: 0.5, z: -2 }, { x: 0, z: 4 }, solids, WORLD)

  expect(p.z).toBeLessThanOrEqual(-1 - RADIUS + EPSILON)
  for (const solid of solids) {
    expect(distanceToCollider(p, solid)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
  }
})

it('resolves a circle and an overlapping box on the same axis', () => {
  const boxSolid: Collider = { kind: 'box', x: 0, z: 0, hw: 1, hd: 1 }
  const circleSolid: Collider = { kind: 'circle', x: 2.2, z: 0, r: 0.6 }
  const solids = [boxSolid, circleSolid]
  const p = resolveMove({ x: -2, z: 0 }, { x: 4, z: 0 }, solids, WORLD)

  for (const solid of solids) {
    expect(distanceToCollider(p, solid)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
  }
})

it('resolves a corner approached from both axes', () => {
  for (const [from, delta] of [
    [{ x: 1.6, z: 1.6 }, { x: -0.8, z: -0.8 }],
    [{ x: -1.6, z: -1.6 }, { x: 0.8, z: 0.8 }],
    [{ x: 1.6, z: -1.6 }, { x: -0.8, z: 0.8 }],
    [{ x: -1.6, z: 1.6 }, { x: 0.8, z: -0.8 }],
  ] as const) {
    const p = resolveMove(from, delta, [box], WORLD)
    expect(distanceToCollider(p, box)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
  }
})

it('does not jitter when starting exactly on the expanded boundary', () => {
  const stationary = resolveMove({ x: 1.4, z: 0 }, { x: 0, z: 0 }, [box], WORLD)
  expect(stationary).toEqual({ x: 1.4, z: 0 })

  const inward = resolveMove({ x: 1.4, z: 0 }, { x: -0.01, z: 0 }, [box], WORLD)
  expect(inward.x).toBeCloseTo(1.4, 5)
  expect(distanceToCollider(inward, box)).toBeGreaterThanOrEqual(RADIUS - EPSILON)

  const tangent = resolveMove({ x: 1.4, z: 0 }, { x: 0, z: 0.6 }, [box], WORLD)
  expect(tangent.x).toBeCloseTo(1.4, 5)
})

it('survives a 2 s delta spike without crossing a thin wall', () => {
  const p = resolveMove({ x: -3, z: 0 }, { x: 12, z: 0 }, [thinBox], WORLD)
  expect(p.x).toBeLessThanOrEqual(-0.05 - RADIUS + EPSILON)
  expect(distanceToCollider(p, thinBox)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
})

it('honours custom radius, substep and iteration options', () => {
  const p = resolveMove({ x: 1.4, z: 0 }, { x: -1, z: 0 }, [box], WORLD, {
    radius: 0.2,
    maxSubstep: 0.05,
    iterations: 2,
  })
  expect(p.x).toBeCloseTo(1.2, 5)
  expect(distanceToCollider(p, box)).toBeGreaterThanOrEqual(0.2 - EPSILON)
})

it('caps huge finite deltas without producing oversized substeps or tunnelling', () => {
  const p = resolveMove({ x: -1, z: 0 }, { x: 1_000_000, z: 0 }, [thinBox], WORLD)
  expect(p.x).toBeLessThanOrEqual(-0.05 - RADIUS + EPSILON)
  expect(distanceToCollider(p, thinBox)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
})

it('resolves a two-collider concave corner without penetrating either wall', () => {
  const horizontal: Collider = { kind: 'box', x: 0, z: 0, hw: 2, hd: 0.5 }
  const vertical: Collider = { kind: 'box', x: 2, z: 2, hw: 0.5, hd: 2 }
  const solids = [horizontal, vertical]
  const p = resolveMove({ x: -2, z: -2 }, { x: 4, z: 4 }, solids, WORLD)
  for (const solid of solids) {
    expect(distanceToCollider(p, solid)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
  }
})

it('pushes a start inside a box or circle out to the nearest legal side', () => {
  for (const solid of [box, circle]) {
    const p = resolveMove({ x: 0.1, z: 0.05 }, { x: 0, z: 0 }, [solid], WORLD)
    expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
    expect(distanceToCollider(p, solid)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
  }
})

it('falls back to safe defaults for unusable options', () => {
  const p = resolveMove({ x: 1.4, z: 0 }, { x: -1, z: 0 }, [box], WORLD, {
    radius: Number.NaN,
    maxSubstep: 0,
    iterations: -3,
  })
  expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
  expect(distanceToCollider(p, box)).toBeGreaterThanOrEqual(RADIUS - EPSILON)
})

describe('residual push-out', () => {
  it('leaves a legal position untouched', () => {
    const legal = { x: 1.4, z: 0 }
    expect(pushOutOfCollider(legal, box, RADIUS)).toBe(legal)
  })

  it('pushes a box corner out to the circle boundary', () => {
    const pushed = pushOutOfCollider({ x: 1.2, z: 1.2 }, box, RADIUS)
    expect(distanceToCollider(pushed, box)).toBeCloseTo(RADIUS, 6)
    expect(pushed.x).toBeGreaterThan(1.2)
    expect(pushed.z).toBeGreaterThan(1.2)

    const negative = pushOutOfCollider({ x: -1.2, z: -1.2 }, box, RADIUS)
    expect(distanceToCollider(negative, box)).toBeCloseTo(RADIUS, 6)
    expect(negative.x).toBeLessThan(-1.2)
    expect(negative.z).toBeLessThan(-1.2)
  })

  it('exits an inside-box centre through the nearest face on either side', () => {
    const throughZ = pushOutOfCollider({ x: 0, z: 0.2 }, box, RADIUS)
    expect(distanceToCollider(throughZ, box)).toBeCloseTo(RADIUS, 6)
    expect(throughZ.z).toBeCloseTo(1.4, 6)

    const narrowBox: Collider = { kind: 'box', x: 0, z: 0, hw: 0.2, hd: 0.5 }
    const throughNegativeX = pushOutOfCollider({ x: -0.1, z: 0 }, narrowBox, RADIUS)
    expect(distanceToCollider(throughNegativeX, narrowBox)).toBeCloseTo(RADIUS, 6)
    expect(throughNegativeX.x).toBeCloseTo(-0.6, 6)

    const throughPositiveX = pushOutOfCollider({ x: 0.1, z: 0 }, narrowBox, RADIUS)
    expect(distanceToCollider(throughPositiveX, narrowBox)).toBeCloseTo(RADIUS, 6)
    expect(throughPositiveX.x).toBeCloseTo(0.6, 6)
  })

  it('pushes out of a circle, including its exact centre', () => {
    const pushed = pushOutOfCollider({ x: 0.2, z: 0 }, circle, RADIUS)
    expect(Math.hypot(pushed.x, pushed.z)).toBeCloseTo(1.4, 6)

    const centred = pushOutOfCollider({ x: 0, z: 0 }, circle, RADIUS)
    expect(centred).toEqual({ x: 1.4, z: 0 })
  })
})
