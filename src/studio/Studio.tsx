import { useEffect, useRef, useState } from 'react'
import { CANVAS_H as H, CANVAS_W as W, POSE_LABELS, poseSvg } from './poses.ts'
import { TEMPLATES } from './templates.ts'
import { paintRegion, regionMask } from './fill.ts'
import { LayersPanel, type LayerMeta } from './LayersPanel.tsx'
import { FABRICS, POSES, completeLesson, familyOf, getCollection, getDesign, listDesigns, newId, putDesign, type Design, type Fabric, type PoseId } from '../storage/db.ts'
import { go } from '../router.ts'

type Tool = 'pencil' | 'eraser' | 'fill'
type Snap = { layerId: string; img: ImageData }
const MAX_HISTORY = 30
const MAX_LAYERS = 8
const defaultLayers = (): LayerMeta[] => [
  { id: newId(), name: 'Lines', visible: true, opacity: 1 },
  { id: newId(), name: 'Colour', visible: true, opacity: 1 },
]
const toBlob = (el: HTMLCanvasElement) => new Promise<Blob>((res) => el.toBlob((b) => res(b!), 'image/png'))

export function Studio({ params }: { params: Record<string, string> }) {
  const initial = useRef(defaultLayers())
  const [design, setDesign] = useState<Design>()
  const [name, setName] = useState('')
  const [fabric, setFabric] = useState<Fabric | ''>('')
  const [notes, setNotes] = useState('')
  const [pose, setPose] = useState<PoseId>('front')
  const [showPose, setShowPose] = useState(true)
  const [palette, setPalette] = useState<string[]>([])
  const [layers, setLayers] = useState<LayerMeta[]>(initial.current)
  const [activeId, setActiveId] = useState(initial.current[0].id)
  const [family, setFamily] = useState<Design[]>([])
  const [familyUrls, setFamilyUrls] = useState<Record<string, string>>({})
  const [collectionPalette, setCollectionPalette] = useState<string[]>([])
  const [tool, setTool] = useState<Tool>('pencil')
  const [colour, setColour] = useState('#222222')
  const [size, setSize] = useState(4)
  const [symmetry, setSymmetry] = useState(false)
  const [fillFabric, setFillFabric] = useState<Fabric | ''>('')
  const [openGroup, setOpenGroup] = useState<string>()
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const [, bump] = useState(0) // re-render for undo/redo button state

  const canvases = useRef(new Map<string, HTMLCanvasElement>())
  const pending = useRef(new Map<string, Blob>()) // layer images waiting for their canvas
  const undo = useRef<Snap[]>([])
  const redo = useRef<Snap[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)

  const ctxOf = (id: string) => canvases.current.get(id)?.getContext('2d', { willReadFrequently: true })
  const active = () => ctxOf(activeId)!

  // Draw loaded layer images once their canvases exist
  useEffect(() => {
    for (const [id, blob] of pending.current) {
      const c = ctxOf(id)
      if (!c) continue
      pending.current.delete(id)
      createImageBitmap(blob).then((bmp) => { c.clearRect(0, 0, W, H); c.drawImage(bmp, 0, 0) })
    }
  })

  // Load the design named in the URL, or start blank
  useEffect(() => {
    undo.current = []; redo.current = []; setDirty(false)
    if (!params.design) {
      const ls = defaultLayers()
      setDesign(undefined); setName(''); setFabric(''); setNotes(''); setPose('front'); setPalette([]); setFamily([])
      setLayers(ls); setActiveId(ls[0].id)
      return
    }
    getDesign(params.design).then(async (d) => {
      if (!d) return
      setDesign(d); setName(d.name); setFabric(d.fabric ?? ''); setNotes(d.notes ?? ''); setPose(d.poseId); setPalette(d.palette)
      for (const l of d.layers) pending.current.set(l.id, l.image)
      setLayers(d.layers.map((l) => ({ id: l.id, name: l.name, visible: l.visible, opacity: l.opacity })))
      setActiveId(d.layers[0].id)
      setFamily(familyOf(await listDesigns(), d.colourwayOf ?? d.id))
    })
  }, [params.design])

  useEffect(() => {
    if (!params.collection) { setCollectionPalette([]); return }
    getCollection(params.collection).then((c) => setCollectionPalette(c?.palette ?? []))
  }, [params.collection])

  useEffect(() => {
    const urls = Object.fromEntries(family.map((d) => [d.id, URL.createObjectURL(d.thumbnail)]))
    setFamilyUrls(urls)
    return () => Object.values(urls).forEach(URL.revokeObjectURL)
  }, [family])

  // ---- history
  const snapshot = () => {
    undo.current.push({ layerId: activeId, img: active().getImageData(0, 0, W, H) })
    if (undo.current.length > MAX_HISTORY) undo.current.shift()
    redo.current = []
    setDirty(true); bump((n) => n + 1)
  }
  const swap = (from: Snap[], to: Snap[]) => {
    const s = from.pop()
    const c = s && ctxOf(s.layerId)
    if (!s || !c) return
    to.push({ layerId: s.layerId, img: c.getImageData(0, 0, W, H) })
    c.putImageData(s.img, 0, 0)
    setDirty(true); bump((n) => n + 1)
  }

  // ---- drawing
  const point = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }
  }
  // Only a pen reports real pressure; mouse and finger get the plain size
  const widthFor = (e: React.PointerEvent) =>
    tool === 'eraser' ? size * 4 : size * (e.pointerType === 'pen' ? Math.max(e.pressure, 0.1) * 2 : 1)
  const segment = (a: { x: number; y: number }, b: { x: number; y: number }, width: number) => {
    const c = active()
    c.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'
    const draw = (p: typeof a, q: typeof b) => { c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke() }
    draw(a, b)
    if (symmetry) draw({ x: W - a.x, y: a.y }, { x: W - b.x, y: b.y })
  }
  const composite = () => {
    const out = document.createElement('canvas')
    out.width = W; out.height = H
    const c = out.getContext('2d')!
    for (const l of layers) {
      const el = canvases.current.get(l.id)
      if (!l.visible || !el) continue
      c.globalAlpha = l.opacity
      c.drawImage(el, 0, 0)
    }
    c.globalAlpha = 1
    return out
  }
  const fillAt = ({ x, y }: { x: number; y: number }) => {
    const data = composite().getContext('2d')!.getImageData(0, 0, W, H).data
    const mask = regionMask(data, W, H, Math.floor(x), Math.floor(y))
    paintRegion(active(), mask, W, H, colour, fillFabric || undefined)
    if (!palette.includes(colour)) setPalette([...palette, colour])
  }
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const p = point(e)
    snapshot()
    if (tool === 'fill') { fillAt(p); return }
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = p
    segment(p, p, widthFor(e))
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!last.current) return
    const p = point(e)
    segment(last.current, p, widthFor(e))
    last.current = p
  }
  const onUp = () => { last.current = null }
  const stamp = (d: string) => {
    snapshot()
    const c = active()
    c.globalCompositeOperation = 'source-over'
    c.strokeStyle = '#333'; c.lineWidth = 2.5; c.lineCap = c.lineJoin = 'round'
    c.stroke(new Path2D(d))
  }

  // ---- layers
  const addLayer = () => {
    if (layers.length >= MAX_LAYERS) return
    const l = { id: newId(), name: `Layer ${layers.length + 1}`, visible: true, opacity: 1 }
    setLayers([...layers, l]); setActiveId(l.id); setDirty(true)
  }
  const deleteLayer = (id: string) => {
    if (layers.length === 1 || !confirm('Delete this layer and everything on it?')) return
    const next = layers.filter((l) => l.id !== id)
    setLayers(next)
    if (activeId === id) setActiveId(next[next.length - 1].id)
    undo.current = undo.current.filter((s) => s.layerId !== id)
    redo.current = redo.current.filter((s) => s.layerId !== id)
    setDirty(true)
  }
  const updateLayer = (id: string, patch: Partial<LayerMeta>) => { setLayers(layers.map((l) => (l.id === id ? { ...l, ...patch } : l))); setDirty(true) }
  const moveLayer = (id: string, dir: 1 | -1) => {
    const i = layers.findIndex((l) => l.id === id), j = i + dir
    if (j < 0 || j >= layers.length) return
    const next = [...layers]; [next[i], next[j]] = [next[j], next[i]]
    setLayers(next); setDirty(true)
  }

  // ---- save, colourways, export
  const buildDesign = async (): Promise<Design> => {
    const images = await Promise.all(layers.map((l) => toBlob(canvases.current.get(l.id)!)))
    const thumb = composite()
    const t = thumb.getContext('2d')!
    t.globalCompositeOperation = 'destination-over'; t.fillStyle = '#fff'; t.fillRect(0, 0, W, H)
    return {
      id: design?.id ?? newId(), name: name.trim() || 'Untitled', poseId: pose,
      layers: layers.map((l, i) => ({ ...l, image: images[i] })),
      thumbnail: await toBlob(thumb), palette,
      fabric: fabric || undefined, notes: notes.trim() || undefined,
      colourwayOf: design?.colourwayOf, lessonId: design?.lessonId ?? params.lesson,
      createdAt: design?.createdAt ?? Date.now(), updatedAt: Date.now(),
    }
  }
  const save = async () => {
    const d = await buildDesign()
    await putDesign(d)
    if (d.lessonId) await completeLesson(d.lessonId)
    setDesign(d); setDirty(false); setSaved(true); setTimeout(() => setSaved(false), 1500)
    setFamily(familyOf(await listDesigns(), d.colourwayOf ?? d.id))
    if (!design) go('/', { ...params, design: d.id })
    return d
  }
  const newColourway = async () => {
    const base = await save()
    const parentId = base.colourwayOf ?? base.id
    const fam = familyOf(await listDesigns(), parentId)
    const cw: Design = {
      ...base, id: newId(), name: `${fam[0].name} colourway ${fam.length + 1}`,
      layers: base.layers.map((l) => ({ ...l, id: newId() })),
      colourwayOf: parentId, createdAt: Date.now(), updatedAt: Date.now(),
    }
    await putDesign(cw)
    go('/', { ...params, design: cw.id })
  }
  const exportPng = async () => {
    const out = composite()
    const c = out.getContext('2d')!
    c.globalCompositeOperation = 'destination-over'
    if (showPose) {
      const img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(poseSvg(pose).replace('<svg ', `<svg width="${W}" height="${H}" `))
      await img.decode()
      c.drawImage(img, 0, 0)
    }
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = `${name.trim() || 'design'}.png`
    a.click()
  }

  const swatches = (list: string[], removable: boolean) => list.map((c) => (
    <span key={c} className={`swatch ${c === colour ? 'current' : ''}`} style={{ background: c }} title={c} onClick={() => setColour(c)}>
      {removable && <button onClick={(e) => { e.stopPropagation(); setPalette(palette.filter((p) => p !== c)) }}>×</button>}
    </span>
  ))

  return (
    <div className="studio">
      <aside className="rail">
        <div className="toolbar">
          {(['pencil', 'eraser', 'fill'] as Tool[]).map((t) => (
            <button key={t} className={tool === t ? 'active' : ''} onClick={() => setTool(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
        {tool === 'fill' && (
          <select value={fillFabric} onChange={(e) => setFillFabric(e.target.value as Fabric | '')}>
            <option value="">Flat colour</option>
            {FABRICS.map((f) => <option key={f} value={f}>{f} texture</option>)}
          </select>
        )}
        <label>Colour <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} /></label>
        <label>Size <input type="range" min={1} max={20} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        <div className="toolbar">
          <button disabled={!undo.current.length} onClick={() => swap(undo.current, redo.current)}>Undo</button>
          <button disabled={!redo.current.length} onClick={() => swap(redo.current, undo.current)}>Redo</button>
        </div>
        <label><input type="checkbox" checked={symmetry} onChange={(e) => setSymmetry(e.target.checked)} /> Symmetry</label>
        <label>Pose <select value={pose} onChange={(e) => setPose(e.target.value as PoseId)}>
          {POSES.map((p) => <option key={p} value={p}>{POSE_LABELS[p]}</option>)}
        </select></label>
        <label><input type="checkbox" checked={showPose} onChange={(e) => setShowPose(e.target.checked)} /> Show body</label>
        <h3>Templates</h3>
        {TEMPLATES.map((g) => (
          <div key={g.group} className="template-group">
            <button className={openGroup === g.group ? 'active' : ''} onClick={() => setOpenGroup(openGroup === g.group ? undefined : g.group)}>{g.group}</button>
            {openGroup === g.group && <div className="toolbar">{g.items.map((t) => <button key={t.name} onClick={() => stamp(t.d)}>{t.name}</button>)}</div>}
          </div>
        ))}
      </aside>

      <div className="stage">
        <div style={{ display: showPose ? undefined : 'none' }} dangerouslySetInnerHTML={{ __html: poseSvg(pose) }} />
        {layers.map((l) => (
          <canvas key={l.id} style={{ display: l.visible ? undefined : 'none', opacity: l.opacity }}
            ref={(el) => {
              if (!el) return
              if (el.width !== W) { el.width = W; el.height = H }
              canvases.current.set(l.id, el)
              return () => { canvases.current.delete(l.id) }
            }} />
        ))}
        <div className="input" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      </div>

      <aside className="panel">
        <LayersPanel layers={layers} activeId={activeId} onSelect={setActiveId} onAdd={addLayer} onDelete={deleteLayer} onUpdate={updateLayer} onMove={moveLayer} max={MAX_LAYERS} />
        <section className="form">
          <input type="text" placeholder="Design name" value={name} onChange={(e) => { setName(e.target.value); setDirty(true) }} />
          <select value={fabric} onChange={(e) => { setFabric(e.target.value as Fabric | ''); setDirty(true) }}>
            <option value="">Main fabric (optional)</option>
            {FABRICS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <textarea placeholder="Notes" rows={2} value={notes} onChange={(e) => { setNotes(e.target.value); setDirty(true) }} />
          <div className="swatches-row">
            <b>Palette</b> {swatches(palette, true)}
            <button title="Add current colour" onClick={() => { if (!palette.includes(colour)) setPalette([...palette, colour]) }}>+</button>
          </div>
          {collectionPalette.length > 0 && <div className="swatches-row"><b>Collection</b> {swatches(collectionPalette, false)}</div>}
          <div className="toolbar">
            <button className="primary" onClick={save}>{saved ? 'Saved!' : (design ? 'Save' : 'Save design') + (dirty ? ' •' : '')}</button>
            <button onClick={newColourway}>New colourway</button>
            <button onClick={exportPng}>Export PNG</button>
          </div>
          {family.length > 0 && (
            <div className="family">
              <b>Colourways</b>
              <div className="toolbar">
                {family.map((d) => (
                  <figure key={d.id} className={`thumb ${d.id === design?.id ? 'current' : ''}`} onClick={() => go('/', { ...params, design: d.id })}>
                    <img src={familyUrls[d.id]} alt={d.name} />
                    <figcaption>{d.name}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </section>
      </aside>
    </div>
  )
}
