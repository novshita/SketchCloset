import type { Fabric } from '../storage/db.ts'

const TILE = 32

// A repeating 32x32 tile of the fabric in the given colour. Marks stay faint so a
// textured region still flood-fills as one region (see fill.ts tolerance).
export function textureTile(fabric: Fabric, colour: string) {
  const c = document.createElement('canvas')
  c.width = c.height = TILE
  const g = c.getContext('2d')!
  g.fillStyle = colour
  g.fillRect(0, 0, TILE, TILE)
  const light = 'rgba(255,255,255,0.08)', dark = 'rgba(0,0,0,0.05)'
  const line = (x1: number, y1: number, x2: number, y2: number, style: string, w = 1) => {
    g.strokeStyle = style; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke()
  }
  switch (fabric) {
    case 'cotton': // plain weave grid
      for (let i = 0; i < TILE; i += 4) { line(i + 0.5, 0, i + 0.5, TILE, light); line(0, i + 0.5, TILE, i + 0.5, light) }
      break
    case 'linen': // weave with slubs
      for (let i = 0; i < TILE; i += 4) { line(i + 0.5, 0, i + 0.5, TILE, light); line(0, i + 0.5, TILE, i + 0.5, light) }
      line(2, 6.5, 18, 6.5, dark, 2); line(14, 22.5, 30, 22.5, dark, 2); line(9.5, 10, 9.5, 20, dark, 2)
      break
    case 'silk': // soft diagonal sheen
      for (let i = -TILE; i < TILE * 2; i += 8) line(i, 0, i + TILE, TILE, light, 3)
      break
    case 'georgette': // fine dots
      g.fillStyle = light
      for (let y = 1; y < TILE; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < TILE; x += 4) g.fillRect(x, y, 1.5, 1.5)
      break
    case 'denim': // twill
      for (let i = -TILE; i < TILE * 2; i += 4) { line(i, TILE, i + TILE, 0, light); line(i + 2, TILE, i + TILE + 2, 0, dark) }
      break
  }
  return c
}

export const textureDataUrl = (fabric: Fabric, colour: string) => textureTile(fabric, colour).toDataURL()
