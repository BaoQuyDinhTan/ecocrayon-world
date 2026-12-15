import { expect, it } from 'vitest'
import { distanceToCollider } from '../../../src/engine/collision/colliders'
import { distanceToSerializedSolid } from '../../e2e/helpers/collision'

it('matches the engine distance oracle for boxes and circles', () => {
  const box = { kind: 'box' as const, x: 2, z: -1, hw: 0.6, hd: 0.4 }
  const circle = { kind: 'circle' as const, x: -3, z: 4, r: 0.9 }
  for (const point of [{ x: 0, z: 0 }, { x: 2.1, z: -1 }, { x: 4, z: 2 }, { x: -3, z: 5.5 }]) {
    expect(distanceToSerializedSolid(point, box)).toBeCloseTo(distanceToCollider(point, box), 12)
    expect(distanceToSerializedSolid(point, circle)).toBeCloseTo(distanceToCollider(point, circle), 12)
  }
})
