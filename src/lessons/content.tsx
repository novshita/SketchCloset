import type { ReactNode } from 'react'
import { HARMONIES, SEASONS, harmony } from '../colour/harmony.ts'

export type Lesson = {
  id: string; week: number; title: string; summary: string; examples: ReactNode; exercise: string
  objectives?: string[]
  sections?: { title: string; body: ReactNode }[]
  activity?: { text: string; params: Record<string, string> }
  quiz?: { q: string; options: string[]; answer: number }[]
  checklist?: string[]
}

const Shape = ({ label, d }: { label: string; d: string }) => (
  <figure className="example">
    <svg viewBox="0 0 100 140" width="70" height="98" fill="#f1e9e2" stroke="#444" strokeWidth="2"><path d={d} /></svg>
    <figcaption>{label}</figcaption>
  </figure>
)
const Palette = ({ label, colours }: { label: string; colours: string[] }) => (
  <figure className="example">
    <div className="swatches">{colours.map((c, i) => <span key={i} style={{ background: c }} />)}</div>
    <figcaption>{label}</figcaption>
  </figure>
)
const BASE = '#c2410c'
const MEANINGS: [string, string, string][] = [
  ['#d7263d', 'Red', 'passion, power, energy'], ['#f28c28', 'Orange', 'creativity, warmth'], ['#f2c14e', 'Yellow', 'optimism, youth'],
  ['#3f8f5a', 'Green', 'nature, growth'], ['#2b5fb3', 'Blue', 'trust, calm'], ['#6a3fa0', 'Purple', 'luxury, creativity'],
  ['#f2a7c3', 'Pink', 'romance, softness'], ['#111111', 'Black', 'sophistication, authority'], ['#f8f6f1', 'White', 'simplicity, purity'], ['#7a4a2a', 'Brown', 'earthiness, warmth'],
]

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
    id: 'colour', week: 3, title: 'Colour theory for fashion',
    summary: 'Colour theory is the study of how colours interact, combine, contrast and communicate. For a designer, colour sets the mood, the brand identity, the visual balance, the seasonal appeal and who the customer is. Designer rule: do not choose colours only because you like them. Choose them because they support the design concept.',
    objectives: ['Understand the colour wheel: primary, secondary and tertiary colours', 'Tell warm from cool colours and what each communicates', 'Describe a colour by hue, value and saturation', 'Build a palette with a harmony and the 60/30/10 rule', 'Use colour to communicate a mood or a season'],
    examples: <>
      <Palette label="Primary" colours={['#d7263d', '#f2c14e', '#2b5fb3']} />
      <Palette label="Secondary" colours={['#f28c28', '#3f8f5a', '#6a3fa0']} />
      <Palette label="Neutrals" colours={['#111111', '#f8f6f1', '#c9b79c', '#1f2a5a']} />
    </>,
    sections: [
      { title: 'Warm versus cool', body: <>
        <p>Warm colours (red, orange, yellow) communicate energy, passion, warmth and confidence. Cool colours (blue, green, violet) communicate calm, freshness, elegance and sophistication. Neutrals (black, white, grey, beige, navy) are your base: build outfits from neutrals outward.</p>
        <div className="examples"><Palette label="Warm" colours={['#d7263d', '#f28c28', '#f2c14e']} /><Palette label="Cool" colours={['#2b5fb3', '#3f8f5a', '#6a3fa0']} /></div>
      </> },
      { title: 'Hue, value and saturation', body: <>
        <p>Every colour has three properties. <b>Hue</b> is the basic colour itself. <b>Value</b> is how light or dark it is. <b>Saturation</b> is how intense or muted it is. Darker colours visually reduce volume. Lighter colours emphasise areas. Bright colours draw the eye. Low-saturation colours feel quiet or vintage.</p>
        <div className="examples">
          <Palette label="Hue" colours={[0, 60, 120, 180, 240, 300].map((h) => `hsl(${h} 70% 50%)`)} />
          <Palette label="Value, light to dark" colours={[...harmony(BASE, 'monochromatic')].reverse()} />
          <Palette label="Saturation, muted to vivid" colours={[0.1, 0.3, 0.5, 0.7, 0.9].map((s) => `hsl(20 ${s * 100}% 50%)`)} />
        </div>
      </> },
      { title: 'Colour harmonies', body: <>
        <p>A harmony is a rule for picking colours that sit well together on the wheel. The Studio's colour wheel builds any of these from one base colour.</p>
        <div className="examples">{HARMONIES.map((h) => <Palette key={h.id} label={h.label} colours={harmony(BASE, h.id)} />)}</div>
        <ul className="muted">{HARMONIES.map((h) => <li key={h.id}><b>{h.label}:</b> {h.hint}</li>)}</ul>
      </> },
      { title: 'The 60/30/10 rule', body: <>
        <p>Give the <b>dominant</b> colour about 60% of the outfit (the biggest pieces: a coat, trousers, a dress). The <b>secondary</b> colour gets about 30% (a shirt, a jacket). The <b>accent</b> gets about 10% (a belt, a bag, a trim). Palette swatches in the Studio carry these roles as D, S and A. Mistakes to avoid: four or more colours in one outfit, colour blocking without a neutral anchor, neon as a base colour.</p>
        <div className="examples"><Palette label="Timeless" colours={['#111111', '#f8f6f1', '#c19a6b']} /><Palette label="Sharp" colours={['#1f2a5a', '#9a9a9a', '#722f37']} /><Palette label="Earthy" colours={['#6b7b3a', '#7a4a2a', '#f3e9d2']} /><Palette label="Modern" colours={['#3a3a3a', '#111111', '#1e6fff']} /></div>
      </> },
      { title: 'What colours say', body: <>
        <p>Colour meanings are not universal and culture changes them, but these associations are common in fashion.</p>
        <table className="meanings"><tbody>{MEANINGS.map(([c, n, m]) => <tr key={n}><td><span className="swatch mini" style={{ background: c }} /></td><td>{n}</td><td className="muted">{m}</td></tr>)}</tbody></table>
      </> },
      { title: 'Seasonal colour stories', body: <>
        <p>Collections are often built around a season. These presets are also in the Studio's colour wheel.</p>
        <div className="examples">{SEASONS.map((s) => <Palette key={s.name} label={`${s.name}: ${s.note}`} colours={s.colours} />)}</div>
      </> },
    ],
    activity: {
      text: 'Design one outfit with a complementary palette. Fill the biggest piece with the dominant colour, a smaller piece with the secondary, and one detail with the accent. Then press "New colourway" and rebuild it with an analogous palette from the wheel. Save both.',
      params: { palette: 'complementary:' + BASE.slice(1) },
    },
    quiz: [
      { q: 'Which are the three primary colours?', options: ['Red, yellow, blue', 'Orange, green, violet', 'Black, white, grey'], answer: 0 },
      { q: 'What does value describe?', options: ['How intense a colour is', 'How light or dark a colour is', 'Which hue family it belongs to'], answer: 1 },
      { q: 'Complementary colours are…', options: ['Next to each other on the wheel', 'Opposite each other on the wheel', 'The same hue in different values'], answer: 1 },
      { q: 'In the 60/30/10 rule, the accent colour should cover about…', options: ['60% of the outfit', '30% of the outfit', '10% of the outfit'], answer: 2 },
      { q: 'A cool colour is…', options: ['Orange', 'Blue', 'Yellow'], answer: 1 },
    ],
    checklist: ['Picked a base colour on the wheel', 'Built a palette with a harmony', 'Gave the swatches dominant, secondary and accent roles', 'Designed one outfit following 60/30/10', 'Made a colourway with a different harmony', 'Wrote one line of notes explaining the palette'],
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
