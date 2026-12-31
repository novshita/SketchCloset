export type Brush = 'pencil' | 'pen' | 'marker' | 'charcoal'
export const BRUSHES: Record<Brush, { label: string; width: number; alpha: number; cap: CanvasLineCap; grain: number }> = {
  pencil: { label: 'Pencil', width: 1, alpha: 0.9, cap: 'round', grain: 0 },
  pen: { label: 'Pen', width: 0.6, alpha: 1, cap: 'round', grain: 0 },
  marker: { label: 'Marker', width: 3, alpha: 0.45, cap: 'square', grain: 0 },
  charcoal: { label: 'Charcoal', width: 2.2, alpha: 0.35, cap: 'round', grain: 3 },
}
export const isBrush = (t: string): t is Brush => t in BRUSHES
