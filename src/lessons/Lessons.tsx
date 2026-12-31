import { go } from '../router.ts'
import { lessons } from './content.tsx'
import { useProgress } from './useProgress.ts'

export function Lessons() {
  const { completedLessonIds } = useProgress()
  const current = lessons.find((l) => !completedLessonIds.includes(l.id))
  return (
    <>
      <h1>Lessons</h1>
      <section className="lesson progress">
        <h2>{current ? `Up next: Week ${current.week}, ${current.title}` : 'All lessons done!'}</h2>
        <p>{completedLessonIds.length} of {lessons.length} lessons completed. One lesson a week, 20 to 30 minutes each. Finish an exercise by saving a design from the Studio.</p>
        {current && <button className="primary" onClick={() => go('/', { lesson: current.id })}>Start exercise</button>}
      </section>
      {lessons.map((l) => (
        <section key={l.id} className="lesson">
          <h2>Week {l.week}: {l.title} {completedLessonIds.includes(l.id) && <span className="badge">Done</span>}</h2>
          <p>{l.summary}</p>
          <div className="examples">{l.examples}</div>
          <p><b>Exercise:</b> {l.exercise}</p>
          <button className="primary" onClick={() => go('/', { lesson: l.id })}>Start exercise</button>
        </section>
      ))}
    </>
  )
}
