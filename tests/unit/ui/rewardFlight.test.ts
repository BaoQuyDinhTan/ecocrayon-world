import { expect, it } from 'vitest'
import { rewardFlightFor } from '../../../src/ui/common/RewardFlight'

it('flies a crayon only on the first box and a badge on a new badge', () => {
  expect(rewardFlightFor({ boxes: 0, badges: 3 }, { boxes: 1, badges: 3 })).toBe('crayon')
  expect(rewardFlightFor({ boxes: 1, badges: 3 }, { boxes: 1, badges: 3 })).toBeNull()
  expect(rewardFlightFor({ boxes: 1, badges: 3 }, { boxes: 1, badges: 4 })).toBe('badge')
  expect(rewardFlightFor({ boxes: 0, badges: 3 }, { boxes: 0, badges: 3 })).toBeNull()
})

it('prefers the box hand-off when both change in one step', () => {
  expect(rewardFlightFor({ boxes: 0, badges: 3 }, { boxes: 1, badges: 4 })).toBe('crayon')
})
