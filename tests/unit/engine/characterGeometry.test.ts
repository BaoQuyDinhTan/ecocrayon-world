import { describe, expect, it } from 'vitest'
import { avatarGeometry, type AvatarGeometrySet } from '../../../src/engine/player/character/avatars'
import { PLAYER_RIG } from '../../../src/engine/player/rig'

const PART_KEYS: readonly (keyof AvatarGeometrySet)[] = [
  'head', 'torso', 'armLeft', 'armRight', 'elbowLeft', 'elbowRight',
  'legLeft', 'legRight', 'kneeLeft', 'kneeRight',
]

describe('sculpted avatar geometry', () => {
  it('bakes finite vertex-coloured geometry for every joint group and preset', () => {
    const signatures = new Set<string>()
    for (const preset of [0, 1, 2] as const) {
      const set = avatarGeometry(preset)
      for (const key of PART_KEYS) {
        const geometry = set[key]
        const position = geometry.getAttribute('position')
        const normal = geometry.getAttribute('normal')
        const color = geometry.getAttribute('color')
        expect(position.count, `${preset}:${key} vertices`).toBeGreaterThan(20)
        expect(normal.count).toBe(position.count)
        expect(color.count).toBe(position.count)
        for (const array of [position.array, normal.array, color.array]) {
          let finite = true
          for (let index = 0; index < array.length; index += 1) {
            if (!Number.isFinite(array[index])) { finite = false; break }
          }
          expect(finite, `${preset}:${key} finite attributes`).toBe(true)
        }
        expect(geometry.index, `${preset}:${key} is baked non-indexed`).toBeNull()
      }
      signatures.add([set.head, set.torso, set.armLeft, set.legLeft]
        .map((geometry) => geometry.getAttribute('position').count)
        .join('-'))
    }
    // The three presets have genuinely different sculpted hair/hats/outfits,
    // not recolours of the same geometry.
    expect(signatures.size).toBe(3)
  })

  it('stays inside the established visual envelope and keeps the head/camera anchor', () => {
    expect(PLAYER_RIG.headY).toBe(1.21)
    for (const preset of [0, 1, 2] as const) {
      const set = avatarGeometry(preset)
      for (const key of PART_KEYS) set[key].computeBoundingBox()
      const head = set.head.boundingBox!
      // The sprout/hat silhouette must fit inside the 1.7 m collision envelope.
      expect(PLAYER_RIG.headY + head.max.y).toBeLessThanOrEqual(1.7)
      expect(head.min.y).toBeGreaterThan(-0.34)
      expect(Math.max(Math.abs(head.min.x), Math.abs(head.max.x))).toBeLessThan(0.5)
      expect(Math.max(Math.abs(head.min.z), Math.abs(head.max.z))).toBeLessThan(0.46)
      const torso = set.torso.boundingBox!
      expect(torso.max.y).toBeLessThan(1.16)
      expect(torso.min.y).toBeGreaterThan(-0.1)
      for (const key of ['armLeft', 'armRight', 'elbowLeft', 'elbowRight'] as const) {
        const box = set[key].boundingBox!
        expect(box.max.y).toBeLessThan(0.18)
        expect(box.min.y).toBeGreaterThan(-0.34)
      }
      for (const key of ['legLeft', 'legRight', 'kneeLeft', 'kneeRight'] as const) {
        const box = set[key].boundingBox!
        expect(box.max.y).toBeLessThan(0.14)
        expect(box.min.y).toBeGreaterThan(-0.34)
      }
    }
  })

  it('keeps each baked avatar within the triangle budget and grounded at the boot sole', () => {
    for (const preset of [0, 1, 2] as const) {
      const set = avatarGeometry(preset)
      let triangles = 0
      for (const key of PART_KEYS) {
        triangles += set[key].getAttribute('position').count / 3
      }
      expect(triangles, `preset ${preset} triangles`).toBeLessThanOrEqual(10000)
      const knee = set.kneeLeft
      knee.computeBoundingBox()
      const soleY = PLAYER_RIG.hipY + PLAYER_RIG.kneeY + (knee.boundingBox?.min.y ?? 0)
      expect(soleY).toBeCloseTo(0, 2)
    }
  })

  it('returns the same cached geometry set for a preset', () => {
    expect(avatarGeometry(1)).toBe(avatarGeometry(1))
    expect(avatarGeometry(0)).toBe(avatarGeometry(0))
  })
})
