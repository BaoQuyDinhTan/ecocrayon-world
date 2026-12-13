import { expect, it } from 'vitest'
import { materials } from '../../../src/engine/art/materials'
import { artPalette, palette } from '../../../src/theme'

const palettes = new Set<string>([...Object.values(palette), ...Object.values(artPalette)])

it('keeps the six approved palette identities unchanged', () => {
  expect(palette).toEqual({
    leaf: '#4CAF50',
    sun: '#FFC93C',
    sky: '#4FB3E8',
    carrot: '#F58220',
    cream: '#FFF8E7',
    ink: '#2E3A2F',
  })
})

it('uses only audited art tokens and valid hex colours', () => {
  for (const [name, material] of Object.entries(materials)) {
    expect(material.color, name).toMatch(/^#[0-9A-F]{6}$/i)
    expect(palettes.has(material.color), `${name} must come from an audited token`).toBe(true)
    expect(material.roughness, name).toBeGreaterThanOrEqual(0)
    expect(material.roughness, name).toBeLessThanOrEqual(1)
    expect(material.metalness, name).toBeGreaterThanOrEqual(0)
    expect(material.metalness, name).toBeLessThanOrEqual(1)
  }
})

it('promotes the accepted factory red and identity colours into audited tokens', () => {
  expect(artPalette.waxRed).toBe('#E5484D')
  expect(materials.waxRed.color).toBe(artPalette.waxRed)
  expect(materials.leaf.color).toBe(palette.leaf)
  expect(materials.ink.color).toBe(palette.ink)
  expect(materials.sun.color).toBe(palette.sun)
  expect(materials.cream.color).toBe(palette.cream)
  expect(materials.carrot.color).toBe(palette.carrot)
})

it('covers every required surface family for later stage tasks', () => {
  for (const name of [
    'grass', 'path', 'stone', 'plaster', 'roof', 'timber', 'soil', 'leaf',
    'water', 'glass', 'metal', 'waxRed', 'waxGreen', 'waxBlue', 'ink',
    'sun', 'cream', 'carrot', 'shadow',
  ] as const) {
    expect(materials[name], name).toBeDefined()
  }
})

it('derives a distinct token family without duplicate hex values', () => {
  const values = Object.values(artPalette)
  const expectedDuplicates = new Set(['#4CAF50', '#4FB3E8', '#FFC93C', '#2E3A2F', '#FFF8E7'])
  const seen = new Map<string, number>()
  for (const value of values) seen.set(value, (seen.get(value) ?? 0) + 1)
  for (const [value, count] of seen) {
    if (expectedDuplicates.has(value)) continue
    expect(count, `${value} should be a distinct derived token`).toBe(1)
  }
})
