// The garment templates and the three-quarter figure were drawn for the original, stockier body.
// This maps them onto the nine-head fashion figure: y moves landmark to landmark, x scales about
// the centre line by the ratio of the new body width to the old at that height.
const Y: [number, number][] = [[0, 0], [42, 20], [138, 112], [172, 148], [204, 160], [252, 196], [362, 290], [482, 380], [522, 410], [700, 610], [872, 790], [900, 900]]
const X: [number, number][] = [[0, 0.74], [42, 0.74], [138, 0.74], [172, 0.9], [204, 0.78], [252, 0.84], [362, 0.6], [482, 0.66], [522, 0.72], [700, 0.7], [872, 0.62], [900, 0.62]]

const lerp = (table: [number, number][], y: number) => {
  let i = 1
  while (i < table.length - 1 && table[i][0] < y) i++
  const [y0, v0] = table[i - 1], [y1, v1] = table[i]
  return v0 + ((y - y0) / (y1 - y0)) * (v1 - v0)
}

export const remap = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, xs, ys) => {
    const x = Number(xs), y = Number(ys)
    return `${Math.round((300 + (x - 300) * lerp(X, y)) * 10) / 10},${Math.round(lerp(Y, y) * 10) / 10}`
  })
