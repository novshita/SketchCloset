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
// Three-quarter view, figure turned toward the viewer's right. Hand-drawn; shifted left so the
// torso sits over the same centre line as the front pose and templates land on the body.
const threeQuarter = [
  // head turned to the near side: brow, nose, lips, chin on the right; ear and jaw on the far side
  'M298,43 C328,42 348,60 352,82 C360,88 364,96 356,102 C356,108 356,114 350,118 C352,128 340,138 324,140 C308,143 290,138 280,130 C266,118 258,100 260,82 C262,58 276,44 298,43 Z',
  'M266,100 C278,124 300,136 324,140',                            // jaw
  'M266,86 C258,82 254,94 262,102',                               // ear
  'M292,140 C291,152 290,162 288,172',                            // far neck
  'M326,138 C328,150 330,162 334,172',                            // near neck
  'M288,172 C272,180 254,190 244,204',                            // far shoulder (foreshortened)
  'M334,172 C356,180 384,190 400,206',                            // near shoulder
  'M244,204 C244,262 256,322 262,362 C252,402 246,442 248,482',   // far torso side
  'M400,206 C408,262 402,322 376,362 C390,410 398,450 396,484',   // near torso side
  'M312,176 C324,262 338,330 332,362 C326,420 320,470 314,520',   // centre front
  'M344,246 C362,258 368,280 356,300',                            // near bust
  'M248,482 C270,504 294,520 304,526 C332,520 370,502 396,484',   // hip line
  'M248,482 C242,560 248,660 258,752 C262,792 260,830 262,864',   // far leg outer
  'M300,528 C294,600 292,700 292,772 C291,812 290,840 292,864',   // far leg inner
  'M262,864 L292,864',                                            // far foot
  'M396,484 C402,560 396,660 386,760 C382,800 384,840 382,872',   // near leg outer
  'M304,528 C302,600 304,700 310,780 C312,820 314,850 316,872',   // near leg inner
  'M316,872 L382,872',                                            // near foot
  'M400,206 C448,250 462,340 454,420 L448,500',                   // near arm outer
  'M402,260 C424,320 430,380 426,440 L422,500',                   // near arm inner
  'M422,500 C426,512 444,512 448,500',                            // near hand
  'M244,204 C224,260 216,340 218,420 L222,500',                   // far arm outer
  'M248,290 C240,340 238,400 238,460 L238,500',                   // far arm inner
  'M222,500 C226,510 234,510 238,500',                            // far hand
].map((d) => mapX(d, (x) => x - 16))

const paths = (ps: string[]) => ps.map((d) => `<path d="${d}"/>`).join('')
const frontPaths = [...left, ...left.map(mirror), crotch]

const hairFront = ['M262,78 C262,50 280,38 300,38 C322,38 340,52 338,80 C332,62 318,56 300,56 C282,56 268,62 262,78 Z', 'M264,82 C256,110 258,140 268,166', mirror('M264,82 C256,110 258,140 268,166')]
const hairBack = ['M262,78 C262,50 280,38 300,38 C322,38 340,52 338,80 C340,112 330,142 300,148 C270,142 260,112 262,78 Z']
const hairTq = ['M262,76 C262,48 282,38 302,38 C330,38 352,56 352,84 C344,70 326,60 302,60 C282,60 268,66 262,76 Z', 'M262,80 C254,108 256,140 266,166']
const shoeL = 'M230,872 C226,882 234,890 248,890 L266,890 C274,890 274,878 270,872'
const shoesFront = [shoeL, mirror(shoeL)]
const shoesTq = ['M316,872 C312,882 320,890 336,890 L376,890 C386,890 386,878 382,872', 'M262,864 C258,874 266,882 280,882 L288,882 C296,882 294,870 290,864']

const bodies: Record<PoseId, string> = {
  front: `<ellipse cx="300" cy="90" rx="38" ry="48"/>${paths([...frontPaths, ...hairFront, ...shoesFront])}`,
  threeQuarter: paths([...threeQuarter, ...hairTq.map((d) => mapX(d, (x) => x - 16)), ...shoesTq.map((d) => mapX(d, (x) => x - 16))]),
  back: `<ellipse cx="300" cy="90" rx="38" ry="48"/><path d="M300,176 L300,470"/><path d="M262,220 C270,250 282,262 300,268 C318,262 330,250 338,220"/>${paths([...frontPaths, ...hairBack, ...shoesFront])}`,
  flats: '',
}

export const POSE_LABELS: Record<PoseId, string> = { front: 'Front', threeQuarter: 'Three-quarter', back: 'Back', flats: 'Flats (no body)' }

export const poseSvg = (pose: PoseId) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" fill="none" stroke="#b9b1a8" stroke-width="2" stroke-linecap="round">${bodies[pose]}</svg>`
