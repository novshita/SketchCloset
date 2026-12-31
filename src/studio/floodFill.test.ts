import { expect, test } from 'vitest'
import { floodFill } from './floodFill.ts'

test('fills only the region enclosed by a border', () => {
  // 4x4 transparent image with an opaque black vertical wall at x=2
  const w = 4, h = 4
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) data.set([0, 0, 0, 255], (y * w + 2) * 4)
  floodFill(data, w, h, 0, 0, [255, 0, 0, 255])
  const px = (x: number, y: number) => Array.from(data.slice((y * w + x) * 4, (y * w + x) * 4 + 4))
  expect(px(1, 3)).toEqual([255, 0, 0, 255])  // left of wall: filled
  expect(px(2, 1)).toEqual([0, 0, 0, 255])    // wall untouched
  expect(px(3, 0)).toEqual([0, 0, 0, 0])      // right of wall: untouched
})
