'use client'
import { useEffect, useState } from 'react'

type BizItem = {
  id: string
  title: string
  url: string // כתובת התמונה עצמה
  order?: number
}

export default function BizAdsAdmin() {
  const [items, setItems] = useState<BizItem[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>('')
  const [savedOk, setSavedOk] = useState(false)

  const [pickedThumb, setPickedThumb] = useState<Record<string, string>>({})
  const [uploadingThumbId, setUploadingThumbId] = useState<string | null>(null)
  const [uploadedThumbId, setUploadedThumbId] = useState<string | null>(null)

  // --- LOAD ---
  useEffect(() => {
    let cancel = false
    ;(async () => {
      try {
        const r = await fetch('/api/biz-ads', { cache: 'no-store' })
        const j = await r.json()
        if (!cancel && j.ok) {
          const arr = (j.items as BizItem[]).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          setItems(arr)
        }
      } catch {
        if (!cancel) setError('שגיאה בטעינה')
      }
    })()
    return () => {
      cancel = true
    }
  }, [])

  // --- SAVE ---
  async function saveNow(payload = items) {
    try {
      setSaving(true)
      setError('')
      const r = await fetch('/api/biz-ads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payload.map((x, i) => ({ ...x, order: i + 1 })) })
      })
      if (!r.ok) throw new Error(await r.text())
      setSavedOk(true)
      setTimeout(() => setSavedOk(false), 2000)
    } catch {
      setError('שגיאה בשמירה')
    } finally {
      setSaving(false)
    }
  }

  // --- ACTIONS ---
  const addItem = () => setItems((prev) => [...prev, { id: crypto.randomUUID(), title: '', url: '' }])
  const removeItem = (id: string) => setItems((prev) => prev.filter((x) => x.id !== id))
  const updateItem = (id: string, patch: Partial<BizItem>) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  // --- UPLOAD HELPERS (presign -> PUT) ---
  async function presign(ext: string, contentType: string, prefix = 'biz-ads-images') {
    const r = await fetch('/api/uploads/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ext, contentType, prefix })
    })
    const j = await r.json()
    if (!j.ok) throw new Error(j.error || 'presign failed')
    return j as { uploadUrl: string; publicUrl: string }
  }

  async function handleUpload(file: File, setUrl: (url: string) => void, prefix = 'biz-ads') {
    const ext = file.name.split('.').pop() || 'bin'
    const { uploadUrl, publicUrl } = await presign(ext, file.type || 'application/octet-stream', prefix)
    await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
    setUrl(publicUrl)
  }

  return (
    <section className="card biz-admin" id="biz-ads-admin">
      <div className="h2">🛍️ ניהול “עסקים בקהילה”</div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <button className="btn" onClick={addItem}>
          הוסף פריט
        </button>
        <button className="btn btn--secondary" onClick={() => saveNow()} disabled={saving}>
          {saving ? 'שומר…' : 'שמור כעת'}
        </button>
        {savedOk && <span style={{ color: '#8f8', fontWeight: 700 }}>✓ נשמר!</span>}
        {error && <span style={{ color: '#f88' }}>{error}</span>}
      </div>

      {items.length === 0 ? (
        <p style={{ margin: 0, color: '#888' }}>אין פריטים עדיין.</p>
      ) : (
        <ul className="biz-grid">
          {items.map((it) => (
            <li key={it.id} className="biz-card" style={{ display: 'grid', gap: 8 }}>
              <div className="biz-main">
                <label>כותרת</label>
                <input value={it.title} onChange={(e) => updateItem(it.id, { title: e.target.value })} placeholder="שם העסק / טקסט שיוצג" />

                <div className="biz-filebox" dir="rtl">
                  <input
                    id={`img-${it.id}`}
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.currentTarget.files?.[0]
                      if (!f) return
                      setPickedThumb((m) => ({ ...m, [it.id]: f.name }))
                      setUploadingThumbId(it.id)
                      setUploadedThumbId(null)
                      try {
                        await handleUpload(f, (url) => updateItem(it.id, { url }), 'biz-ads-images')
                        setUploadedThumbId(it.id)
                      } finally {
                        setUploadingThumbId(null)
                      }
                    }}
                  />
                  <label htmlFor={`img-${it.id}`} className="btn">
                    בחר תמונה
                  </label>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => {
                      setPickedThumb((m) => ({ ...m, [it.id]: 'לא נבחר קובץ' }))
                      updateItem(it.id, { url: '' })
                      const el = document.getElementById(`img-${it.id}`) as HTMLInputElement | null
                      if (el) el.value = ''
                    }}
                  >
                    ביטול
                  </button>

                  <span className={'biz-status ' + (uploadingThumbId === it.id ? 'is-progress' : uploadedThumbId === it.id ? 'is-ok' : it.url ? 'is-ok' : 'is-warn')}>
                    {uploadingThumbId === it.id ? 'מעלה…' : uploadedThumbId === it.id ? '✓ הועלתה' : it.url ? 'נשמרה' : 'חסרה תמונה'}
                  </span>

                  <span className="biz-filebox__name">{pickedThumb[it.id] || (it.url ? 'תמונה שמורה' : 'לא נבחר קובץ')}</span>
                </div>

                {it.url && (
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 360,
                      aspectRatio: '3 / 4',
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid #ddd',
                      background: '#111'
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.url} alt={it.title || 'תצוגה מקדימה'} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn btn--danger" onClick={() => removeItem(it.id)}>
                    מחק
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p style={{ color: '#777', fontSize: 12, marginTop: 10 }}>שמור — כדי לפרסם לדף הראשי.</p>

      <style jsx>{`
        .biz-admin :global(*) {
          box-sizing: border-box;
        }

        .biz-grid {
          list-style: none;
          margin: 0;
          padding: 0;
          gap: 16px;
          grid-template-columns: repeat(1, minmax(0, 1fr));
        }
        @media (min-width: 640px) {
          .biz-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 980px) {
          .biz-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .biz-card {
          position: relative;
          min-height: 200px;
          padding: 16px;
          padding-bottom: 46px;
          border-radius: 14px;
          background: var(--ni-surface, rgba(255, 255, 255, 0.06));
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15);
          display: flex;
          align-items: flex-start;
          gap: 16px;
          overflow: hidden;
        }

        .biz-main {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .biz-card label {
          font-weight: 700;
        }
        .biz-card input {
          padding: 10px;
          border-radius: 10px;
          border: 1px solid #ddd;
          font: inherit;
          color: #2a000b;
          background: #fff;
        }
        .biz-card input:focus {
          outline: 2px solid #ffd700;
          border-color: #d4a017;
        }

        .biz-filebox input[type='file'] {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
          border: 0;
        }

        .biz-filebox small {
          white-space: nowrap;
          align-self: center;
        }

        .biz-filebox {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 10px;
          margin: 8px 0;
          flex-wrap: wrap;
        }
        .biz-filebox__name {
          flex: 1 0 100%;
          text-align: center;
          color: #e9e2d0;
          background: rgba(255, 255, 255, 0.08);
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 15px;
          margin-top: 4px;
        }
        .biz-status {
          white-space: nowrap;
          font-weight: 700;
        }
        .biz-status.is-warn {
          color: #ffdf9a;
        }
        .biz-status.is-progress {
          color: #ffd700;
        }
        .biz-status.is-ok {
          color: #8f8;
        }
      `}</style>
    </section>
  )
}
