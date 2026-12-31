import { openDB, type DBSchema } from 'idb'

export const FABRICS = ['cotton', 'linen', 'silk', 'georgette', 'denim'] as const
export type Fabric = (typeof FABRICS)[number]

export type Design = {
  id: string
  name: string
  image: Blob
  fabric?: Fabric
  notes?: string
  lessonId?: string
  createdAt: number
}
export type Collection = { id: string; name: string; designIds: string[] }
export type Progress = { completedLessonIds: string[] }

interface Schema extends DBSchema {
  designs: { key: string; value: Design }
  collections: { key: string; value: Collection }
  progress: { key: string; value: Progress }
}

const db = openDB<Schema>('sketchcloset', 1, {
  upgrade(d) {
    d.createObjectStore('designs', { keyPath: 'id' })
    d.createObjectStore('collections', { keyPath: 'id' })
    d.createObjectStore('progress')
  },
})

export const newId = () => crypto.randomUUID()

export const listDesigns = async () =>
  (await (await db).getAll('designs')).sort((a, b) => b.createdAt - a.createdAt)
export const getDesign = async (id: string) => (await db).get('designs', id)
export const putDesign = async (d: Design) => (await db).put('designs', d)
export const deleteDesign = async (id: string) => (await db).delete('designs', id)

export const listCollections = async () => (await db).getAll('collections')
export const putCollection = async (c: Collection) => (await db).put('collections', c)
export const deleteCollection = async (id: string) => (await db).delete('collections', id)

export const getProgress = async (): Promise<Progress> =>
  (await (await db).get('progress', 'me')) ?? { completedLessonIds: [] }
export const putProgress = async (p: Progress) => (await db).put('progress', p, 'me')

export const completeLesson = async (lessonId: string) => {
  const p = await getProgress()
  if (!p.completedLessonIds.includes(lessonId)) await putProgress({ completedLessonIds: [...p.completedLessonIds, lessonId] })
}
