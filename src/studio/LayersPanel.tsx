export type LayerMeta = { id: string; name: string; visible: boolean; opacity: number }

type Props = {
  layers: LayerMeta[] // bottom to top
  activeId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<LayerMeta>) => void
  onMove: (id: string, dir: 1 | -1) => void
  max: number
}

export function LayersPanel({ layers, activeId, onSelect, onAdd, onDelete, onUpdate, onMove, max }: Props) {
  return (
    <section className="layers">
      <h3>Layers <button disabled={layers.length >= max} onClick={onAdd}>+ Add</button></h3>
      {[...layers].reverse().map((l) => (
        <div key={l.id} className={`layer ${l.id === activeId ? 'active' : ''}`} onClick={() => onSelect(l.id)}>
          <input type="checkbox" title="Visible" checked={l.visible} onClick={(e) => e.stopPropagation()} onChange={(e) => onUpdate(l.id, { visible: e.target.checked })} />
          <span className="layer-name" onDoubleClick={() => { const name = prompt('Layer name', l.name)?.trim(); if (name) onUpdate(l.id, { name }) }}>{l.name}</span>
          <input type="range" title="Opacity" min={0.1} max={1} step={0.1} value={l.opacity} onClick={(e) => e.stopPropagation()} onChange={(e) => onUpdate(l.id, { opacity: +e.target.value })} />
          <button title="Move up" onClick={(e) => { e.stopPropagation(); onMove(l.id, 1) }}>↑</button>
          <button title="Move down" onClick={(e) => { e.stopPropagation(); onMove(l.id, -1) }}>↓</button>
          <button title="Delete layer" onClick={(e) => { e.stopPropagation(); onDelete(l.id) }}>×</button>
        </div>
      ))}
      <p className="muted small">Double-click a name to rename. Strokes go on the highlighted layer.</p>
    </section>
  )
}
