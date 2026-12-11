import { describe, expect, it } from 'vitest'
import { levelFor } from '../../../src/game/level'

describe('levelFor', () => {
  it('starts at 1', () => expect(levelFor(0)).toBe(1))

  it('advances every 6 stars', () => {
    expect(levelFor(5)).toBe(1)
    expect(levelFor(6)).toBe(2)
  })

  it('reaches level 4 at the MVP total of 18', () => expect(levelFor(18)).toBe(4))
  it('never returns below 1 for negative input', () => expect(levelFor(-3)).toBe(1))
})
