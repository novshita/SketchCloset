import { expect, test } from 'vitest'
import { harmony, hexToHsl, hslToHex, rolesFor, temperature } from './harmony.ts'

test('hex and hsl round trip', () => {
  expect(hslToHex(hexToHsl('#c2410c'))).toBe('#c2410c')
  expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 1, l: 0.5 })
})

test('harmonies rotate the hue correctly', () => {
  expect(harmony('#ff0000', 'complementary')).toEqual(['#ff0000', '#00ffff'])
  expect(harmony('#ff0000', 'triadic')).toEqual(['#ff0000', '#00ff00', '#0000ff'])
  expect(harmony('#ff0000', 'split').map((c) => Math.round(hexToHsl(c).h))).toEqual([0, 150, 210])
  expect(harmony('#ff0000', 'monochromatic')).toHaveLength(5)
})

test('roles and temperature', () => {
  expect(rolesFor(['#111111', '#222222', '#333333', '#444444'])).toEqual({ '#111111': 'dominant', '#222222': 'secondary', '#333333': 'accent' })
  expect(temperature('#ff8800')).toBe('warm')
  expect(temperature('#0066ff')).toBe('cool')
  expect(temperature('#888888')).toBe('neutral')
})
