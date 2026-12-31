import { useEffect, useRef, useState } from 'react'
import { CANVAS_H, CANVAS_W, Croquis } from './Croquis.tsx'
import { floodFill } from './floodFill.ts'

type Tool = 'pencil' | 'eraser' | 'fill'
const MAX_HISTORY = 30

export function Studio({ params }: { params: Record<string, string> }) {
  void params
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
    </div>
  )
}
