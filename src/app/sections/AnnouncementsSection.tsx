// src/app/sections/AnnouncementsSection.tsx
'use client'
import { useEffect, useState } from 'react'

type Announcement = { id: string; title: string; body: string; createdAt: string }

const dotBreak = (s?: string) => (s ?? '').replace(/(?<!\d)\.(?!\d)/g, '.\n')

export default function AnnouncementsSection() {
  const [anns, setAnns] = useState<Announcement[]>([])
  const [err, setErr] = useState<string>('')

  useEffect(() => {
    ;(async () => {
      try {
        setErr('')
        const res = await fetch('/api/announcements', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad')
        const data = (await res.json()) as Announcement[] | { items?: Announcement[] }
        const list = Array.isArray(data) ? data : data.items ?? []
        setAnns(list)
      } catch {
        setErr('תקלה בטעינת ההודעות.')
        setAnns([])
      }
    })()
  }, [])

  return (
    <section className="card" id="ann" aria-labelledby="ann-title">
      <div className="h2" id="ann-title">
        הודעות
      </div>

      {err && <p style={{ color: '#ffb7b7', marginTop: 0 }}>{err}</p>}

      {anns.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין הודעות כרגע.</p>
      ) : (
        <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 8 }}>
          {anns.map((a) => (
            <li key={a.id} style={{ display: 'grid', gap: 4 }}>
              <div>
                <b>{a.title}</b> <span style={{ color: '#888', fontSize: 12 }}>({new Date(a.createdAt).toLocaleString('he-IL')})</span>
              </div>
              <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{a.body}</pre>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
