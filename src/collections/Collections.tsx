import { useEffect, useState } from 'react'
import { deleteDesign, listCollections, newId, putCollection, putDesign, type Collection, type Design } from '../storage/db.ts'
import { go } from '../router.ts'
import { useDesigns } from './useDesigns.ts'
import { DesignCard } from './DesignCard.tsx'

export function Collections() {
  const { designs, urls, refresh } = useDesigns()
  const [collections, setCollections] = useState<Collection[]>([])
  const loadCollections = () => listCollections().then(setCollections)
  useEffect(() => { loadCollections() }, [])

  const parents = designs.filter((d) => !d.colourwayOf)
  const inAny = new Set(collections.flatMap((c) => c.designIds))
  const loose = parents.filter((d) => !inAny.has(d.id))
  const colourwayCount = (d: Design) => designs.filter((x) => x.colourwayOf === d.id).length

  const rename = async (d: Design) => {
    const name = prompt('New name', d.name)?.trim()
    if (name) { await putDesign({ ...d, name }); refresh() }
  }
  const duplicate = async (d: Design) => {
    await putDesign({ ...d, id: newId(), name: `${d.name} copy`, layers: d.layers.map((l) => ({ ...l, id: newId() })), createdAt: Date.now(), updatedAt: Date.now() })
    refresh()
  }
  const remove = async (d: Design) => {
    if (confirm(`Delete "${d.name}" and its colourways?`)) {
      for (const cw of designs.filter((x) => x.colourwayOf === d.id)) await deleteDesign(cw.id)
      await deleteDesign(d.id); refresh(); loadCollections()
    }
  }
  const newCollection = async () => {
    const name = prompt('Collection name')?.trim()
    if (!name) return
    const c: Collection = { id: newId(), name, palette: [], moodImages: [], fabrics: [], designIds: [] }
    await putCollection(c)
    go('/collections', { id: c.id })
  }
  const addTo = async (c: Collection, id: string) => {
    await putCollection({ ...c, designIds: [...c.designIds, id] }); loadCollections()
  }

  return (
    <>
      <h1>Collections <button onClick={newCollection}>New collection</button></h1>
      {collections.length === 0 && <p className="muted">No collections yet. A collection is a board for a group of designs: a theme, a season, a palette, mood images and fabrics.</p>}
      <div className="grid">
        {collections.map((c) => {
          const cover = c.designIds.map((id) => urls[id]).find(Boolean)
          return (
            <div key={c.id} className="card" onClick={() => go('/collections', { id: c.id })}>
              {cover ? <img src={cover} alt="" /> : <div className="cover-empty">Empty</div>}
              <div className="card-title">{c.name}</div>
              <div className="muted">{[c.season, `${c.designIds.length} designs`].filter(Boolean).join(' · ')}</div>
            </div>
          )
        })}
      </div>
      <h2>Not in a collection</h2>
      {loose.length === 0 && <p className="muted">{parents.length === 0 ? 'No designs yet. Draw something in the Studio and save it.' : 'Every design is in a collection.'}</p>}
      <div className="grid">
        {loose.map((d) => (
          <DesignCard key={d.id} d={d} url={urls[d.id]} colourways={colourwayCount(d)}>
            <button onClick={() => rename(d)}>Rename</button>
            <button onClick={() => duplicate(d)}>Duplicate</button>
            <button onClick={() => remove(d)}>Delete</button>
            {collections.length > 0 && (
              <select value="" onChange={(e) => { const c = collections.find((c) => c.id === e.target.value); if (c) addTo(c, d.id) }}>
                <option value="">Add to collection…</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </DesignCard>
        ))}
      </div>
    </>
  )
}
