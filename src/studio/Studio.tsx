import { useEffect, useRef, useState } from 'react'
import { CANVAS_H as H, CANVAS_W as W, POSE_LABELS, poseSvg } from './poses.ts'
import { TEMPLATES } from './templates.ts'
import { TemplateButton } from './TemplateButton.tsx'
import { BRUSHES, isBrush, type Brush } from './brushes.ts'
import { paintRegion, regionMask } from './fill.ts'
import { LayersPanel, type LayerMeta } from './LayersPanel.tsx'
import { FABRICS, POSES, completeLesson, familyOf, getCollection, getDesign, listDesigns, newId, putDesign, type Design, type Fabric, type PoseId } from '../storage/db.ts'
import { go } from '../router.ts'
import { PaletteEditor } from '../colour/PaletteEditor.tsx'
import { harmony, rolesFor, type Harmony, type Role } from '../colour/harmony.ts'

type Tool = Brush | 'eraser' | 'fill' | 'line' | 'rect' | 'ellipse'
const SHAPES: Tool[] = ['line', 'rect', 'ellipse']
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
  const [roles, setRoles] = useState<Record<string, Role>>({})
  const [layers, setLayers] = useState<LayerMeta[]>(initial.current)
  const [activeId, setActiveId] = useState(initial.current[0].id)
  const [family, setFamily] = useState<Design[]>([])
  const [familyUrls, setFamilyUrls] = useState<Record<string, string>>({})
  const [collectionPalette, setCollectionPalette] = useState<string[]>([])
  const [tool, setTool] = useState<Tool>('pencil')
  const [colour, setColour] = useState('#222222')
  const [size, setSize] = useState(4)
  const [symmetry, setSymmetry] = useState(false)
  const [fillFabric, setFillFabric] = useState('') // '', a fabric, or print:<id>
  const [openGroup, setOpenGroup] = useState<string>()
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const [, bump] = useState(0) // re-render for undo/redo button state

  const canvases = useRef(new Map<string, HTMLCanvasElement>())
  const pending = useRef(new Map<string, Blob>()) // layer images waiting for their canvas
  const undo = useRef<Snap[]>([])
  const redo = useRef<Snap[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null) // shape tools
  const prints = useRef(new Map<string, ImageBitmap>())
  const [printList, setPrintList] = useState<{ id: string; name: string; image: Blob }[]>([])
  const preview = useRef<HTMLCanvasElement>(null) // the stroke in progress, composited on pointer up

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
      setDesign(undefined); setName(''); setFabric(''); setNotes(''); setPose('front'); setFamily([])
      setLayers(ls); setActiveId(ls[0].id)
      // A lesson activity can preload a harmony: palette=complementary:c2410c
      const [kind, hex] = (params.palette ?? '').split(':')
      const preset = kind && hex ? harmony(`#${hex}`, kind as Harmony) : []
      setPalette(preset); setRoles(rolesFor(preset))
      if (preset[0]) setColour(preset[0])
      return
    }
    getDesign(params.design).then(async (d) => {
      if (!d) return
      setDesign(d); setName(d.name); setFabric(d.fabric ?? ''); setNotes(d.notes ?? ''); setPose(d.poseId); setPalette(d.palette); setRoles(d.paletteRoles ?? {})
      for (const l of d.layers) pending.current.set(l.id, l.image)
      setLayers(d.layers.map((l) => ({ id: l.id, name: l.name, visible: l.visible, opacity: l.opacity })))
      setActiveId(d.layers[0].id)
      setFamily(familyOf(await listDesigns(), d.colourwayOf ?? d.id))
    })
  }, [params.design])

  useEffect(() => {
    if (!params.collection) { setCollectionPalette([]); return }
    getCollection(params.collection).then((c) => { setCollectionPalette(c?.palette ?? []); setPrintList(c?.prints ?? []) })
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
  const widthFor = (e: React.PointerEvent) => {
    const base = isBrush(tool) ? size * BRUSHES[tool].width : size * 4
    return tool === 'eraser' ? base : base * (e.pointerType === 'pen' ? Math.max(e.pressure, 0.1) * 2 : 1)
  }
  const line = (c: CanvasRenderingContext2D, a: { x: number; y: number }, b: { x: number; y: number }) => {
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke()
    if (symmetry) { c.beginPath(); c.moveTo(W - a.x, a.y); c.lineTo(W - b.x, b.y); c.stroke() }
  }
  // Brush strokes build up opaque on the preview canvas and land on the layer with the brush alpha on pointer up
  const segment = (a: { x: number; y: number }, b: { x: number; y: number }, width: number) => {
    if (tool === 'eraser') {
      const c = active()
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1
      c.strokeStyle = '#000'; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'
      line(c, a, b)
      return
    }
    const brush = BRUSHES[tool as Brush]
    const c = preview.current!.getContext('2d')!
    c.strokeStyle = colour; c.lineWidth = width; c.lineCap = brush.cap; c.lineJoin = 'round'
    line(c, a, b)
    for (let i = 0; i < brush.grain; i++) {
      const j = () => (Math.random() - 0.5) * width * 1.2
      c.lineWidth = Math.max(1, width * 0.35)
      line(c, { x: a.x + j(), y: a.y + j() }, { x: b.x + j(), y: b.y + j() })
    }
  }
  const commitPreview = () => {
    const p = preview.current!
    const c = active()
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = isBrush(tool) ? BRUSHES[tool].alpha : 1
    c.drawImage(p, 0, 0)
    c.globalAlpha = 1
    p.getContext('2d')!.clearRect(0, 0, W, H)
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
  const fillAt = async ({ x, y }: { x: number; y: number }) => {
    const data = composite().getContext('2d')!.getImageData(0, 0, W, H).data
    const mask = regionMask(data, W, H, Math.floor(x), Math.floor(y))
    if (fillFabric.startsWith('print:')) {
      const id = fillFabric.slice(6)
      let bmp = prints.current.get(id)
      if (!bmp) { const pr = printList.find((p) => p.id === id); if (!pr) return; bmp = await createImageBitmap(pr.image); prints.current.set(id, bmp) }
      paintRegion(active(), mask, W, H, colour, undefined, bmp)
      return
    }
    paintRegion(active(), mask, W, H, colour, (fillFabric || undefined) as Fabric | undefined)
    if (!palette.includes(colour)) setPalette([...palette, colour])
  }
  const drawShape = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const c = preview.current!.getContext('2d')!
    c.clearRect(0, 0, W, H)
    c.strokeStyle = colour; c.lineWidth = size; c.lineCap = c.lineJoin = 'round'
    c.beginPath()
    if (tool === 'line') { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y) }
    else if (tool === 'rect') c.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y))
    else c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2)
    c.stroke()
    if (symmetry) { c.save(); c.translate(W, 0); c.scale(-1, 1); c.stroke(); c.restore() }
  }
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const p = point(e)
    snapshot()
    if (tool === 'fill') { fillAt(p); return }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (SHAPES.includes(tool)) { start.current = p; return }
    last.current = p
    segment(p, p, widthFor(e))
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = point(e)
    if (start.current) { drawShape(start.current, p); return }
    if (!last.current) return
    segment(last.current, p, widthFor(e))
    last.current = p
  }
  const onUp = () => {
    if (start.current || (last.current && tool !== 'eraser')) commitPreview()
    start.current = null
    last.current = null
  }
  // A photo of a paper sketch (or anything) as a faded layer at the bottom of the stack
  const importImage = async (file: File | undefined) => {
    if (!file || layers.length >= MAX_LAYERS) return
    const bmp = await createImageBitmap(file).catch(() => undefined)
    if (!bmp) { alert('That image could not be read.'); return }
    const k = Math.min(W / bmp.width, H / bmp.height)
    const c = document.createElement('canvas')
    c.width = W; c.height = H
    c.getContext('2d')!.drawImage(bmp, (W - bmp.width * k) / 2, (H - bmp.height * k) / 2, bmp.width * k, bmp.height * k)
    const l = { id: newId(), name: 'Reference', visible: true, opacity: 0.5 }
    pending.current.set(l.id, await toBlob(c))
    setLayers([l, ...layers]); setDirty(true)
  }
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
      thumbnail: await toBlob(thumb), palette, paletteRoles: roles,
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

  const swatches = (list: string[]) => list.map((c) => (
    <span key={c} className={`swatch ${c === colour ? 'current' : ''}`} style={{ background: c }} title={c} onClick={() => setColour(c)} />
  ))

  return (
    <div className="studio">
      <aside className="rail">
        <div className="toolbar">
          {([...Object.keys(BRUSHES), 'eraser', 'fill'] as Tool[]).map((t) => (
            <button key={t} className={tool === t ? 'active' : ''} onClick={() => setTool(t)}>{isBrush(t) ? BRUSHES[t].label : t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
        {tool === 'fill' && (
          <select value={fillFabric} onChange={(e) => setFillFabric(e.target.value)}>
            <option value="">Flat colour</option>
            {FABRICS.map((f) => <option key={f} value={f}>{f} texture</option>)}
            {printList.map((p) => <option key={p.id} value={`print:${p.id}`}>Print: {p.name}</option>)}
          </select>
        )}
        <div className="toolbar">
          {SHAPES.map((t) => <button key={t} className={tool === t ? 'active' : ''} onClick={() => setTool(t)}>{t === 'rect' ? 'Rectangle' : t[0].toUpperCase() + t.slice(1)}</button>)}
        </div>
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
        <h3>Garments and details</h3>
        {TEMPLATES.map((g) => (
          <div key={g.group} className="template-group">
            <button className={openGroup === g.group ? 'active' : ''} onClick={() => setOpenGroup(openGroup === g.group ? undefined : g.group)}>{g.group}</button>
            {openGroup === g.group && <div className="tpl-grid">{g.items.map((t) => <TemplateButton key={t.name} t={t} onClick={() => stamp(t.d)} />)}</div>}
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
        <canvas ref={(el) => { if (el && el.width !== W) { el.width = W; el.height = H } ; (preview as React.MutableRefObject<HTMLCanvasElement | null>).current = el }} style={{ opacity: isBrush(tool) ? BRUSHES[tool].alpha : 1, pointerEvents: 'none' }} />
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
          <PaletteEditor label="Palette" palette={palette} roles={roles} current={colour} onSelect={setColour}
            onChange={(p, r) => { setPalette(p); setRoles(r); setDirty(true) }} />
          {collectionPalette.length > 0 && <div className="swatches-row"><b>Collection</b> {swatches(collectionPalette)}</div>}
          <div className="toolbar">
            <button className="primary" onClick={save}>{saved ? 'Saved!' : (design ? 'Save' : 'Save design') + (dirty ? ' •' : '')}</button>
            <button onClick={newColourway}>New colourway</button>
            <button onClick={exportPng}>Export PNG</button>
            <label className="upload small">Import image as layer<input type="file" accept="image/*" onChange={(e) => { importImage(e.target.files?.[0]); e.target.value = '' }} /></label>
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
