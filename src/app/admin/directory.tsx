// src/app/admin/directory.tsx
'use client'

import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { UserIcon as User } from '@heroicons/react/24/solid'

type DirectoryItem = {
  id: string
  /** תאימות לאחור */
  name?: string
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  address?: string
  notes?: string
  order?: number
}

function splitFullName(full?: string): { firstName: string; lastName: string } {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const parts = s.split(' ')
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  const lastName = parts.pop() as string
  return { firstName: parts.join(' '), lastName }
}

function normalizeItem(p: DirectoryItem): DirectoryItem {
  let { firstName = '', lastName = '' } = p
  if (!firstName && !lastName && p.name) {
    const s = splitFullName(p.name)
    firstName = s.firstName
    lastName = s.lastName
  }
  const name = [firstName, lastName].filter(Boolean).join(' ')
  return { ...p, firstName, lastName, name }
}

// const LABELS = {
//   firstName: 'שם פרטי',
//   lastName: 'שם משפחה',
//   phone: 'טלפון',
//   email: 'אימייל',
//   address: 'כתובת',
//   notes: 'הערות'
// }

export default function DirectoryAdmin() {
  const [ready, setReady] = useState(false)
  const [items, setItems] = useState<DirectoryItem[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const firstLoadRef = useRef(true)
  // state
  const [editOpen, setEditOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [draft, setDraft] = useState<DirectoryItem | null>(null)
  const scrollYRef = useRef(0)
  // למעלה בקומפוננטה (ליד שאר ה-refs)
  const firstInputRef = useRef<HTMLInputElement | null>(null)
  const [dirQuery, setDirQuery] = useState('')
  const [reloading, setReloading] = useState(false)

  const filteredItems = useMemo(() => {
    const q = dirQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter((x) => [x.firstName, x.lastName, x.name, x.phone, x.email, x.address, x.notes].map((v) => (v || '').toLowerCase()).some((v) => v.includes(q)))
  }, [items, dirQuery])

  function lockScroll() {
    scrollYRef.current = window.scrollY || window.pageYOffset || 0
    const sbw = window.innerWidth - document.documentElement.clientWidth // scrollbar width
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollYRef.current}px`
    document.body.style.width = '100%'
    if (sbw > 0) document.body.style.paddingRight = `${sbw}px` // מונע קפיצה רוחבית
    document.body.classList.add('admin-modal-open')
  }

  function unlockScroll() {
    // מבטלים החלקה רגעית כדי להחזיר פיקס
    document.documentElement.classList.add('no-smooth')
    const y = Math.abs(parseInt(document.body.style.top || '0', 10)) || scrollYRef.current

    document.body.classList.remove('admin-modal-open')
    document.body.style.position = ''
    document.body.style.top = ''
    document.body.style.width = ''
    document.body.style.paddingRight = ''

    window.scrollTo(0, y)
    // מחזירים את ה-smooth אחרי הטיק הבא
    setTimeout(() => document.documentElement.classList.remove('no-smooth'), 0)
  }

  function openEdit(id: string) {
    const it = items.find((x) => x.id === id)
    if (!it) return
    setDraft({ ...it })
    setEditId(id)
    lockScroll()
    setEditOpen(true)
    setTimeout(() => firstInputRef.current?.focus(), 0)
  }

  function closeEdit() {
    setEditOpen(false)
    setEditId(null)
    setDraft(null)
    unlockScroll()
  }

  async function saveEdit() {
    if (!editId || !draft) return
    updateItem(editId, draft)
    closeEdit()
  }

  const reload = useCallback(async () => {
    try {
      setReloading(true)
      setError('')
      const res = await fetch('/api/directory', {
        cache: 'no-store',
        credentials: 'include',
        headers: { 'x-ni-admin': '1' }
      })
      if (!res.ok) throw new Error('load failed')
      const data = (await res.json()) as { items?: DirectoryItem[] }
      const arr = (data.items ?? []).map(normalizeItem).sort(comparePeople)
      setItems(arr)
    } catch {
      setError('שגיאה בטעינת האילפון')
    } finally {
      setReloading(false)
    }
  }, [])

  // --- LOAD ---
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setError('')
        const res = await fetch('/api/directory', {
          cache: 'no-store',
          credentials: 'include',
          headers: { 'x-ni-admin': '1' }
        })
        if (!res.ok) throw new Error('load failed')
        const data = (await res.json()) as { items?: DirectoryItem[] }
        const arr = (data.items ?? []).map(normalizeItem).sort(comparePeople)
        if (!cancelled) setItems(arr)
      } catch {
        if (!cancelled) setError('שגיאה בטעינת האילפון')
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // --- SAVE (debounced) ---
  const persist = useCallback(async (payload: DirectoryItem[]) => {
    const toSave = payload.map((x, i) => ({ ...x, phone: (x.phone || '').replace(/\D/g, '') || undefined, order: i + 1 }))

    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/directory', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-replace': '1',
          'x-ni-admin': '1'
        },
        body: JSON.stringify({ items: toSave })
      })
      if (!res.ok) {
        let msg = ''
        try {
          const j = await res.json()
          msg = `${j.error || ''} ${j.message || ''}`.trim()
        } catch {
          msg = await res.text()
        }
        throw new Error(`${res.status} ${msg}`)
      }
      const PING_KEY = 'directoryPing'
      const pingVal = String(Date.now())
      localStorage.setItem(PING_KEY, pingVal)
      window.dispatchEvent(new StorageEvent('storage', { key: PING_KEY, newValue: pingVal }))
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'message' in e) {
        setError(`שגיאה בשמירה: ${(e as { message?: string }).message}`)
      } else {
        setError(`שגיאה בשמירה: ${String(e)}`)
      }
    } finally {
      setSaving(false)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    if (firstLoadRef.current) {
      firstLoadRef.current = false
      return
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      void persist(items)
    }, 700)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [items, persist, ready])

  // --- HELPERS ---
  const addItem = () => {
    const next: DirectoryItem = {
      id: crypto.randomUUID(),
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      address: '',
      notes: ''
    }
    setItems((prev) => [...prev, next])
  }

  const updateItem = (id: string, patch: Partial<DirectoryItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  const removeItem = (id: string) => {
    if (!confirm('למחוק רשומה זו?')) return
    const next = items.filter((x) => x.id !== id)
    next.forEach((x, i) => (x.order = i + 1))
    setItems(next)
  }

  //   const move = (id: string, dir: -1 | 1) => {
  //     const arr = items.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  //     const i = arr.findIndex((x) => x.id === id)
  //     if (i < 0) return
  //     const j = i + dir
  //     if (j < 0 || j >= arr.length) return
  //     const [it] = arr.splice(i, 1)
  //     arr.splice(j, 0, it)
  //     arr.forEach((x, k) => (x.order = k + 1))
  //     setItems(arr)
  //   }

  const canExport = useMemo(() => items.length > 0, [items])

  function exportCsv() {
    const header = ['firstName', 'lastName', 'phone', 'email', 'address', 'notes']
    const rows = items
      .slice()
      .sort(comparePeople)
      .map((r) => header.map((h) => (r[h as keyof DirectoryItem] ?? '') as string))
    const csv = [header.join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n')

    // ה-BOM ↓ גורם ל-Excel לזהות UTF-8 ולהציג עברית תקינה
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'directory.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function csvEscape(s: string) {
    const v = String(s ?? '')
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
  }

  function comparePeople(a: DirectoryItem, b: DirectoryItem) {
    const coll = new Intl.Collator('he', { sensitivity: 'base' })
    const byLast = coll.compare(a.lastName || '', b.lastName || '')
    if (byLast) return byLast
    return coll.compare(a.firstName || '', b.firstName || '')
  }

  if (!ready) return null

  return (
    <>
      <section className="card" id="directory">
        <div className="h2">📖 אילפון — אנשי הקהילה</div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <button type="button" className="btn" onClick={addItem}>
            הוסף רשומה
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => persist(items)} disabled={saving}>
            שמור כעת
          </button>
          <button type="button" className="btn btn--secondary" onClick={exportCsv} disabled={!canExport}>
            יצוא CSV
          </button>
          <span style={{ marginInlineStart: 'auto', color: '#777' }}>{saving ? 'שומר…' : 'שמירה אוטומטית פעילה'}</span>
        </div>

        {error ? <p style={{ color: '#b00', marginTop: 0 }}>{error}</p> : null}

        <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              value={dirQuery}
              onChange={(e) => setDirQuery(e.target.value)}
              placeholder="חיפוש לפי שם, טלפון, כתובת או אימייל…"
              style={{ width: '100%', paddingInlineEnd: '8.5rem', borderRadius: '25px' }}
              aria-label="חיפוש באלפון"
            />

            <div className="dir-actions-bar">
              <button type="button" className="btn-ghost" onClick={reload} disabled={reloading} aria-label="רענון" title="רענון">
                {reloading ? 'טוען…' : 'רענון'}
              </button>

              {dirQuery && (
                <button type="button" className="btn-ghost danger" onClick={() => setDirQuery('')} aria-label="נקה חיפוש" title="ניקוי חיפוש">
                  ניקוי
                </button>
              )}
            </div>
          </div>

          <small style={{ color: '#777' }}>נמצאו {filteredItems.length} רשומות</small>
        </div>

        {filteredItems.length === 0 ? (
          dirQuery.trim() ? (
            <p style={{ margin: 0, color: '#666' }}>אין תוצאות לחיפוש.</p>
          ) : (
            <p style={{ margin: 0, color: '#666' }}>אין רשומות עדיין. לחץ “הוסף רשומה”.</p>
          )
        ) : (
          <ul className="dir-grid">
            {filteredItems
              .slice()
              .sort(comparePeople)
              .map((p) => (
                <li key={p.id} data-id={p.id} className="dir-card dir-card--admin">
                  {/* אייקון כמו בדף הראשי */}
                  <User className="dir-ico" strokeWidth={1.5} aria-hidden />
                  <div className="dir-main">
                    <div className="dir-name">{[p.firstName, p.lastName].filter(Boolean).join(' ') || p.name || '—'}</div>

                    {p.phone ? (
                      <div className="dir-line">
                        <a href={`tel:${String(p.phone || '').replace(/\D/g, '')}`}>{p.phone}</a>{' '}
                      </div>
                    ) : null}

                    {p.email ? (
                      <div className="dir-line">
                        <a href={`mailto:${p.email}`}>{p.email}</a>
                      </div>
                    ) : null}

                    {p.address ? <div className="dir-line">{p.address}</div> : null}

                    {p.notes ? <div className="dir-notes">{p.notes}</div> : null}

                    <div className="dir-actions">
                      <button type="button" className="icon-btn icon-btn--edit" title="עריכה" aria-label="עריכה" onClick={() => openEdit(p.id)}>
                        {/* עיפרון */}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                        </svg>
                      </button>

                      <button type="button" className="icon-btn icon-btn--delete" title="מחיקה" aria-label="מחיקה" onClick={() => removeItem(p.id)}>
                        {/* פח */}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        )}
        <style jsx>{`
          .dir-actions-bar {
            position: absolute;
            top: 50%;
            inset-inline-end: 0.5rem;
            transform: translateY(-50%);
            display: flex;
            gap: 6px;
          }
          .btn-ghost {
            padding: 6px 10px;
            border-radius: 20px;
            border: 1px solid rgba(0, 0, 0, 0.2);
            background: rgba(0, 0, 0, 0.35);
            color: #fff;
            font-weight: 700;
            font-size: 0.9rem;
            line-height: 1;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
            transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
          }
          .btn-ghost:hover {
            transform: translateY(-1px);
            background: rgba(0, 0, 0, 0.5);
            border-color: rgba(0, 0, 0, 0.35);
          }
          .btn-ghost:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
          .btn-ghost.danger {
            border-color: #a22;
            background: rgba(160, 0, 0, 0.45);
          }
          .btn-ghost.danger:hover {
            background: rgba(160, 0, 0, 0.6);
          }
        `}</style>
      </section>

      {editOpen && draft
        ? createPortal(
            <div className="admin-modal-backdrop" onClick={closeEdit}>
              <div
                role="dialog"
                aria-modal="true"
                className={`admin-modal ${editOpen ? 'admin-modal--open' : ''}`}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.key === 'Escape' && closeEdit()}
              >
                <div className="h2" style={{ marginBottom: 10 }}>
                  עריכת איש קשר
                </div>
                <div className="admin-modal__grid">
                  <label>שם פרטי</label>
                  <input ref={firstInputRef} value={draft.firstName ?? ''} onChange={(e) => setDraft({ ...draft, firstName: e.target.value })} />
                  <label>שם משפחה</label>
                  <input value={draft.lastName ?? ''} onChange={(e) => setDraft({ ...draft, lastName: e.target.value })} />
                  <label>טלפון</label>
                  <input value={draft.phone ?? ''} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
                  <label>אימייל</label>
                  <input value={draft.email ?? ''} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  <label>כתובת</label>
                  <input value={draft.address ?? ''} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
                  <label>הערות</label>
                  <input value={draft.notes ?? ''} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
                </div>
                <div className="admin-modal__actions">
                  <button type="button" className="btn btn--secondary" onClick={closeEdit}>
                    ביטול
                  </button>
                  <button type="button" className="btn btn--accent" onClick={saveEdit}>
                    שמור
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  )
}
