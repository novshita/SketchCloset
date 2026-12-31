import type { Fabric } from '../storage/db.ts'
import { textureTile } from './textures.ts'

// 1 for every pixel connected to (x, y) whose colour is within tolerance of the seed.
// Tolerance is loose on purpose so faint texture marks count as the same region.
export function regionMask(data: Uint8ClampedArray, width: number, height: number, x: number, y: number, tolerance = 110) {
  const mask = new Uint8Array(width * height)
  if (x < 0 || y < 0 || x >= width || y >= height) return mask
  const s = (y * width + x) * 4
  const seed = [data[s], data[s + 1], data[s + 2], data[s + 3]]
  const same = (i: number) =>
    Math.abs(data[i] - seed[0]) + Math.abs(data[i + 1] - seed[1]) +
    Math.abs(data[i + 2] - seed[2]) + Math.abs(data[i + 3] - seed[3]) <= tolerance
  const stack = [y * width + x]
  while (stack.length) {
    const p = stack.pop()!
    if (mask[p] || !same(p * 4)) continue
    mask[p] = 1
    const px = p % width
    if (px > 0) stack.push(p - 1)
    if (px < width - 1) stack.push(p + 1)
    if (p >= width) stack.push(p - width)
    if (p + width < width * height) stack.push(p + width)
  }
  return mask
}

// Replace the masked region on the target layer with a flat colour or a fabric texture.
export function paintRegion(target: CanvasRenderingContext2D, mask: Uint8Array, width: number, height: number, colour: string, fabric?: Fabric, tile?: CanvasImageSource) {
  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = width; maskCanvas.height = height
  const m = maskCanvas.getContext('2d')!
  const img = m.createImageData(width, height)
  for (let i = 0; i < mask.length; i++) if (mask[i]) img.data[i * 4 + 3] = 255
  m.putImageData(img, 0, 0)

  const paint = document.createElement('canvas')
  paint.width = width; paint.height = height
  const p = paint.getContext('2d')!
  p.fillStyle = tile ? p.createPattern(tile, 'repeat')! : fabric ? p.createPattern(textureTile(fabric, colour), 'repeat')! : colour
  p.fillRect(0, 0, width, height)
  p.globalCompositeOperation = 'destination-in'
  p.drawImage(maskCanvas, 0, 0)

  target.save()
  target.globalCompositeOperation = 'destination-out'
  target.drawImage(maskCanvas, 0, 0)
  target.globalCompositeOperation = 'source-over'
  target.drawImage(paint, 0, 0)
  target.restore()
}
