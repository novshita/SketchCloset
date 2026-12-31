import type { PoseId } from '../storage/db.ts'

export const CANVAS_W = 600
export const CANVAS_H = 900

// Front-view figure, left half. The right half mirrors around x = 300.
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
const crotch = 'M214,482 C240,500 272,516 300,522 C328,516 360,500 386,482'

const mapX = (d: string, f: (x: number) => number) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${Math.round(f(Number(x)) * 10) / 10},${y}`)
const mirror = (d: string) => mapX(d, (x) => 600 - x)
// Turned figure: the near side is squashed, the far side slightly wider, whole body shifted right
const turn = (x: number) => 300 + (x - 300) * (x < 300 ? 0.7 : 1.02) + 14

const paths = (ps: string[]) => ps.map((d) => `<path d="${d}"/>`).join('')
const frontPaths = [...left, ...left.map(mirror), crotch]

const bodies: Record<PoseId, string> = {
  front: `<ellipse cx="300" cy="90" rx="38" ry="48"/>${paths(frontPaths)}`,
  threeQuarter: `<ellipse cx="320" cy="90" rx="36" ry="48"/><path d="M332,52 C352,60 356,100 338,130"/>${paths(frontPaths.map((d) => mapX(d, turn)))}`,
  back: `<ellipse cx="300" cy="90" rx="38" ry="48"/><path d="M300,176 L300,470"/><path d="M262,220 C270,250 282,262 300,268 C318,262 330,250 338,220"/>${paths(frontPaths)}`,
}

export const POSE_LABELS: Record<PoseId, string> = { front: 'Front', threeQuarter: 'Three-quarter', back: 'Back' }

export const poseSvg = (pose: PoseId) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" fill="none" stroke="#b9b1a8" stroke-width="2" stroke-linecap="round">${bodies[pose]}</svg>`
