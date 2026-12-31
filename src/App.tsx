import { useRoute } from './router.ts'
import { Studio } from './studio/Studio.tsx'

const links = [
  ['/', 'Home'],
  ['/lessons', 'Lessons'],
  ['/studio', 'Studio'],
  ['/gallery', 'Gallery'],
] as const

export default function App() {
  const route = useRoute()
  return (
    <>
      <nav className="nav">
        <a className="brand" href="#/">SketchCloset</a>
        {links.map(([path, label]) => (
          <a key={path} href={`#${path}`} className={route.path === path ? 'current' : ''}>{label}</a>
        ))}
      </nav>
      <main>
        {route.path === '/studio' ? <Studio params={route.params} /> : <p className="muted">Coming soon.</p>}
      </main>
    </>
  )
}
