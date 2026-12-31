import { useEffect, useState } from 'react'
import { getProgress, type Progress } from '../storage/db.ts'

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({ completedLessonIds: [] })
  useEffect(() => { getProgress().then(setProgress) }, [])
  return progress
}
