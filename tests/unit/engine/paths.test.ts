import { expect, it } from 'vitest'
import { pathStrip } from '../../../src/engine/village/paths'
import { VILLAGE_PATHS } from '../../../src/engine/worldLayout'

it('centres every walkway between the plaza rim and its anchor', () => {
  for (const path of VILLAGE_PATHS) {
    const strip = pathStrip(path.target, path.width)
    const reach = Math.hypot(path.target.x, path.target.z)
    expect(strip.length).toBeCloseTo(reach - 5.5)
    expect(Math.hypot(strip.centre[0], strip.centre[2])).toBeCloseTo((5.5 + reach) / 2)
    expect(strip.angle).toBeCloseTo(Math.atan2(path.target.x, path.target.z))
    expect(strip.width).toBe(path.width)
  }
})

it('offsets the two edge strips exactly half a body plus the edging width', () => {
  const target = { x: 14, z: 9.5 }
  const strip = pathStrip(target, 1.7)
  for (const edge of strip.edges) {
    const dx = edge[0] - strip.centre[0]
    const dz = edge[2] - strip.centre[2]
    expect(Math.hypot(dx, dz)).toBeCloseTo(1.7 / 2 + 0.07)
    // The offset is perpendicular to the walkway direction.
    expect(dx * Math.sin(strip.angle) + dz * Math.cos(strip.angle)).toBeCloseTo(0)
  }
})

it('returns an inert strip for a target inside the plaza or invalid geometry', () => {
  for (const target of [{ x: 0, z: 0 }, { x: 3, z: 4 }, { x: Number.NaN, z: 4 }]) {
    const strip = pathStrip(target, 1.6)
    expect(strip.length).toBe(0)
    expect(strip.centre).toEqual([0, 0.026, 0])
    expect(strip.edges).toEqual([[0, 0.026, 0], [0, 0.026, 0]])
  }
})
