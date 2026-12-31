import { useEffect, useState } from 'react'
import { deleteCollection, deleteDesign, listCollections, newId, putCollection, putDesign, type Collection, type Design } from '../storage/db.ts'
import { go } from '../router.ts'
import { useDesigns } from './useDesigns.ts'

export function Gallery() {
  const { designs, urls, refresh } = useDesigns()
  const [collections, setCollections] = useState<Collection[]>([])
  const loadCollections = () => listCollections().then(setCollections)
  useEffect(() => { loadCollections() }, [])

  const rename = async (d: Design) => {
    const name = prompt('New name', d.name)?.trim()
    if (name) { await putDesign({ ...d, name }); refresh() }
  }
  const duplicate = async (d: Design) => {
    await putDesign({ ...d, id: newId(), name: `${d.name} copy`, createdAt: Date.now() })
    refresh()
  }
  const remove = async (d: Design) => {
    if (!confirm(`Delete "${d.name}"?`)) return
    await deleteDesign(d.id)
    for (const c of collections.filter((c) => c.designIds.includes(d.id))) await removeFrom(c, d.id)
    refresh()
  }
  const newCollection = async () => {
    const name = prompt('Collection name')?.trim()
    if (name) { await putCollection({ id: newId(), name, designIds: [] }); loadCollections() }
  }
  const addTo = async (c: Collection, designId: string) => {
    if (!c.designIds.includes(designId)) await putCollection({ ...c, designIds: [...c.designIds, designId] })
    loadCollections()
  }
  const removeFrom = async (c: Collection, designId: string) => {
    await putCollection({ ...c, designIds: c.designIds.filter((id) => id !== designId) })
    loadCollections()
  }
  const removeCollection = async (c: Collection) => {
    if (confirm(`Delete collection "${c.name}"? The designs stay in the gallery.`)) { await deleteCollection(c.id); loadCollections() }
  }

  const card = (d: Design, inCollection?: Collection) => (
    <div key={d.id} className="card">
      <img src={urls[d.id]} alt={d.name} onClick={() => go('/studio', { design: d.id })} />
      <div className="card-title">{d.name}</div>
      {d.fabric && <div className="muted">{d.fabric}</div>}
      <div className="card-actions">
        <button onClick={() => go('/studio', { design: d.id })}>Open</button>
        <button onClick={() => rename(d)}>Rename</button>
        <button onClick={() => duplicate(d)}>Duplicate</button>
        <button onClick={() => remove(d)}>Delete</button>
        {inCollection
          ? <button onClick={() => removeFrom(inCollection, d.id)}>Remove from collection</button>
          : collections.length > 0 && (
            <select value="" onChange={(e) => { const c = collections.find((c) => c.id === e.target.value); if (c) addTo(c, d.id) }}>
              <option value="">Add to collection…</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
      </div>
    </div>
  )

  const inAny = new Set(collections.flatMap((c) => c.designIds))
  const loose = designs.filter((d) => !inAny.has(d.id))

  return (
    <>
      <h1>Gallery <button onClick={newCollection}>New collection</button></h1>
      {designs.length === 0 && <p className="muted">No designs yet. Draw something in the Studio and save it.</p>}
      {collections.map((c) => (
        <section key={c.id} className="lesson">
          <h2>{c.name} <button onClick={() => removeCollection(c)}>Delete collection</button></h2>
          {c.designIds.length === 0 && <p className="muted">Empty. Use "Add to collection" on a design below.</p>}
          <div className="grid">{c.designIds.map((id) => designs.find((d) => d.id === id)).filter((d): d is Design => !!d).map((d) => card(d, c))}</div>
        </section>
      ))}
      {collections.length > 0 && loose.length > 0 && <h2>Not in a collection</h2>}
      <div className="grid">{loose.map((d) => card(d))}</div>
    </>
  )
}
