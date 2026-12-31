import { useState } from 'react'
import { HARMONIES, SEASONS, harmony, hexToHsl, hslToHex, rolesFor, temperature, type Harmony, type Role } from './harmony.ts'

type Props = { base: string; onPick: (palette: string[], roles: Record<string, Role>, replace: boolean) => void; onClose: () => void }

const R = 60, r = 32
const wedge = (i: number) => {
  const a0 = ((i * 30 - 90) * Math.PI) / 180, a1 = (((i + 1) * 30 - 90) * Math.PI) / 180
  const p = (rad: number, a: number) => `${70 + rad * Math.cos(a)},${70 + rad * Math.sin(a)}`
  return `M${p(R, a0)} A${R},${R} 0 0 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 0 0 ${p(r, a0)} Z`
}
const dot = (h: number) => { const a = ((h - 90) * Math.PI) / 180; return { cx: 70 + 46 * Math.cos(a), cy: 70 + 46 * Math.sin(a) } }

export function ColourWheel({ base, onPick, onClose }: Props) {
  const [hsl, setHsl] = useState(() => { const v = hexToHsl(base); return { ...v, s: v.s || 0.6 } })
  const [kind, setKind] = useState<Harmony>('complementary')
  const current = hslToHex(hsl)
  const palette = harmony(current, kind)
  const info = HARMONIES.find((x) => x.id === kind)!
  return (
    <div className="popover">
      <div className="popover-head"><b>Colour wheel</b><button onClick={onClose}>×</button></div>
      <div className="wheel-row">
        <svg viewBox="0 0 140 140" width="140" height="140">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={wedge(i)} fill={`hsl(${i * 30 + 15} 80% 50%)`} stroke="#fff" onClick={() => setHsl({ ...hsl, h: i * 30 + 15 })} style={{ cursor: 'pointer' }} />
          ))}
          <circle cx="70" cy="70" r="26" fill={current} />
          {palette.map((c, i) => <circle key={i} {...dot(hexToHsl(c).h)} r={i === 0 ? 6 : 4} fill={c} stroke="#222" strokeWidth="1.5" />)}
        </svg>
        <div className="wheel-controls">
          <label>Saturation <input type="range" min={0} max={1} step={0.02} value={hsl.s} onChange={(e) => setHsl({ ...hsl, s: +e.target.value })} /></label>
          <label>Lightness <input type="range" min={0.08} max={0.92} step={0.02} value={hsl.l} onChange={(e) => setHsl({ ...hsl, l: +e.target.value })} /></label>
          <div className="muted small">{current} · {temperature(current)}</div>
        </div>
      </div>
      <div className="toolbar">
        {HARMONIES.map((h) => <button key={h.id} className={kind === h.id ? 'active' : ''} onClick={() => setKind(h.id)}>{h.label}</button>)}
      </div>
      <p className="muted small">{info.hint}</p>
      <div className="swatches-row">{palette.map((c) => <span key={c} className="swatch" style={{ background: c }} title={c} />)}</div>
      <div className="toolbar">
        <button className="primary" onClick={() => onPick(palette, rolesFor(palette), true)}>Use as palette</button>
        <button onClick={() => onPick(palette, {}, false)}>Add to palette</button>
      </div>
      <h4>Seasonal palettes</h4>
      <div className="seasons">
        {SEASONS.map((s) => (
          <button key={s.name} onClick={() => onPick(s.colours, rolesFor(s.colours), true)} title={s.note}>
            <span className="swatches-row">{s.colours.map((c) => <span key={c} className="swatch mini" style={{ background: c }} />)}</span>{s.name}
          </button>
        ))}
      </div>
    </div>
  )
}
