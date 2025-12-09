'use client'
import { useEffect, useMemo, useState } from 'react'
import type { CommunityItem, CommunityCategory } from '../types'
import { createPortal } from 'react-dom'

type Form = Omit<CommunityItem, 'id' | 'updatedAt'> & { id?: string }

const emptyForm: Form = {
  title: '',
  category: 'GEMACH',
  area: '',
  description: '',
  hours: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  tags: [],
  isActive: true
}

export default function CommunityAdmin() {
  const [items, setItems] = useState<CommunityItem[]>([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<CommunityCategory | ''>('')
  const [area, setArea] = useState('')
  const [form, setForm] = useState<Form>(emptyForm)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('admin-modal-open', open)
    return () => document.body.classList.remove('admin-modal-open')
  }, [open])

  function load() {
    const url = new URL('/api/community', window.location.origin)
    if (q.trim()) url.searchParams.set('q', q.trim())
    if (category) url.searchParams.set('category', category)
    if (area.trim()) url.searchParams.set('area', area.trim())
    fetch(url.toString(), { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]))
  }
  useEffect(load, [q, category, area])

  const areas = useMemo(() => Array.from(new Set(items.map((i) => i.area))).sort(), [items])

  function startNew() {
    setForm(emptyForm)
    setOpen(true)
  }
  function startEdit(it: CommunityItem) {
    setForm({
      id: it.id,
      title: it.title,
      category: it.category,
      area: it.area,
      description: it.description || '',
      hours: it.hours || '',
      phone: it.phone || '',
      whatsapp: it.whatsapp || '',
      email: it.email || '',
      address: it.address || '',
      tags: it.tags || [],
      isActive: it.isActive
    })
    setOpen(true)
  }
  async function save() {
    const payload = { ...form, tags: (form.tags || []).filter(Boolean) }
    const res = await fetch(form.id ? `/api/community/${form.id}` : '/api/community', {
      method: form.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) {
      alert('שמירה נכשלה')
      return
    }
    setOpen(false)
    setForm(emptyForm)
    load()
  }
  async function del(id: string) {
    if (!confirm('למחוק?')) return
    const r = await fetch(`/api/community/${id}`, { method: 'DELETE' })
    if (!r.ok) {
      alert('מחיקה נכשלה')
      return
    }
    load()
  }

  return (
    <section id="community-admin" className="card">
      <div className="h2">ניהול מידע קהילתי</div>

      <div className="filters">
        <input placeholder="חיפוש" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value as CommunityCategory | '')}>
          <option value="">כל הקטגוריות</option>
          <option value="GEMACH">גמ״ח</option>
          <option value="EZRAT_AHIM">נציג עזרת אחים</option>
          <option value="TRANSPORT">תחבורה קהילתית</option>
          <option value="LIBRARY">השאלת ספרים</option>
          <option value="OTHER">אחר</option>
        </select>
        <select value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">כל האזורים</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <button className="btn btn--accent" onClick={startNew}>
          חדש
        </button>
      </div>

      <table className="adm-table">
        <thead>
          <tr>
            <th>שם</th>
            <th>קטגוריה</th>
            <th>אזור</th>
            <th>טלפון</th>
            <th>סטטוס</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td>{it.title}</td>
              <td>{labelCat(it.category)}</td>
              <td>{it.area}</td>
              <td>{it.phone || '-'}</td>
              <td>{it.isActive ? 'פעיל' : 'מוסתר'}</td>
              <td className="actions">
                <button className="btn btn--secondary" onClick={() => startEdit(it)}>
                  עריכה
                </button>
                <button className="btn btn--danger" onClick={() => del(it.id)}>
                  מחיקה
                </button>
              </td>
            </tr>
          ))}
          {!items.length && (
            <tr>
              <td colSpan={6} style={{ opacity: 0.7 }}>
                אין נתונים
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {open &&
        typeof window !== 'undefined' &&
        createPortal(
          <div className="admin-modal-backdrop" onClick={() => setOpen(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <div className="h2">{form.id ? 'עריכת פריט' : 'פריט חדש'}</div>
              <form
                className="admin-modal__grid"
                onSubmit={(e) => {
                  e.preventDefault()
                  save()
                }}
              >
                <label>שם</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                <label>קטגוריה</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CommunityCategory })}>
                  <option value="GEMACH">גמ״ח</option>
                  <option value="EZRAT_AHIM">נציג עזרת אחים</option>
                  <option value="TRANSPORT">תחבורה קהילתית</option>
                  <option value="LIBRARY">השאלת ספרים</option>
                  <option value="OTHER">אחר</option>
                </select>
                <label>אזור</label>
                <input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} required />
                <label>טלפון</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <label>אימייל</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <label>שעות</label>
                <input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
                <label>תיאור</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <label>תגיות</label>
                <input
                  placeholder="מופרדות בפסיק"
                  value={(form.tags || []).join(', ')}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tags: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                />
                <label>סטטוס</label>
                <select value={form.isActive ? '1' : '0'} onChange={(e) => setForm({ ...form, isActive: e.target.value === '1' })}>
                  <option value="1">פעיל</option>
                  <option value="0">מוסתר</option>
                </select>
                <div className="admin-modal__actions">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setOpen(false)
                      setForm(emptyForm)
                    }}
                  >
                    ביטול
                  </button>
                  <button type="submit" className="btn btn--accent">
                    שמירה
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </section>
  )
}

function labelCat(c: CommunityCategory) {
  switch (c) {
    case 'GEMACH':
      return 'גמ״ח'
    case 'EZRAT_AHIM':
      return 'נציג עזרת אחים'
    case 'TRANSPORT':
      return 'תחבורה קהילתית'
    case 'LIBRARY':
      return 'השאלת ספרים'
    default:
      return 'אחר'
  }
}
