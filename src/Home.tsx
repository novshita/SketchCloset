import { useDesigns } from './gallery/useDesigns.ts'
import { lessons } from './lessons/content.tsx'
import { useProgress } from './lessons/useProgress.ts'
import { go } from './router.ts'

export function Home() {
  const { completedLessonIds } = useProgress()
  const { designs, urls } = useDesigns()
  const current = lessons.find((l) => !completedLessonIds.includes(l.id))
  return (
    <>
      <h1>Welcome to SketchCloset</h1>
      <p className="muted">Learn fashion design one small exercise at a time. No drawing skill needed.</p>
      <section className="lesson">
        <h2>{current ? `Up next: Week ${current.week}, ${current.title}` : 'All lessons done!'}</h2>
        <p>{completedLessonIds.length} of {lessons.length} lessons completed.</p>
        {current && <>
          <p>{current.exercise}</p>
          <button className="primary" onClick={() => go('/studio', { lesson: current.id })}>Start exercise</button>
          {' '}<a href="#/lessons">Read the lesson</a>
        </>}
      </section>
      <h2>Recent designs</h2>
      {designs.length === 0 && <p className="muted">Nothing saved yet.</p>}
      <div className="grid">
        {designs.slice(0, 4).map((d) => (
          <div key={d.id} className="card" onClick={() => go('/studio', { design: d.id })}>
            <img src={urls[d.id]} alt={d.name} />
            <div className="card-title">{d.name}</div>
          </div>
        ))}
      </div>
    </>
  )
}
