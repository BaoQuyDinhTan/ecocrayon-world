import { expect, it } from 'vitest'
import { HERO_FOOTPRINTS, WORLD_BOUNDS, ZONE_ANCHORS } from '../../../src/engine/worldLayout'
import { initialSave } from '../../../src/game/initial'
import { formatItems } from '../../../src/ui/hud/InventoryStrip'
import { minimapPoints } from '../../../src/ui/hud/MiniMap'
import { formatStats } from '../../../src/ui/hud/StatsBar'

const villageLayout = {
  bounds: WORLD_BOUNDS,
  landmarks: [
    { zone: 'plaza', ...ZONE_ANCHORS.plaza },
    { zone: 'school', ...HERO_FOOTPRINTS.school },
    { zone: 'garden', ...HERO_FOOTPRINTS.garden },
    { zone: 'factory', ...HERO_FOOTPRINTS.factory },
    { zone: 'studio', ...HERO_FOOTPRINTS.studio },
    { zone: 'gallery', ...HERO_FOOTPRINTS.gallery },
  ],
} as const

it('formats the initial HUD from the version 1 save', () => {
  const save = initialSave()
  expect(save).toMatchObject({
    version: 1,
    world: { unlockedZones: ['plaza', 'school'] },
    inventory: { seeds: 0, carrots: 0, crayonBoxes: 0 },
    rewards: { stars: 0, greenPoints: 0 },
  })
  expect(formatStats(save)).toEqual({ stars: '0 ⭐', green: '✿ 0', level: 'Cấp 1' })
  expect(formatItems(save)).toEqual({ seeds: 'Hạt giống 0', carrot: 'Cà rốt 0', box: 'Hộp màu 0' })
})

it('marks locked zones without hiding them or locking the plaza', () => {
  const save = initialSave()
  const points = minimapPoints(save, villageLayout)
  expect(points.map(({ locked }) => locked)).toEqual([false, false, true, true, true, true])
  for (const { x, y } of points) {
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(96)
    expect(y).toBeGreaterThan(0)
    expect(y).toBeLessThan(76)
  }
  save.world.unlockedZones = ['school', 'garden']
  expect(minimapPoints(save, villageLayout).map(({ locked }) => locked)).toEqual([false, false, false, true, true, true])
})

it('plots the plaza and building footprint centers rather than the door anchors', () => {
  expect(minimapPoints(initialSave(), villageLayout).map(({ x, y }) => [x, y])).toEqual([
    [48, 38], [48, 21], [64.5, 35], [62, 53], [34, 53], [31.5, 35],
  ])
})

it('projects equal world distances equally, with north up and east right', () => {
  const layout = {
    bounds: WORLD_BOUNDS,
    landmarks: [
      { zone: 'plaza', x: 0, z: 0 },
      { zone: 'school', x: 0, z: -30 },
      { zone: 'garden', x: 30, z: 0 },
      { zone: 'factory', x: 0, z: 30 },
      { zone: 'studio', x: -30, z: 0 },
    ],
  } as const
  expect(minimapPoints(initialSave(), layout).map(({ x, y }) => [x, y])).toEqual([
    [48, 38], [48, 8], [78, 38], [48, 68], [18, 38],
  ])
})
