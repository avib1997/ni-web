// File: src/app/admin/sections/announcements-admin.tsx
'use client'
import { useEffect, useMemo, useState } from 'react'
import { Announcement, LS, load, save } from '../types'

export default function AnnouncementsAdmin() {
  const [anns, setAnns] = useState<Announcement[]>([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [ready, setReady] = useState(false)
  const [ok, setOk] = useState(false)

  // מצב עריכה לכל פריט
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editBody, setEditBody] = useState('')

  const canSaveAnn = useMemo(() => title.trim() && body.trim(), [title, body])
  const canSaveEdit = useMemo(() => editTitle.trim() && editBody.trim(), [editTitle, editBody])

  useEffect(() => {
    setOk(typeof window !== 'undefined' && localStorage.getItem(LS.ADMIN_AUTH) === '1')
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready || !ok) return
    ;(async () => {
      try {
        const resAnns = await fetch('/api/announcements', { cache: 'no-store' })
        if (!resAnns.ok) throw new Error('bad')
        setAnns(await resAnns.json())
      } catch {
        setAnns(load(LS.ANNS, []))
      }
    })()
  }, [ready, ok])

  async function saveNew() {
    if (!canSaveAnn) return
    const payload = { title: title.trim(), content: body.trim() }
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('bad')
      const saved = (await res.json()) as Announcement
      const next = [saved, ...anns]
      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
      setTitle('')
      setBody('')
      alert('נשמר ✅')
    } catch {
      const item: Announcement = { id: crypto.randomUUID(), title: payload.title, body: payload.content, createdAt: new Date().toISOString() }
      const next = [item, ...anns]
      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
      setTitle('')
      setBody('')
      alert('נשמר (מקומית) ✅')
    }
  }

  async function saveEdit() {
    if (!editingId || !canSaveEdit) return
    const payload = { id: editingId, title: editTitle.trim(), content: editBody.trim() }
    try {
      const res = await fetch('/api/announcements', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('bad')
      const updated = (await res.json()) as Announcement
      const next = anns.map((a) => (a.id === editingId ? updated : a))
      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
      setEditingId(null)
      alert('עודכן ✅')
    } catch {
      // Fallback מקומי: עדכון במערך ושמירה ל־localStorage
      const next = anns.map((a) => (a.id === editingId ? { ...a, title: payload.title, body: payload.content } : a))
      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
      setEditingId(null)
      alert('עודכן (מקומית) ✅')
    }
  }

  return (
    <section className="card" id="anns">
      <div className="h2">הודעה מיוחדת חדשה</div>
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
        <input placeholder="כותרת" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea placeholder="תוכן" value={body} onChange={(e) => setBody(e.target.value)} style={{ minHeight: 110 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={saveNew} disabled={!canSaveAnn} className="btn" style={{ opacity: canSaveAnn ? 1 : 0.6 }}>
            שמור הודעה
          </button>
          <button
            onClick={() => {
              if (window.confirm('למחוק את כל ההודעות?')) {
                setAnns([])
                save(LS.ANNS, [])
              }
            }}
            className="btn btn--secondary"
          >
            נקה הכול
          </button>
        </div>
      </div>

      <div className="h2" style={{ marginTop: 16 }}>
        הודעות מיוחדות קיימות
      </div>
      {anns.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין הודעות.</p>
      ) : (
        <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 8 }}>
          {anns.map((a) => {
            const isEditing = editingId === a.id
            return (
              <li key={a.id} style={{ display: 'grid', gap: 6 }}>
                {isEditing ? (
                  <>
                    <div style={{ display: 'grid', gap: 6 }}>
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                      <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} style={{ minHeight: 90 }} />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={saveEdit} disabled={!canSaveEdit} className="btn" style={{ opacity: canSaveEdit ? 1 : 0.6 }}>
                        שמור
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null)
                        }}
                        className="btn btn--secondary"
                      >
                        בטל
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <b>{a.title}</b> <span style={{ color: '#666', fontSize: 12 }}>({new Date(a.createdAt).toLocaleString('he-IL')})</span>
                    </div>
                    <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{a.body}</pre>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => {
                          setEditingId(a.id)
                          setEditTitle(a.title)
                          setEditBody(a.body)
                        }}
                        className="btn"
                      >
                        עריכה
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const res = await fetch(`/api/announcements?id=${encodeURIComponent(a.id)}`, { method: 'DELETE' })
                            if (!res.ok) throw new Error('bad')
                            const next = anns.filter((x) => x.id !== a.id)
                            setAnns(next)
                            window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
                          } catch {
                            alert('מחיקה נכשלה')
                          }
                        }}
                        className="btn btn--danger"
                      >
                        מחיקה
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
