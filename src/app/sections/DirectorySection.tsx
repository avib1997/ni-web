// file: src/app/sections/DirectorySection.tsx
'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { UserIcon as User } from '@heroicons/react/24/solid'

type DirectoryItem = {
  id: string
  name?: string
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  address?: string
  notes?: string
  order?: number
}

const LS_DIR_PING = 'directoryPing'
const LS_DIR_OK = 'dirCodeOk' // שומר שהקוד אומת
const LS_DIR_UNTIL = 'dirAuthUntil'

function splitFullName(full?: string) {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const parts = s.split(' ')
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  const lastName = parts.pop() as string
  return { firstName: parts.join(' '), lastName }
}
function normalize(p: DirectoryItem): DirectoryItem {
  let { firstName = '', lastName = '' } = p
  if (!firstName && !lastName && p.name) ({ firstName, lastName } = splitFullName(p.name))
  const name = [firstName, lastName].filter(Boolean).join(' ')
  return { ...p, firstName, lastName, name }
}
function comparePeople(a: DirectoryItem, b: DirectoryItem) {
  const coll = new Intl.Collator('he', { sensitivity: 'base' })
  const byLast = coll.compare(a.lastName || '', b.lastName || '')
  if (byLast) return byLast
  return coll.compare(a.firstName || '', b.firstName || '')
}

export default function DirectorySection() {
  const [items, setItems] = useState<DirectoryItem[]>([])
  const [q, setQ] = useState('')
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [authorized, setAuthorized] = useState<boolean>(() => {
    try {
      const until = Number(localStorage.getItem(LS_DIR_UNTIL) || '0')
      return until > Date.now()
    } catch {
      return false
    }
  })
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [showNotice, setShowNotice] = useState(false)
  const [remaining, setRemaining] = useState<number>(0)

  // 1) טוען אלפון אחרי שיש קוקי
  const fetchDirectory = useCallback(async () => {
    try {
      setLoading(true)
      setErr('')
      const res = await fetch('/api/directory', {
        cache: 'no-store',
        credentials: 'include' // חשוב
      })
      if (res.status === 401) {
        setAuthorized(false)
        setItems([])
        setCode('') // ← איפוס השדה
        setErr('נדרש קוד קהילה או מספר טלפון שמופיע באלפון')
        try {
          localStorage.removeItem(LS_DIR_UNTIL)
          localStorage.removeItem(LS_DIR_OK)
        } catch {}
        return
      }
      if (!res.ok) throw new Error('bad')
      const data = (await res.json()) as { items?: DirectoryItem[] }
      const arr = (Array.isArray(data.items) ? data.items : []).map(normalize).sort(comparePeople)
      setItems(arr)
      setAuthorized(true)
      try {
        localStorage.setItem(LS_DIR_OK, '1')
      } catch {}
    } catch {
      setItems([])
      setErr('שגיאה בטעינת האלפון')
    } finally {
      setLoading(false)
    }
  }, [])

  const extendAuth = () => {
    try {
      localStorage.setItem(LS_DIR_UNTIL, String(Date.now() + 10 * 60 * 1000))
    } catch {}
  }

  // 2) שליחת קוד – POST שמנפיק קוקי ואז טוען
  const submitCode = async () => {
    if (!code.trim()) {
      setErr('יש להזין קוד קהילה או מספר טלפון שמופיע באלפון')
      return
    }
    setLoading(true)
    setErr('')
    const res = await fetch('/api/directory/auth', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: code.trim() }),
      credentials: 'include' // חשוב
    })
    if (!res.ok) {
      setErr('קוד קהילה או מספר טלפון לא מזוהים')
      setAuthorized(false)
      setCode('') // ← איפוס השדה
      try {
        localStorage.removeItem(LS_DIR_UNTIL)
        localStorage.removeItem(LS_DIR_OK)
      } catch {}
      setLoading(false)
      return
    }
    if (res.status === 401) {
      setAuthorized(false)
      setItems([])
      setCode('') // ← איפוס השדה
      try {
        localStorage.removeItem(LS_DIR_UNTIL)
        localStorage.removeItem(LS_DIR_OK)
      } catch {}
      setErr('נדרש קוד קהילה או מספר טלפון שמופיע באלפון')
      return
    }
    setAuthorized(true)
    extendAuth()
    setCode('') // ← איפוס אחרי אימות מוצלח
    await fetchDirectory()
    setLoading(false)
    // setTimeout(() => {
    //   alert('💡 הכניסה אושרה — הגישה לאלפון תישאר זמינה כ-10 דקות בלבד, לאחר מכן תתבקש להזין שוב קוד קהילה.')
    // }, 300)
    setNotice('💡 הכניסה אושרה — הגישה תישאר זמינה כ-10 דקות בלבד, לאחר מכן תידרש הזדהות מחדש.')
    setShowNotice(true)

    // נעלם באלגנטיות: מחכים לסיום האנימציה לפני ניקוי הטקסט
    setTimeout(() => setShowNotice(false), 7000) // שהייה על המסך
    setTimeout(() => setNotice(''), 5000 + 400)
  }

  useEffect(() => {
    const updateRemaining = () => {
      try {
        const until = Number(localStorage.getItem(LS_DIR_UNTIL) || '0')
        if (!until) {
          setRemaining(0)
          return
        }
        const diff = until - Date.now()
        if (diff <= 0) {
          setRemaining(0)
          if (authorized) {
            setAuthorized(false)
            setItems([])
            setCode('') // ← איפוס השדה בעת פקיעה
            try {
              localStorage.removeItem(LS_DIR_UNTIL)
              localStorage.removeItem(LS_DIR_OK)
            } catch {}
          }
        } else {
          setRemaining(Math.ceil(diff / 60000))
        }
      } catch {
        setRemaining(0)
      }
    }

    updateRemaining()
    const t = setInterval(updateRemaining, 60000) // כל דקה
    return () => clearInterval(t)
  }, [authorized])

  useEffect(() => {
    if (authorized) fetchDirectory() // כבר מאושר מה-LS, נטען בלי לשלוח קוד (ה-cookie עשוי להספיק)
    const onStorage = (e: StorageEvent) => e.key === LS_DIR_PING && authorized && fetchDirectory()
    const onVis = () => !document.hidden && authorized && fetchDirectory()
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [authorized, fetchDirectory])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return items
    return items.filter((x) => [x.firstName, x.lastName, x.name, x.phone, x.email, x.address, x.notes].map((v) => (v || '').toLowerCase()).some((v) => v.includes(s)))
  }, [items, q])

  if (!authorized) {
    return (
      <section className="card" id="directory" style={{ marginTop: 16 }}>
        <div className="h2">📖 אלפון — גישה לחברי הקהילה</div>
        <p style={{ marginTop: 0, color: '#bdbdbd', fontSize: '1.5rem', justifySelf: 'center' }}>
          לצפייה באלפון יש להזין <b>קוד קהילה</b> או <b>מספר טלפון שמופיע באלפון</b>.
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="קוד קהילה או מספר טלפון שמופיע באלפון…"
            inputMode="tel"
            aria-label="קוד קהילה או מספר טלפון"
            autoComplete="one-time-code tel"
            style={{ flex: 1, borderRadius: 12, padding: '0.5rem 0.75rem', fontSize: '1.3rem' }}
            onKeyDown={(e) => e.key === 'Enter' && submitCode()}
          />
          <button type="button" className="btn btn--accent" onClick={submitCode} disabled={loading}>
            כניסה
          </button>
        </div>
        <small style={{ color: '#9a9a9a', display: 'block', marginTop: 6, fontSize: '1.1rem' }}>אפשר להקליד את מספר הטלפון שלך כפי שמופיע באלפון (בכל פורמט: ‎05… או ‎9725…)</small>
        {err && <div style={{ color: '#ff9e9e', marginTop: 8, fontSize: '1.1rem' }}>{err}</div>}
        <small style={{ color: '#8c8c8c', display: 'block', marginTop: 1, fontSize: '1.1rem' }}>
          נתקלתם בקושי? פנו לגבאי לקבלת קוד: <a href="mailto:a580796092@gmail.com">a580796092@gmail.com</a>
        </small>
      </section>
    )
  }

  return (
    <section className="card" id="directory" style={{ marginTop: 16 }}>
      <div className="h2">📖 אלפון — אנשי הקהילה</div>
      <small
        style={{
          display: 'block',
          marginTop: '-4px',
          marginBottom: '12px',
          color: authorized ? '#b0f5b0' : '#ff9e9e',
          fontSize: '0.6rem'
        }}
      >
        {authorized
          ? remaining > 0
            ? `⏳ הגישה פעילה — בעוד ${remaining} דק׳ תידרש הזדהות מחדש`
            : 'פג תוקף ההרשאה — תידרש הזדהות מחדש'
          : '🔒 אין גישה — יש להזין קוד קהילה או מספר טלפון שמופיע באלפון'}
      </small>
      {notice && <div className={`ni-toast ${showNotice ? 'in' : 'out'}`}>{notice}</div>}

      <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="חיפוש לפי שם, טלפון, כתובת או אימייל…"
            style={{ width: '100%', paddingInlineEnd: '8.5rem', borderRadius: '25px' }}
            aria-label="חיפוש באלפון"
          />

          {/* מקבץ כפתורים צף */}
          <div className="dir-actions-bar">
            <button type="button" className="btn-ghost" onClick={fetchDirectory} disabled={loading} aria-label="רענון" title="רענון">
              {loading ? 'טוען…' : 'רענון'}
            </button>

            {q && (
              <button type="button" className="btn-ghost danger" onClick={() => setQ('')} aria-label="נקה חיפוש" title="ניקוי חיפוש">
                ניקוי
              </button>
            )}
          </div>
        </div>

        <small style={{ color: '#777' }}>{loading ? 'טוען…' : `נמצאו ${filtered.length} רשומות`}</small>
      </div>

      {filtered.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין רשומות להצגה.</p>
      ) : (
        <ul className="dir-grid">
          {filtered.map((p) => (
            <li key={p.id} className="dir-card">
              <User className="dir-ico" strokeWidth={1.5} aria-hidden />
              <div className="dir-main">
                <div className="dir-name">{[p.firstName, p.lastName].filter(Boolean).join(' ') || p.name || p.phone || p.email || '—'}</div>

                {p.phone && (
                  <div className="dir-line">
                    <a href={`tel:${p.phone.replace(/\s+/g, '')}`}>{p.phone}</a>
                  </div>
                )}
                {p.email && (
                  <div className="dir-line">
                    <a href={`mailto:${p.email}`}>{p.email}</a>
                  </div>
                )}
                {p.address && <div className="dir-line">{p.address}</div>}
                {p.notes && <div className="dir-notes">{p.notes}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .dir-actions-bar {
          position: absolute;
          top: 50%;
          inset-inline-end: clamp(0.75rem, 1.5vw, 0.9rem); /* היה 0.5rem → ×1.5 */
          transform: translateY(-50%);
          display: flex;
          gap: clamp(0.56rem, 1.6vw, 0.7rem); /* היה 6px → ×1.5 */
        }

        .btn-ghost {
          padding: clamp(0.56rem, 1.4vw, 0.7rem) clamp(0.94rem, 2.2vw, 1.1rem); /* היה 6px 10px → ×1.5 */
          border-radius: clamp(1.75rem, 3vw, 2rem); /* היה 20px → ×1.5 */
          border: 1px solid rgba(0, 0, 0, 0.2);
          background: rgba(0, 0, 0, 0.35);
          color: #fff;
          font-weight: 700;
          font-size: clamp(1.05rem, 1.4vw, 1.15rem); /* היה 0.9rem → ×1.5 */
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

        .ni-toast {
          position: fixed;
          bottom: clamp(3rem, 6vw, 3.5rem); /* היה 2rem → ×1.5 */
          left: 50%;
          transform: translateX(-50%);
          background: rgba(40, 40, 40, 0.92);
          color: #fff;
          padding: clamp(0.94rem, 2vw, 1.1rem) clamp(1.9rem, 4vw, 2.2rem); /* היה 10px 20px → ×1.5 */
          border-radius: clamp(1.75rem, 3vw, 2rem); /* היה 20px → ×1.5 */
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
          font-size: clamp(1.1rem, 1.6vw, 1.25rem); /* היה 0.95rem → ×1.5 */
          z-index: 1000;
          opacity: 0;
          transition: opacity 0.4s ease, transform 0.4s ease;
          pointer-events: none;
        }

        .ni-toast.in {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        .ni-toast.out {
          opacity: 0;
          transform: translateX(-50%) translateY(clamp(0.56rem, 1.6vw, 0.7rem)); /* היה 6px → ×1.5 */
        }

        .dir-grid {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: clamp(1.5rem, 3vw, 1.75rem); /* היה 16px → ×1.5 */
          grid-template-columns: repeat(1, minmax(0, 1fr));
        }

        @media (min-width: 640px) {
          .dir-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 980px) {
          .dir-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .dir-card {
          display: flex;
          align-items: flex-start;
          gap: clamp(1.1rem, 2.4vw, 1.25rem); /* היה 12px → ×1.5 */
          padding: clamp(1.3rem, 2.6vw, 1.5rem); /* היה 14px → ×1.5 */
          border-radius: clamp(1.3rem, 2.6vw, 1.5rem); /* היה 14px → ×1.5 */
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.06));
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 6px 14px rgba(0, 0, 0, 0.35);
        }

        :global(.dir-ico) {
          width: 42px !important; /* היה 28px → ×1.5 */
          height: 42px !important;
          display: block !important;
          flex: 0 0 42px !important;
          margin-top: 3px; /* היה 2px → ×1.5 */
          color: #fff;
          background: transparent !important;
        }

        :global(#directory .dir-card svg) {
          width: 42px !important;
          height: 42px !important;
        }

        :global(.dir-avatar) {
          display: none !important;
        }

        .dir-main {
          display: flex;
          flex-direction: column;
          gap: clamp(0.56rem, 1.6vw, 0.7rem); /* היה 6px → ×1.5 */
          min-width: 0;
        }

        .dir-name {
          margin: 0 0 clamp(0.56rem, 1.4vw, 0.7rem); /* היה 4px → ×1.5 */
          font-weight: 800;
          font-size: clamp(1.8rem, 2vw, 2rem); /* היה 20px → ×1.5 */
        }

        .dir-line {
          display: flex;
          align-items: center;
          gap: clamp(0.75rem, 1.8vw, 0.9rem); /* היה 8px → ×1.5 */
          color: #ddd;
          font-size: clamp(1.05rem, 1.4vw, 1.15rem);
        }

        .dir-notes {
          color: #b6b6b6;
          white-space: pre-wrap;
          margin-top: clamp(0.75rem, 1.8vw, 0.9rem); /* היה 6px → ×1.5 */
          font-size: clamp(1rem, 1.4vw, 1.1rem);
          line-height: 1.6;
        }
      `}</style>
    </section>
  )
}
