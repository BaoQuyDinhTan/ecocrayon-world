import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'
import { LANDMARK_SIGN_KEYS } from '../../../src/engine/village/signage'

it('provides the five approved Vietnamese landmark signboards from copy keys', () => {
  expect(Object.fromEntries(
    Object.entries(LANDMARK_SIGN_KEYS).map(([zone, key]) => [zone, COPY[key]]),
  )).toEqual({
    school: 'LỚP HỌC',
    garden: 'KHU VƯỜN',
    factory: 'XƯỞNG BÚT MÀU',
    studio: 'XƯỞNG VẼ',
    gallery: 'PHÒNG TRANH',
  })
  for (const key of Object.values(LANDMARK_SIGN_KEYS)) {
    expect(COPY[key]).toBe(COPY[key].toLocaleUpperCase('vi'))
  }
})
