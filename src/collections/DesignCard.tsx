import type { ReactNode } from 'react'
import type { Design } from '../storage/db.ts'
import { go } from '../router.ts'

export function DesignCard({ d, url, colourways = 0, collection, children }: { d: Design; url?: string; colourways?: number; collection?: string; children?: ReactNode }) {
  const open = () => go('/', collection ? { design: d.id, collection } : { design: d.id })
  return (
    <div className="card">
      <img src={url} alt={d.name} onClick={open} />
      <div className="card-title">{d.name}</div>
      <div className="muted">{[d.fabric, colourways > 0 && `${colourways + 1} colourways`].filter(Boolean).join(' · ') || '\u00a0'}</div>
      <div className="card-actions"><button onClick={open}>Open</button>{children}</div>
    </div>
  )
}
