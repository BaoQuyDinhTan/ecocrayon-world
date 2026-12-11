import { expect, it } from 'vitest'
import { distanceToCollider, distanceToPoint } from '../../../src/engine/collision/colliders'
import { resolveMove } from '../../../src/engine/collision/resolve'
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
