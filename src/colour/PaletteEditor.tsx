import { useState } from 'react'
import { ColourWheel } from './ColourWheel.tsx'
import { ROLES, ROLE_LETTER, ROLE_SHARE, type Role } from './harmony.ts'

type Props = {
  label: string
  palette: string[]
  roles: Record<string, Role>
  current?: string                       // colour in the picker, highlighted and addable
  onChange: (palette: string[], roles: Record<string, Role>) => void
  onSelect?: (colour: string) => void    // tapping a swatch
}

// Swatches with 60/30/10 roles, plus the colour wheel popover
export function PaletteEditor({ label, palette, roles, current, onChange, onSelect }: Props) {
  const [wheel, setWheel] = useState(false)
  const cycleRole = (c: string) => {
    const i = ROLES.indexOf(roles[c])
    const next = { ...roles }
    if (i === ROLES.length - 1) delete next[c]; else next[c] = ROLES[i + 1]
    onChange(palette, next)
  }
  const remove = (c: string) => { const next = { ...roles }; delete next[c]; onChange(palette.filter((p) => p !== c), next) }
  const pick = (cols: string[], newRoles: Record<string, Role>, replace: boolean) => {
    const next = replace ? cols : [...palette, ...cols.filter((c) => !palette.includes(c))]
    onChange(next, replace ? newRoles : roles)
    setWheel(false)
  }
  const used = Object.values(roles)
  return (
    <div className="palette">
      <div className="swatches-row">
        <b>{label}</b>
        {palette.map((c) => (
          <span key={c} className={`swatch ${c === current ? 'current' : ''}`} style={{ background: c }} title={`${c}${roles[c] ? `, ${roles[c]} ${ROLE_SHARE[roles[c]]}` : ''}`} onClick={() => onSelect?.(c)}>
            <button className="remove no-print" onClick={(e) => { e.stopPropagation(); remove(c) }}>×</button>
            <button className="role" title="Change role" onClick={(e) => { e.stopPropagation(); cycleRole(c) }}>{roles[c] ? ROLE_LETTER[roles[c]] : '·'}</button>
          </span>
        ))}
        {current && onSelect && <button className="no-print" title="Add current colour" onClick={() => { if (!palette.includes(current)) onChange([...palette, current], roles) }}>+</button>}
        <button className="no-print" onClick={() => setWheel(!wheel)}>Wheel</button>
      </div>
      <div className="muted small">
        {ROLES.map((r) => <span key={r} className={used.includes(r) ? '' : 'missing'}>{ROLE_LETTER[r]} {r} {ROLE_SHARE[r]}</span>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ' · ', x] : [x]), [])}
      </div>
      {wheel && <ColourWheel base={current ?? palette[0] ?? '#c2410c'} onPick={pick} onClose={() => setWheel(false)} />}
    </div>
  )
}
