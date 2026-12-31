import { useEffect, useState } from 'react'

// Hash routing: "#/studio?design=abc" -> { path: "/studio", params: { design: "abc" } }
export function parseHash(hash: string) {
  const [path = '/', query = ''] = hash.replace(/^#/, '').split('?')
  return { path: path || '/', params: Object.fromEntries(new URLSearchParams(query)) }
}

export function useRoute() {
  const [hash, setHash] = useState(() => location.hash)
  useEffect(() => {
    const onChange = () => setHash(location.hash)
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  return parseHash(hash)
}

export function go(path: string, params: Record<string, string> = {}) {
  const q = new URLSearchParams(params).toString()
  location.hash = q ? `${path}?${q}` : path
}
