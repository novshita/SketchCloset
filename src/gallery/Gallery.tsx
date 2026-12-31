import { deleteDesign, newId, putDesign, type Design } from '../storage/db.ts'
import { go } from '../router.ts'
import { useDesigns } from './useDesigns.ts'

export function Gallery() {
  const { designs, urls, refresh } = useDesigns()

  const rename = async (d: Design) => {
    const name = prompt('New name', d.name)?.trim()
    if (name) { await putDesign({ ...d, name }); refresh() }
  }
  const duplicate = async (d: Design) => {
    await putDesign({ ...d, id: newId(), name: `${d.name} copy`, createdAt: Date.now() })
    refresh()
  }
  const remove = async (d: Design) => {
    if (confirm(`Delete "${d.name}"?`)) { await deleteDesign(d.id); refresh() }
  }

  return (
    <>
      <h1>Gallery</h1>
      {designs.length === 0 && <p className="muted">No designs yet. Draw something in the Studio and save it.</p>}
      <div className="grid">
        {designs.map((d) => (
          <div key={d.id} className="card">
            <img src={urls[d.id]} alt={d.name} onClick={() => go('/studio', { design: d.id })} />
            <div className="card-title">{d.name}</div>
            {d.fabric && <div className="muted">{d.fabric}</div>}
            <div className="card-actions">
              <button onClick={() => go('/studio', { design: d.id })}>Open</button>
              <button onClick={() => rename(d)}>Rename</button>
              <button onClick={() => duplicate(d)}>Duplicate</button>
              <button onClick={() => remove(d)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
