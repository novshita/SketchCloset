import { useEffect, useState } from 'react'
import { FABRICS, deleteCollection, familyOf, getCollection, newId, putCollection, type Collection, type Fabric } from '../storage/db.ts'
import { textureDataUrl } from '../studio/textures.ts'
import { go } from '../router.ts'
import { useDesigns } from './useDesigns.ts'
import { DesignCard } from './DesignCard.tsx'

const MAX_MOOD = 20
const MAX_EDGE = 1200

// Shrink an uploaded image so the database stays small
async function shrink(file: File) {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.85))
}

export function Board({ id }: { id: string }) {
  const [col, setCol] = useState<Collection>()
  const { designs, urls } = useDesigns()
  const [moodUrls, setMoodUrls] = useState<Record<string, string>>({})
  const [swatch, setSwatch] = useState('#8c5a3c')
  const [fab, setFab] = useState<Fabric>('cotton')

  useEffect(() => { getCollection(id).then(setCol) }, [id])
  useEffect(() => {
    const next = Object.fromEntries((col?.moodImages ?? []).map((m) => [m.id, URL.createObjectURL(m.image)]))
    setMoodUrls(next)
    return () => Object.values(next).forEach(URL.revokeObjectURL)
  }, [col?.moodImages])

  if (!col) return <p className="muted">Loading…</p>
  const update = async (patch: Partial<Collection>) => { const next = { ...col, ...patch }; setCol(next); await putCollection(next) }

  const addMood = async (files: FileList | null) => {
    if (!files) return
    const room = MAX_MOOD - col.moodImages.length
    const added = await Promise.all([...files].filter((f) => f.type.startsWith('image/')).slice(0, room).map(async (f) => ({ id: newId(), image: await shrink(f) })))
    update({ moodImages: [...col.moodImages, ...added] })
  }
  const remove = async () => {
    if (confirm(`Delete collection "${col.name}"? The designs stay.`)) { await deleteCollection(col.id); go('/collections') }
  }

  return (
    <div className="board">
      <div className="board-head">
        <input className="title" value={col.name} onChange={(e) => update({ name: e.target.value })} placeholder="Collection name" />
        <input value={col.season ?? ''} onChange={(e) => update({ season: e.target.value })} placeholder="Season, e.g. Spring/Summer 2027" />
        <input value={col.theme ?? ''} onChange={(e) => update({ theme: e.target.value })} placeholder="Theme or mood in a few words" />
        <div className="toolbar no-print">
          <button className="primary" onClick={() => print()}>Print line sheet</button>
          <button onClick={remove}>Delete collection</button>
          <a href="#/collections">All collections</a>
        </div>
      </div>

      <section>
        <h2>Palette</h2>
        <div className="swatches-row">
          {col.palette.map((c) => (
            <span key={c} className="swatch" style={{ background: c }} title={c}>
              <button className="no-print" onClick={() => update({ palette: col.palette.filter((p) => p !== c) })}>×</button>
            </span>
          ))}
          <input className="no-print" type="color" value={swatch} onChange={(e) => setSwatch(e.target.value)} />
          <button className="no-print" onClick={() => { if (!col.palette.includes(swatch)) update({ palette: [...col.palette, swatch] }) }}>Add colour</button>
        </div>
      </section>

      <section>
        <h2>Fabrics</h2>
        <div className="swatches-row">
          {col.fabrics.map((f, i) => (
            <span key={i} className="fabric-chip" style={{ backgroundImage: `url(${textureDataUrl(f.fabric, f.colour)})` }} title={`${f.fabric} ${f.colour}`}>
              <small>{f.fabric}</small>
              <button className="no-print" onClick={() => update({ fabrics: col.fabrics.filter((_, j) => j !== i) })}>×</button>
            </span>
          ))}
          <select className="no-print" value={fab} onChange={(e) => setFab(e.target.value as Fabric)}>{FABRICS.map((f) => <option key={f}>{f}</option>)}</select>
          <button className="no-print" onClick={() => update({ fabrics: [...col.fabrics, { fabric: fab, colour: swatch }] })}>Add fabric in current colour</button>
        </div>
      </section>

      <section className="no-print">
        <h2>Mood board</h2>
        <div className="mood">
          {col.moodImages.map((m) => (
            <figure key={m.id}><img src={moodUrls[m.id]} alt="" /><button onClick={() => update({ moodImages: col.moodImages.filter((x) => x.id !== m.id) })}>×</button></figure>
          ))}
        </div>
        {col.moodImages.length < MAX_MOOD && <label className="upload">Add images <input type="file" accept="image/*" multiple onChange={(e) => { addMood(e.target.files); e.target.value = '' }} /></label>}
      </section>

      <section>
        <h2>Designs</h2>
        {col.designIds.length === 0 && <p className="muted">Open the Studio, save a design, then add it here from the Collections page.</p>}
        <div className="grid">
          {col.designIds.flatMap((pid) => familyOf(designs, pid)).map((d) => (
            <DesignCard key={d.id} d={d} url={urls[d.id]} collection={col.id}>
              {!d.colourwayOf && <button className="no-print" onClick={() => update({ designIds: col.designIds.filter((x) => x !== d.id) })}>Remove from collection</button>}
            </DesignCard>
          ))}
        </div>
      </section>
    </div>
  )
}
