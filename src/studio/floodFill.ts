// Fills the connected region of pixels matching the colour at (x, y) with rgba. Mutates data in place.
export function floodFill(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  rgba: [number, number, number, number],
  tolerance = 40,
) {
  if (x < 0 || y < 0 || x >= width || y >= height) return
  const start = (y * width + x) * 4
  const target = [data[start], data[start + 1], data[start + 2], data[start + 3]]
  const same = (i: number) =>
    Math.abs(data[i] - target[0]) + Math.abs(data[i + 1] - target[1]) +
    Math.abs(data[i + 2] - target[2]) + Math.abs(data[i + 3] - target[3]) <= tolerance
  if (target.every((v, k) => v === rgba[k])) return
  const visited = new Uint8Array(width * height)
  const stack = [y * width + x]
  while (stack.length) {
    const p = stack.pop()!
    if (visited[p] || !same(p * 4)) continue
    visited[p] = 1
    data.set(rgba, p * 4)
    const px = p % width
    if (px > 0) stack.push(p - 1)
    if (px < width - 1) stack.push(p + 1)
    if (p >= width) stack.push(p - width)
    if (p + width < width * height) stack.push(p + width)
  }
}
