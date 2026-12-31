import { useState } from 'react'
import { go } from '../router.ts'
import { toggleChecklist } from '../storage/db.ts'
import { lessons, type Lesson } from './content.tsx'
import { useProgress } from './useProgress.ts'

function Quiz({ quiz }: { quiz: NonNullable<Lesson['quiz']> }) {
  const [picked, setPicked] = useState<Record<number, number>>({})
  const score = quiz.filter((q, i) => picked[i] === q.answer).length
  return (
    <div className="quiz">
      {quiz.map((q, i) => (
        <div key={i} className="quiz-q">
          <p><b>{i + 1}. {q.q}</b></p>
          <div className="toolbar">
            {q.options.map((o, j) => (
              <button key={j} className={picked[i] === undefined ? '' : j === q.answer ? 'right' : picked[i] === j ? 'wrong' : ''} onClick={() => setPicked({ ...picked, [i]: j })}>{o}</button>
            ))}
          </div>
        </div>
      ))}
      {Object.keys(picked).length === quiz.length && <p><b>Score: {score} of {quiz.length}.</b> {score === quiz.length ? 'Perfect.' : 'Re-read the sections for the ones you missed.'}</p>}
    </div>
  )
}

export function Lessons() {
  const { completedLessonIds, checklists, refresh } = useProgress()
  const current = lessons.find((l) => !completedLessonIds.includes(l.id))
  const start = (l: Lesson) => go('/', { lesson: l.id, ...l.activity?.params })
  return (
    <>
      <h1>Lessons</h1>
      <section className="lesson progress">
        <h2>{current ? `Up next: Week ${current.week}, ${current.title}` : 'All lessons done!'}</h2>
        <p>{completedLessonIds.length} of {lessons.length} lessons completed. One lesson a week, 20 to 30 minutes each. Finish an exercise by saving a design from the Studio.</p>
        {current && <button className="primary" onClick={() => start(current)}>Start exercise</button>}
      </section>
      {lessons.map((l) => {
        const ticked = checklists?.[l.id] ?? []
        return (
          <section key={l.id} className="lesson">
            <h2>Week {l.week}: {l.title} {completedLessonIds.includes(l.id) && <span className="badge">Done</span>}</h2>
            {l.objectives && <div className="objectives"><b>You will learn to</b><ul>{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>}
            <p>{l.summary}</p>
            <div className="examples">{l.examples}</div>
            {l.sections?.map((s) => <div key={s.title} className="lesson-section"><h3>{s.title}</h3>{s.body}</div>)}
            <div className="activity">
              <h3>{l.activity ? 'Practical activity' : 'Exercise'}</h3>
              <p>{l.activity?.text ?? l.exercise}</p>
              <button className="primary" onClick={() => start(l)}>{l.activity ? 'Open the Studio with this palette' : 'Start exercise'}</button>
            </div>
            {l.quiz && <div className="lesson-section"><h3>Quick quiz</h3><Quiz quiz={l.quiz} /></div>}
            {l.checklist && (
              <div className="lesson-section"><h3>Checklist</h3>
                {l.checklist.map((item) => (
                  <label key={item} className="check"><input type="checkbox" checked={ticked.includes(item)} onChange={async () => { await toggleChecklist(l.id, item); refresh() }} /> {item}</label>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </>
  )
}
