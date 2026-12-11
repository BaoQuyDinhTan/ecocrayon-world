import { expect, it } from 'vitest'
import { validateProfile } from '../../../src/ui/screens/AvatarSetup'

it('trims and accepts a normal name', () => {
  expect(validateProfile('  Bin  ', 1)).toEqual({ ok: true, name: 'Bin', preset: 1 })
})

it('accepts a 16-character name after trimming', () => {
  const name = 'a'.repeat(16)
  expect(validateProfile(` ${name} `, 2)).toEqual({ ok: true, name, preset: 2 })
})

it('rejects an empty name', () => expect(validateProfile('   ', 0).ok).toBe(false))
it('rejects a too-long name', () => expect(validateProfile('a'.repeat(17), 0).ok).toBe(false))

it.each([-1, 1.5, 9, NaN])('rejects the unknown preset %s', (preset) => {
  expect(validateProfile('Bin', preset).ok).toBe(false)
})
