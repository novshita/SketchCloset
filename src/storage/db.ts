import { openDB, type DBSchema } from 'idb'
import type { Role } from '../colour/harmony.ts'

export const FABRICS = ['cotton', 'linen', 'silk', 'georgette', 'denim'] as const
export type Fabric = (typeof FABRICS)[number]
export const POSES = ['front', 'pose', 'walk', 'threeQuarter', 'back', 'flats'] as const
export type PoseId = (typeof POSES)[number]

export type Layer = { id: string; name: string; visible: boolean; opacity: number; image: Blob }
export type Design = {
  id: string
  name: string
  poseId: PoseId
  layers: Layer[] // bottom to top
  thumbnail: Blob
  palette: string[]
  paletteRoles?: Record<string, Role>
  fabric?: Fabric
  notes?: string
  colourwayOf?: string // id of the parent design
  lessonId?: string
  createdAt: number
  updatedAt: number
}
export type Collection = {
  id: string
  name: string
  theme?: string
  season?: string
  palette: string[]
  paletteRoles?: Record<string, Role>
  moodImages: { id: string; image: Blob }[]
  fabrics: { fabric: Fabric; colour: string }[]
  prints?: { id: string; name: string; image: Blob }[] // repeating tiles for fills
  designIds: string[] // parent designs only; colourways follow their parent
}
export type Progress = { completedLessonIds: string[]; checklists?: Record<string, string[]> }

// v1 shapes, kept only for migration
type DesignV1 = { id: string; name: string; image: Blob; fabric?: Fabric; notes?: string; lessonId?: string; createdAt: number }
type CollectionV1 = { id: string; name: string; designIds: string[] }

export const newId = () => crypto.randomUUID()

export function migrateDesignV1(d: DesignV1): Design {
  return {
    id: d.id, name: d.name, poseId: 'front',
    layers: [{ id: newId(), name: 'Lines', visible: true, opacity: 1, image: d.image }],
    thumbnail: d.image, palette: [],
    fabric: d.fabric, notes: d.notes, lessonId: d.lessonId,
    createdAt: d.createdAt, updatedAt: d.createdAt,
  }
}
export function migrateCollectionV1(c: CollectionV1): Collection {
  return { ...c, palette: [], moodImages: [], fabrics: [] }
}

interface Schema extends DBSchema {
  designs: { key: string; value: Design }
  collections: { key: string; value: Collection }
  progress: { key: string; value: Progress }
}

let dbp: ReturnType<typeof openDB<Schema>> | undefined
// Opened on first use so importing this module never touches IndexedDB (tests)
const db = () => (dbp ??= openDB<Schema>('sketchcloset', 2, {
  async upgrade(d, oldVersion, _new, tx) {
    if (oldVersion < 1) {
      d.createObjectStore('designs', { keyPath: 'id' })
      d.createObjectStore('collections', { keyPath: 'id' })
      d.createObjectStore('progress')
    }
    if (oldVersion === 1) {
      const designs = tx.objectStore('designs')
      for (const v1 of (await designs.getAll()) as unknown as DesignV1[]) await designs.put(migrateDesignV1(v1))
      const cols = tx.objectStore('collections')
      for (const v1 of (await cols.getAll()) as unknown as CollectionV1[]) await cols.put(migrateCollectionV1(v1))
    }
  },
}))

export const listDesigns = async () =>
  (await (await db()).getAll('designs')).sort((a, b) => b.updatedAt - a.updatedAt)
export const getDesign = async (id: string) => (await db()).get('designs', id)
export const putDesign = async (d: Design) => (await db()).put('designs', d)

// Deleting a parent promotes its oldest colourway; collections keep pointing at the family.
export const deleteDesign = async (id: string) => {
  const all = await listDesigns()
  const target = all.find((d) => d.id === id)
  await (await db()).delete('designs', id)
  if (!target || target.colourwayOf) return
  const siblings = all.filter((d) => d.colourwayOf === id).sort((a, b) => a.createdAt - b.createdAt)
  const [heir, ...rest] = siblings
  if (heir) {
    await putDesign({ ...heir, colourwayOf: undefined })
    for (const s of rest) await putDesign({ ...s, colourwayOf: heir.id })
  }
  for (const c of await listCollections()) {
    if (!c.designIds.includes(id)) continue
    await putCollection({ ...c, designIds: c.designIds.map((x) => (x === id ? heir?.id : x)).filter((x): x is string => !!x) })
  }
}

// The parent plus all its colourways, parent first then oldest to newest
export const familyOf = (all: Design[], parentId: string) =>
  [all.find((d) => d.id === parentId), ...all.filter((d) => d.colourwayOf === parentId).sort((a, b) => a.createdAt - b.createdAt)]
    .filter((d): d is Design => !!d)

export const listCollections = async () => (await db()).getAll('collections')
export const getCollection = async (id: string) => (await db()).get('collections', id)
export const putCollection = async (c: Collection) => (await db()).put('collections', c)
export const deleteCollection = async (id: string) => (await db()).delete('collections', id)

export const getProgress = async (): Promise<Progress> =>
  (await (await db()).get('progress', 'me')) ?? { completedLessonIds: [] }
export const putProgress = async (p: Progress) => (await db()).put('progress', p, 'me')
export const toggleChecklist = async (lessonId: string, item: string) => {
  const p = await getProgress()
  const done = p.checklists?.[lessonId] ?? []
  const next = done.includes(item) ? done.filter((x) => x !== item) : [...done, item]
  await putProgress({ ...p, checklists: { ...p.checklists, [lessonId]: next } })
}
export const completeLesson = async (lessonId: string) => {
  const p = await getProgress()
  if (!p.completedLessonIds.includes(lessonId)) await putProgress({ ...p, completedLessonIds: [...p.completedLessonIds, lessonId] })
}
