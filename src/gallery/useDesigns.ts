import { useEffect, useState } from 'react'
import { listDesigns, type Design } from '../storage/db.ts'

// Designs from the DB plus an object URL per image for <img>. Call refresh() after writes.
export function useDesigns() {
  const [designs, setDesigns] = useState<Design[]>([])
  const [tick, setTick] = useState(0)
  useEffect(() => { listDesigns().then(setDesigns) }, [tick])
  const [urls, setUrls] = useState<Record<string, string>>({})
  useEffect(() => {
    const next = Object.fromEntries(designs.map((d) => [d.id, URL.createObjectURL(d.image)]))
    setUrls(next)
    return () => Object.values(next).forEach(URL.revokeObjectURL)
  }, [designs])
  return { designs, urls, refresh: () => setTick((t) => t + 1) }
}
