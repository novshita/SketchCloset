import type { Template } from './templates.ts'

const boxes = new Map<string, string>()
// Bounding box of a path, measured once with a scratch SVG, as a viewBox string with padding
function viewBoxOf(d: string) {
  let v = boxes.get(d)
  if (v) return v
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  svg.appendChild(path)
  svg.style.position = 'absolute'; svg.style.width = '0'; svg.style.height = '0'
  document.body.appendChild(svg)
  const b = path.getBBox()
  svg.remove()
  const pad = 6, size = Math.max(b.width, b.height) + pad * 2
  v = `${b.x + b.width / 2 - size / 2} ${b.y + b.height / 2 - size / 2} ${size} ${size}`
  boxes.set(d, v)
  return v
}

export function TemplateButton({ t, onClick }: { t: Template; onClick: () => void }) {
  return (
    <button className="tpl" title={t.name} onClick={onClick}>
      <svg viewBox={viewBoxOf(t.d)} width="44" height="44" fill="none" stroke="#333" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <path d={t.d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" />
      </svg>
      <span>{t.name}</span>
    </button>
  )
}
