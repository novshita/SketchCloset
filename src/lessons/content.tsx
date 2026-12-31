import type { ReactNode } from 'react'

export type Lesson = { id: string; week: number; title: string; summary: string; examples: ReactNode; exercise: string }

const Shape = ({ label, d }: { label: string; d: string }) => (
  <figure className="example">
    <svg viewBox="0 0 100 140" width="70" height="98" fill="#f1e9e2" stroke="#444" strokeWidth="2"><path d={d} /></svg>
    <figcaption>{label}</figcaption>
  </figure>
)
const Palette = ({ label, colours }: { label: string; colours: string[] }) => (
  <figure className="example">
    <div className="swatches">{colours.map((c) => <span key={c} style={{ background: c }} />)}</div>
    <figcaption>{label}</figcaption>
  </figure>
)

export const lessons: Lesson[] = [
  {
    id: 'silhouettes', week: 1, title: 'Silhouettes',
    summary: 'The silhouette is the overall outer shape of an outfit. It is the first thing people notice, long before details like buttons or stitching. Three shapes cover most dresses: A-line (narrow at the top, wider at the hem), straight (same width top to bottom) and flared (fitted, then opening out).',
    examples: <>
      <Shape label="A-line" d="M35,20 L65,20 L85,130 L15,130 Z" />
      <Shape label="Straight" d="M35,20 L65,20 L68,130 L32,130 Z" />
      <Shape label="Flared" d="M35,20 L65,20 L62,70 C80,90 90,110 95,130 L5,130 C10,110 20,90 38,70 Z" />
    </>,
    exercise: 'Draw three dresses on the body outline: one A-line, one straight and one flared. Save each one.',
  },
  {
    id: 'details', week: 2, title: 'Necklines, sleeves and length',
    summary: 'Small changes make one outfit feel very different. Try a round, V or square neckline. Try no sleeves, short sleeves or long sleeves. Try the hem above the knee, at the knee or at the ankle.',
    examples: <>
      <Shape label="Round neck" d="M20,30 L40,30 C42,45 58,45 60,30 L80,30 L80,130 L20,130 Z" />
      <Shape label="V neck" d="M20,30 L40,30 L50,55 L60,30 L80,30 L80,130 L20,130 Z" />
      <Shape label="Square neck" d="M20,30 L38,30 L38,48 L62,48 L62,30 L80,30 L80,130 L20,130 Z" />
    </>,
    exercise: 'Pick one outfit and draw three versions of it, changing only the neckline, the sleeves or the length each time.',
  },
  {
    id: 'colour', week: 3, title: 'Colour',
    summary: 'A palette is a small set of colours that work together. Start with three: one main colour, one that is similar to it, and one small accent. Neutrals like white, beige and navy go with almost anything.',
    examples: <>
      <Palette label="Earthy" colours={['#8c5a3c', '#d9b48f', '#3f4a3c']} />
      <Palette label="Fresh" colours={['#f4f1ea', '#7fb3a6', '#f2c14e']} />
      <Palette label="Bold" colours={['#1b1f3b', '#e63946', '#f1faee']} />
    </>,
    exercise: 'Open one of your saved designs, press "New colourway" twice, and fill each colourway with a different palette.',
  },
  {
    id: 'fabric', week: 4, title: 'Fabric and collections',
    summary: 'Fabric changes how clothes hang. Cotton and linen are crisp and casual. Silk and georgette are light and flowing, good for drape. Denim is sturdy and holds its shape. A collection is a small group of outfits that share a theme, such as a colour palette, a season or a mood.',
    examples: <ul className="muted">
      <li><b>Cotton</b>: everyday, holds a shape</li>
      <li><b>Linen</b>: crisp, creases easily</li>
      <li><b>Silk</b>: smooth, flowing, shiny</li>
      <li><b>Georgette</b>: light, sheer, floaty</li>
      <li><b>Denim</b>: heavy, structured</li>
    </ul>,
    exercise: 'Choose a theme and design five outfits around it. Give each a fabric, then add all five to one collection board with a palette and a season.',
  },
]
