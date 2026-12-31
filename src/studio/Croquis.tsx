export const CANVAS_W = 600
export const CANVAS_H = 900

// Front-view fashion figure. Right side mirrors the left around x=300.
const left = [
  'M282,138 C280,150 280,160 278,172',                          // neck
  'M278,172 C252,180 222,190 212,204',                          // shoulder
  'M212,204 C216,268 242,318 248,362 C234,402 212,440 214,482', // torso side
  'M214,482 C206,560 214,660 226,760 C230,802 226,842 230,872', // leg outer
  'M300,522 C286,600 280,700 272,780 C268,820 266,850 270,872', // leg inner
  'M230,872 L270,872',                                          // foot
  'M212,204 C164,268 142,360 138,440 L142,500',                 // arm outer
  'M240,252 C204,310 184,380 178,440 L182,500',                 // arm inner
  'M142,500 C150,512 174,512 182,500',                          // hand
]
const mirror = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${600 - Number(x)},${y}`)

export const CROQUIS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" fill="none" stroke="#b9b1a8" stroke-width="2" stroke-linecap="round">
  <ellipse cx="300" cy="90" rx="38" ry="48"/>
  <path d="M214,482 C240,500 272,516 300,522 C328,516 360,500 386,482"/>
  ${left.map((d) => `<path d="${d}"/><path d="${mirror(d)}"/>`).join('\n  ')}
</svg>`

export function Croquis({ visible }: { visible: boolean }) {
  return <div style={{ display: visible ? undefined : 'none' }} dangerouslySetInnerHTML={{ __html: CROQUIS_SVG }} />
}
