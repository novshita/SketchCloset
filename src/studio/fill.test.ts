import { expect, test } from 'vitest'
import { regionMask } from './fill.ts'

test('region stops at a drawn border and tolerates faint texture marks', () => {
  // 4x4: blue fill left of a black wall at x=2, transparent right of it; (1,3) carries a faint texture mark
  const w = 4, h = 4
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < 2; x++) data.set([100, 150, 200, 255], (y * w + x) * 4)
  for (let y = 0; y < h; y++) data.set([0, 0, 0, 255], (y * w + 2) * 4)
  data.set([112, 160, 208, 255], (3 * w + 1) * 4)
  const mask = regionMask(data, w, h, 0, 0)
  const at = (x: number, y: number) => mask[y * w + x]
  expect(at(1, 0)).toBe(1)
  expect(at(1, 3)).toBe(1)  // faint mark still part of the region
  expect(at(2, 1)).toBe(0)  // wall
  expect(at(3, 0)).toBe(0)  // other side of the wall
})
