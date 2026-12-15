import { describe, expect, it } from 'vitest'
import {
  getBroadleafCanopyGeometry,
  getBushGeometry,
  getPineCanopyGeometry,
  getPoplarCanopyGeometry,
} from '../../../src/engine/village/props/canopyGeometry'

function signedVolume(positions: ArrayLike<number>, count: number): number {
  let volume = 0
  for (let index = 0; index < count; index += 3) {
    const a = index * 3
    const [ax, ay, az] = [positions[a]!, positions[a + 1]!, positions[a + 2]!]
    const [bx, by, bz] = [positions[a + 3]!, positions[a + 4]!, positions[a + 5]!]
    const [cx, cy, cz] = [positions[a + 6]!, positions[a + 7]!, positions[a + 8]!]
    volume += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)
  }
  return volume / 6
}

describe('storybook canopy geometry', () => {
  it('builds smooth vertex-coloured, outward-facing canopies within the foliage triangle budget', () => {
    const cases = [
      { name: 'broadleaf', get: getBroadleafCanopyGeometry, maxTriangles: 260 },
      { name: 'pine', get: getPineCanopyGeometry, maxTriangles: 200 },
      { name: 'poplar', get: getPoplarCanopyGeometry, maxTriangles: 170 },
      { name: 'bush', get: getBushGeometry, maxTriangles: 100 },
    ] as const
    for (const entry of cases) {
      const geometry = entry.get()
      const position = geometry.getAttribute('position')
      const normal = geometry.getAttribute('normal')
      const color = geometry.getAttribute('color')
      expect(position.count, `${entry.name} vertices`).toBeGreaterThan(30)
      expect(normal.count).toBe(position.count)
      expect(color.count).toBe(position.count)
      expect(position.count / 3, `${entry.name} triangles`).toBeLessThanOrEqual(entry.maxTriangles)
      for (const array of [position.array, normal.array, color.array]) {
        let finite = true
        for (let index = 0; index < array.length; index += 1) {
          if (!Number.isFinite(array[index])) { finite = false; break }
        }
        expect(finite, `${entry.name} finite attributes`).toBe(true)
      }
      // Vertex colours encode the baked top-light/shaded-underside gradient.
      let minColor = Infinity
      let maxColor = -Infinity
      for (let index = 0; index < color.count; index += 1) {
        const value = color.getX(index)
        minColor = Math.min(minColor, value)
        maxColor = Math.max(maxColor, value)
      }
      expect(maxColor - minColor, `${entry.name} gradient`).toBeGreaterThan(0.08)
      expect(signedVolume(position.array as Float32Array, position.count), `${entry.name} outward winding`).toBeGreaterThan(0)
      expect(entry.get(), `${entry.name} cached`).toBe(geometry)
    }
  })
})
