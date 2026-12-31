import { useEffect, useState } from 'react'
import { getProgress, type Progress } from '../storage/db.ts'

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({ completedLessonIds: [] })
  const [tick, setTick] = useState(0)
  useEffect(() => { getProgress().then(setProgress) }, [tick])
  return { ...progress, refresh: () => setTick((t) => t + 1) }
}
