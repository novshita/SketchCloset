import { useEffect } from 'react'
import { go, useRoute } from './router.ts'
import { Studio } from './studio/Studio.tsx'
import { Collections } from './collections/Collections.tsx'
import { Board } from './collections/Board.tsx'
import { Lessons } from './lessons/Lessons.tsx'

const links = [
  ['/', 'Studio'],
  ['/collections', 'Collections'],
  ['/lessons', 'Lessons'],
] as const

export default function App() {
  const route = useRoute()
  // Old v1 links keep working
  useEffect(() => {
    if (route.path === '/studio') go('/', route.params)
    if (route.path === '/gallery') go('/collections')
  }, [route])
  return (
    <>
      <nav className="nav">
        <a className="brand" href="#/">SketchCloset</a>
        {links.map(([path, label]) => (
          <a key={path} href={`#${path}`} className={route.path === path ? 'current' : ''}>{label}</a>
        ))}
      </nav>
      <main>
        {route.path === '/collections' ? (route.params.id ? <Board id={route.params.id} view={route.params.view} /> : <Collections />)
          : route.path === '/lessons' ? <Lessons />
          : <Studio params={route.params} />}
      </main>
    </>
  )
}
