import { go } from '../router.ts'
import { lessons } from './content.tsx'
import { useProgress } from './useProgress.ts'

export function Lessons() {
  const { completedLessonIds } = useProgress()
  return (
    <>
      <h1>Lessons</h1>
      <p className="muted">One lesson a week. Each takes 20 to 30 minutes. Finish the exercise by saving a design from the Studio.</p>
      {lessons.map((l) => (
        <section key={l.id} className="lesson">
          <h2>Week {l.week}: {l.title} {completedLessonIds.includes(l.id) && <span className="badge">Done</span>}</h2>
          <p>{l.summary}</p>
          <div className="examples">{l.examples}</div>
          <p><b>Exercise:</b> {l.exercise}</p>
          <button className="primary" onClick={() => go('/studio', { lesson: l.id })}>Start exercise</button>
        </section>
      ))}
    </>
  )
}
