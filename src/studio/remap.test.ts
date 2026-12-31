import { expect, test } from 'vitest'
import { remap } from './remap.ts'

test('landmarks move to the fashion figure and widths scale about the centre', () => {
  expect(remap('M300,362')).toBe('M300,290')          // waist stays on the centre line
  expect(remap('M248,362')).toBe('M268.8,290')        // waist edge narrows (52 * 0.6)
  expect(remap('M212,204 L388,204')).toBe('M231.4,160 L368.6,160') // shoulders
  expect(remap('M300,872')).toBe('M300,790')          // ankle
})
