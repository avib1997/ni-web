// File: src/app/admin/sections/announcements-admin.tsx
'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { Announcement, LS, load, save } from '../types'

const Editor = dynamic(
  async () => {
    const mod = await import('@tinymce/tinymce-react')
    return mod.Editor
  },
  { ssr: false }
)

type AnnouncementPayload = {
  id?: string
  title: string
  content: string
}

function HtmlPreview({ html }: { html: string }) {
  return (
    <div
      style={{
        direction: 'rtl',
        textAlign: 'center',
        lineHeight: 1.9,
        whiteSpace: 'normal'
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function RichEditor({ value, onChange, minHeight = 320 }: { value: string; onChange: (value: string) => void; minHeight?: number }) {
  return (
    <div dir="rtl">
      <Editor
        apiKey="w7xtv04xck3xiykaj018g8yz255oeljjckijpdirolw1tahz"
        value={value}
        onEditorChange={(content) => onChange(content)}
        init={{
          height: minHeight,
          menubar: false,
          branding: false,
          promotion: false,
          directionality: 'rtl',
          language: 'he_IL',
          plugins: ['anchor', 'autolink', 'charmap', 'codesample', 'emoticons', 'image', 'link', 'lists', 'media', 'searchreplace', 'table', 'visualblocks', 'wordcount'],
          toolbar:
            'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | formatpainter | alignright aligncenter alignleft alignjustify | lineheight | bullist numlist checklist | outdent indent | link image media table | charmap emoticons | removeformat | code visualblocks',
          block_formats: 'פסקה=p; כותרת 1=h1; כותרת 2=h2; כותרת 3=h3; כותרת 4=h4',
          font_family_formats:
            'Heebo=Heebo,sans-serif; Rubik=Rubik,sans-serif; Arial=arial,helvetica,sans-serif; David=David,serif; Times New Roman=times new roman,times,serif; Courier New=courier new,courier,monospace',
          font_size_formats: '10pt 12pt 14pt 16pt 18pt 20pt 24pt 30pt 36pt 48pt',
          line_height_formats: '1 1.15 1.5 1.75 2 2.5 3',
          browser_spellcheck: true,
          contextmenu: 'undo redo | bold italic underline | align | bullist numlist | link',
          toolbar_sticky: true,
          toolbar_sticky_offset: 0,
          resize: true,
          statusbar: true,
          content_style: `
            body {
              direction: rtl;
              text-align: center;
              font-family: Heebo, Arial, sans-serif;
              font-size: 18px;
              line-height: 1.9;
              color: #2a000b;
              background: #ffffff;
              margin: 14px;
            }

            p, h1, h2, h3, h4, h5, h6, div, li, ul, ol, blockquote {
              direction: rtl;
              text-align: center;
              margin: 0 0 0.9rem 0;
            }

            p:last-child,
            h1:last-child,
            h2:last-child,
            h3:last-child,
            h4:last-child,
            h5:last-child,
            h6:last-child,
            div:last-child,
            ul:last-child,
            ol:last-child,
            blockquote:last-child {
              margin-bottom: 0;
            }

            ul, ol {
              padding: 0;
              list-style-position: inside;
            }

            table {
              border-collapse: collapse;
              width: 100%;
            }

            table td, table th {
              border: 1px solid #d9d9d9;
              padding: 8px;
            }
          `
        }}
      />
    </div>
  )
}

export default function AnnouncementsAdmin() {
  const [anns, setAnns] = useState<Announcement[]>([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [ready, setReady] = useState(false)
  const [ok, setOk] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editBody, setEditBody] = useState('')

  const canSaveAnn = useMemo(() => title.trim().length > 0 && body.trim().length > 0, [title, body])

  const canSaveEdit = useMemo(() => editTitle.trim().length > 0 && editBody.trim().length > 0, [editTitle, editBody])

  useEffect(() => {
    setOk(typeof window !== 'undefined' && localStorage.getItem(LS.ADMIN_AUTH) === '1')
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready || !ok) return
    ;(async () => {
      try {
        const res = await fetch('/api/announcements', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad')
        setAnns(await res.json())
      } catch {
        setAnns(load(LS.ANNS, []))
      }
    })()
  }, [ready, ok])

  async function saveNew() {
    if (!canSaveAnn) return

    const payload: AnnouncementPayload = {
      title: title.trim(),
      content: body.trim()
    }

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
      const item: Announcement = {
        id: crypto.randomUUID(),
        title: payload.title,
        body: payload.content,
        createdAt: new Date().toISOString()
      }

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

    const payload: AnnouncementPayload = {
      id: editingId,
      title: editTitle.trim(),
      content: editBody.trim()
    }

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
      setEditTitle('')
      setEditBody('')
      alert('עודכן ✅')
    } catch {
      const next = anns.map((a) =>
        a.id === editingId ?
          {
            ...a,
            title: payload.title,
            body: payload.content
          }
        : a
      )

      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
      setEditingId(null)
      setEditTitle('')
      setEditBody('')
      alert('עודכן (מקומית) ✅')
    }
  }

  function startEdit(item: Announcement) {
    setEditingId(item.id)
    setEditTitle(item.title)
    setEditBody(item.body)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditTitle('')
    setEditBody('')
  }

  async function deleteAnnouncement(id: string) {
    try {
      const res = await fetch(`/api/announcements?id=${encodeURIComponent(id)}`, {
        method: 'DELETE'
      })

      if (!res.ok) throw new Error('bad')

      const next = anns.filter((x) => x.id !== id)
      setAnns(next)
      window.localStorage.setItem(LS.ANNS, JSON.stringify(next))
    } catch {
      alert('מחיקה נכשלה')
    }
  }

  function clearAll() {
    if (!window.confirm('למחוק את כל ההודעות?')) return
    setAnns([])
    save(LS.ANNS, [])
  }

  return (
    <section className="card" id="anns">
      <div className="h2">הודעה מיוחדת חדשה</div>

      <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
        <input placeholder="כותרת" value={title} onChange={(e) => setTitle(e.target.value)} />

        <RichEditor value={body} onChange={setBody} minHeight={360} />

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={saveNew} disabled={!canSaveAnn} className="btn" style={{ opacity: canSaveAnn ? 1 : 0.6 }}>
            שמור הודעה
          </button>

          <button onClick={clearAll} className="btn btn--secondary">
            נקה הכול
          </button>
        </div>
      </div>

      <div className="h2" style={{ marginTop: 16 }}>
        הודעות מיוחדות קיימות
      </div>

      {anns.length === 0 ?
        <p style={{ margin: 0, color: '#666' }}>אין הודעות.</p>
      : <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 12 }}>
          {anns.map((a) => {
            const isEditing = editingId === a.id

            return (
              <li key={a.id} style={{ display: 'grid', gap: 8 }}>
                {isEditing ?
                  <>
                    <div style={{ display: 'grid', gap: 8 }}>
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />

                      <RichEditor value={editBody} onChange={setEditBody} minHeight={320} />
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={saveEdit} disabled={!canSaveEdit} className="btn" style={{ opacity: canSaveEdit ? 1 : 0.6 }}>
                        שמור
                      </button>

                      <button onClick={cancelEdit} className="btn btn--secondary">
                        בטל
                      </button>
                    </div>
                  </>
                : <>
                    <div>
                      <b>{a.title}</b> <span style={{ color: '#666', fontSize: 12 }}>({new Date(a.createdAt).toLocaleString('he-IL')})</span>
                    </div>

                    <HtmlPreview html={a.body} />

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button onClick={() => startEdit(a)} className="btn">
                        עריכה
                      </button>

                      <button onClick={() => deleteAnnouncement(a.id)} className="btn btn--danger">
                        מחיקה
                      </button>
                    </div>
                  </>
                }
              </li>
            )
          })}
        </ul>
      }
    </section>
  )
}
