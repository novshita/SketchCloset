import { useEffect, useRef, useState } from 'react'
import { CANVAS_H, CANVAS_W, CROQUIS_SVG, Croquis } from './Croquis.tsx'
import { floodFill } from './floodFill.ts'
import { FABRICS, completeLesson, getDesign, newId, putDesign, type Design, type Fabric } from '../storage/db.ts'
import { go } from '../router.ts'

type Tool = 'pencil' | 'eraser' | 'fill'
const MAX_HISTORY = 30

export function Studio({ params }: { params: Record<string, string> }) {
  const [design, setDesign] = useState<Design>()
  const [name, setName] = useState('')
  const [fabric, setFabric] = useState<Fabric | ''>('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const undo = useRef<ImageData[]>([])
  const redo = useRef<ImageData[]>([])
  const drawing = useRef(false)
  const [, bump] = useState(0) // re-render so undo/redo buttons reflect the stacks
  const [tool, setTool] = useState<Tool>('pencil')
  const [colour, setColour] = useState('#222222')
  const [size, setSize] = useState(4)
  const [showCroquis, setShowCroquis] = useState(true)

  const ctx = () => canvasRef.current!.getContext('2d', { willReadFrequently: true })!

  useEffect(() => {
    const el = canvasRef.current!
    if (el.width !== CANVAS_W) { el.width = CANVAS_W; el.height = CANVAS_H }
  }, [])

  // Load an existing design when opened from the gallery, or start blank when there is none
  useEffect(() => {
    if (!params.design) {
      setDesign(undefined); setName(''); setFabric(''); setNotes('')
      ctx().clearRect(0, 0, CANVAS_W, CANVAS_H)
      undo.current = []; redo.current = []; bump((n) => n + 1)
      return
    }
    getDesign(params.design).then(async (d) => {
      if (!d) return
      setDesign(d); setName(d.name); setFabric(d.fabric ?? ''); setNotes(d.notes ?? '')
      const bmp = await createImageBitmap(d.image)
      ctx().clearRect(0, 0, CANVAS_W, CANVAS_H)
      ctx().drawImage(bmp, 0, 0)
    })
  }, [params.design])

  const save = async () => {
    const image = await new Promise<Blob>((res) => canvasRef.current!.toBlob((b) => res(b!), 'image/png'))
    const d: Design = {
      id: design?.id ?? newId(),
      name: name.trim() || 'Untitled',
      image,
      fabric: fabric || undefined,
      notes: notes.trim() || undefined,
      lessonId: design?.lessonId ?? params.lesson,
      createdAt: design?.createdAt ?? Date.now(),
    }
    await putDesign(d)
    if (d.lessonId) await completeLesson(d.lessonId)
    setDesign(d)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
    if (!design) go('/studio', { ...params, design: d.id })
  }

  const snapshot = () => {
    undo.current.push(ctx().getImageData(0, 0, CANVAS_W, CANVAS_H))
    if (undo.current.length > MAX_HISTORY) undo.current.shift()
    redo.current = []
    bump((n) => n + 1)
  }
  const swap = (from: ImageData[], to: ImageData[]) => {
    const img = from.pop()
    if (!img) return
    to.push(ctx().getImageData(0, 0, CANVAS_W, CANVAS_H))
    ctx().putImageData(img, 0, 0)
    bump((n) => n + 1)
  }

  // PNG with white background, body outline (if shown) and the drawing on top
  const exportPng = async () => {
    const out = document.createElement('canvas')
    out.width = CANVAS_W; out.height = CANVAS_H
    const c = out.getContext('2d')!
    c.fillStyle = '#fff'; c.fillRect(0, 0, CANVAS_W, CANVAS_H)
    if (showCroquis) {
      const img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(CROQUIS_SVG.replace('<svg ', `<svg width="${CANVAS_W}" height="${CANVAS_H}" `))
      await img.decode()
      c.drawImage(img, 0, 0)
    }
    c.drawImage(canvasRef.current!, 0, 0)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = `${name.trim() || 'design'}.png`
    a.click()
  }

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * CANVAS_W) / r.width, y: ((e.clientY - r.top) * CANVAS_H) / r.height }
  }

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const { x, y } = point(e)
    snapshot()
    if (tool === 'fill') {
      const img = ctx().getImageData(0, 0, CANVAS_W, CANVAS_H)
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16))
      floodFill(img.data, CANVAS_W, CANVAS_H, Math.floor(x), Math.floor(y), [r, g, b, 255])
      ctx().putImageData(img, 0, 0)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    const c = ctx()
    c.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    c.strokeStyle = colour
    c.lineWidth = tool === 'eraser' ? size * 4 : size
    c.lineCap = c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, y) // dot on tap
    c.stroke()
  }
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const { x, y } = point(e)
    const c = ctx()
    c.lineTo(x, y)
    c.stroke()
  }
  const onUp = () => { drawing.current = false }

  return (
    <div className="studio">
      <div className="toolbar">
        {(['pencil', 'eraser', 'fill'] as Tool[]).map((t) => (
          <button key={t} className={tool === t ? 'active' : ''} onClick={() => setTool(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
        <label>Colour <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} /></label>
        <label>Size <input type="range" min={1} max={20} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        <button disabled={!undo.current.length} onClick={() => swap(undo.current, redo.current)}>Undo</button>
        <button disabled={!redo.current.length} onClick={() => swap(redo.current, undo.current)}>Redo</button>
        <label><input type="checkbox" checked={showCroquis} onChange={(e) => setShowCroquis(e.target.checked)} /> Show body outline</label>
      </div>
      <div className="stage">
        <Croquis visible={showCroquis} />
        <canvas ref={canvasRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      </div>
      <div className="form">
        <input type="text" placeholder="Design name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={fabric} onChange={(e) => setFabric(e.target.value as Fabric | '')}>
          <option value="">Fabric (optional)</option>
          {FABRICS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <textarea placeholder="Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button className="primary" onClick={save}>{saved ? 'Saved!' : design ? 'Save changes' : 'Save design'}</button>
        <button onClick={exportPng}>Export PNG</button>
      </div>
    </div>
  )
}
