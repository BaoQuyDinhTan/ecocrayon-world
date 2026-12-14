import { expect, it } from 'vitest'
import { markCreditsSeen } from '../../../src/game/credits'
import { initialSave } from '../../../src/game/initial'

it('marks credits seen once and keeps a repeated call inert', () => {
  const save = initialSave()
  const seen = markCreditsSeen(save)
  expect(seen.flags.creditsSeen).toBe(true)
  expect(save.flags.creditsSeen).toBe(false)
  expect(markCreditsSeen(seen)).toBe(seen)
})
