export type Role = 'dominant' | 'secondary' | 'accent'
export const ROLES: Role[] = ['dominant', 'secondary', 'accent']
export const ROLE_SHARE: Record<Role, string> = { dominant: '60%', secondary: '30%', accent: '10%' }
export const ROLE_LETTER: Record<Role, string> = { dominant: 'D', secondary: 'S', accent: 'A' }

export type Harmony = 'monochromatic' | 'analogous' | 'complementary' | 'split' | 'triadic'
export const HARMONIES: { id: Harmony; label: string; hint: string }[] = [
  { id: 'monochromatic', label: 'Monochromatic', hint: 'One colour in different values. Calm and elegant.' },
  { id: 'analogous', label: 'Analogous', hint: 'Neighbours on the wheel. Natural and harmonious.' },
  { id: 'complementary', label: 'Complementary', hint: 'Opposites on the wheel. Bold contrast.' },
  { id: 'split', label: 'Split complementary', hint: 'A base plus the two colours beside its opposite. Contrast with less tension.' },
  { id: 'triadic', label: 'Triadic', hint: 'Three colours evenly spaced. Lively and balanced.' },
]

export type Hsl = { h: number; s: number; l: number } // h 0-360, s and l 0-1

export function hexToHsl(hex: string): Hsl {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  const l = (max + min) / 2
  if (d === 0) return { h: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h = h * 60
  return { h: (h + 360) % 360, s, l }
}

export function hslToHex({ h, s, l }: Hsl) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

export function harmony(base: string, kind: Harmony): string[] {
  const { h, s, l } = hexToHsl(base)
  const at = (dh: number) => hslToHex({ h: (h + dh + 360) % 360, s, l })
  switch (kind) {
    case 'monochromatic': return [0.22, 0.38, 0.55, 0.72, 0.88].map((lv) => hslToHex({ h, s, l: lv }))
    case 'analogous': return [at(0), at(-30), at(30)]
    case 'complementary': return [at(0), at(180)]
    case 'split': return [at(0), at(150), at(210)]
    case 'triadic': return [at(0), at(120), at(240)]
  }
}

// Default roles for a generated palette: first is dominant, then secondary, then accent
export const rolesFor = (palette: string[]): Record<string, Role> =>
  Object.fromEntries(palette.slice(0, 3).map((c, i) => [c, ROLES[i]]))

export function temperature(hex: string): 'warm' | 'cool' | 'neutral' {
  const { h, s } = hexToHsl(hex)
  if (s < 0.12) return 'neutral'
  return h < 90 || h >= 330 ? 'warm' : 'cool'
}

export const SEASONS: { name: string; colours: string[]; note: string }[] = [
  { name: 'Spring', colours: ['#f4b6c2', '#8fd19e', '#f7e07a', '#9fd3f2'], note: 'Soft pink, fresh green, butter yellow, sky blue' },
  { name: 'Summer', colours: ['#fdfdfb', '#ff7f6e', '#6fd6d0', '#c9b6f2'], note: 'White, coral, aqua, lavender' },
  { name: 'Autumn', colours: ['#b7410e', '#6b7b3a', '#c19a6b', '#722f37'], note: 'Rust, olive, camel, burgundy' },
  { name: 'Winter', colours: ['#111111', '#8b1a2b', '#1f2a5a', '#0f6b4c'], note: 'Black, deep red, navy, emerald' },
]
