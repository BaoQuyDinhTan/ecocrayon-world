import { expect, it } from 'vitest'
import { initialSave } from '../../../src/game/initial'
import { formatItems } from '../../../src/ui/hud/InventoryStrip'
import { minimapPoints } from '../../../src/ui/hud/MiniMap'
import { formatStats } from '../../../src/ui/hud/StatsBar'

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
  const points = minimapPoints(save)
  expect(points.map(({ locked }) => locked)).toEqual([false, false, true, true, true, true])
  for (const { x, y } of points) {
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(96)
    expect(y).toBeGreaterThan(0)
    expect(y).toBeLessThan(76)
  }
  save.world.unlockedZones = ['school', 'garden']
  expect(minimapPoints(save).map(({ locked }) => locked)).toEqual([false, false, false, true, true, true])
})
