// File: src/app/admin/sections/quicklinks-admin.tsx
'use client'
import { useEffect, useState } from 'react'
import { DEFAULT_QUICK, LS } from '../types'

type QuickLink = { id: string; title: string; href: string }

export default function QuickLinksAdmin() {
  const [qLinks, setQLinks] = useState<QuickLink[]>([])
  const [qTitle, setQTitle] = useState('')
  const [qHref, setQHref] = useState('')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LS.QUICK)
      setQLinks(raw ? (JSON.parse(raw) as QuickLink[]) : DEFAULT_QUICK)
    } catch {
      setQLinks(DEFAULT_QUICK)
    }
  }, [])

  function saveQuickLinks(next: QuickLink[]) {
    const s = JSON.stringify(next)
    window.localStorage.setItem(LS.QUICK, s)
    window.dispatchEvent(new StorageEvent('storage', { key: LS.QUICK, newValue: s }))
  }
  function addQuick() {
    if (!qTitle.trim() || !qHref.trim()) return
    const item: QuickLink = { id: crypto.randomUUID(), title: qTitle.trim(), href: qHref.trim() }
    const next = [...qLinks, item]
    setQLinks(next)
    saveQuickLinks(next)
    setQTitle('')
    setQHref('')
  }
  function removeQuick(id: string) {
    const next = qLinks.filter((x) => x.id !== id)
    setQLinks(next)
    saveQuickLinks(next)
  }

  return (
    <section className="card" id="quick-admin" style={{ marginTop: 16 }}>
      <div className="h2">קישורים חשובים</div>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: '120px 1fr', alignItems: 'center', marginTop: 8 }}>
        <label>שם קישור</label>
        <input value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="למשל: לחץ כאן לתרומות" />
        <label>כתובת (URL)</label>
        <input value={qHref} onChange={(e) => setQHref(e.target.value)} placeholder="https://..." />
      </div>
      <div style={{ marginTop: 8 }}>
        <button className="btn" onClick={addQuick} disabled={!qTitle.trim() || !qHref.trim()}>
          הוסף קישור
        </button>
      </div>

      {qLinks.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין קישורים עדיין.</p>
      ) : (
        <ul style={{ margin: '12px 0 0', paddingInlineStart: 18, display: 'grid', gap: 8 }}>
          {qLinks.map((l) => (
            <li key={l.id} style={{ display: 'grid', gap: 4 }}>
              <div>
                <b>{l.title}</b> <span style={{ color: '#666', fontSize: 12 }}>{l.href}</span>
              </div>
              <div>
                <button className="btn btn--danger" onClick={() => removeQuick(l.id)}>
                  מחיקה
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
