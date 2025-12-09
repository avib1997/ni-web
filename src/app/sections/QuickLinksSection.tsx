// File: src/app/sections/QuickLinksSection.tsx
'use client'
import { useEffect, useState } from 'react'

type QuickLink = {
  id: string
  title: string
  href?: string // תומך בשם הישן
  url?: string // ותומך בשם החדש
  order?: number
}

const DEFAULT_QUICK: QuickLink[] = [
  { id: 'd1', title: 'להו״ק נדרים ונדבות דרך נדרים פלוס לחץ כאן!', href: 'https://www.matara.pro/nedarimplus/online/?S=WCKv' },
  { id: 'd2', title: 'מניידים, חוסכים, ותורמים, בחשבון החשמל', href: 'https://matara.pro/nedarimplus/Forms/2820.html?k=364' },
  { id: 'd3', title: 'לחץ כאן לחתימה על בקשת הקצאה', href: 'https://docs.google.com/forms/d/e/1FAIpQLScfYzCVjnkNokyTEHJw6fdIaopDB0euHAokUhuamv3p62p3Ew/viewform?usp=header' }
]

const LS_QUICK = 'quickLinks'

export default function QuickLinksSection() {
  const [links, setLinks] = useState<QuickLink[]>([])
  const [err, setErr] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        setErr('')
        // 1) ניסיון מה־API
        const res = await fetch('/api/quicklinks', { cache: 'no-store' })
        if (res.ok) {
          const data = (await res.json()) as QuickLink[] | { items?: QuickLink[] }
          const list = (Array.isArray(data) ? data : data.items) ?? []
          list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
          setLinks(list)
          return
        }
        throw new Error('api failed')
      } catch {
        // 2) נפילה ל־localStorage
        try {
          const raw = localStorage.getItem(LS_QUICK)
          const ls: QuickLink[] = raw ? JSON.parse(raw) : []
          if (ls.length) {
            ls.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
            setLinks(ls)
            return
          }
        } catch {}
        // 3) דיפולטים
        setLinks(DEFAULT_QUICK)
        setErr('טעינת הקישורים מהשרת נכשלה – מוצגים קישורי ברירת מחדל.')
      }
    })()
  }, [])

  const getHref = (l: QuickLink) => l.href || l.url || '#'

  return (
    <section className="card" id="quick-links">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div className="h2">קישורים חשובים</div>
        {/* <div style={{ marginBottom: 12 }}>
          <a href="#donate" className="btn btn--accent">
            לתרומות
          </a>
        </div> */}
      </div>

      {err && <p style={{ color: '#ffb7b7', marginTop: 0 }}>{err}</p>}

      {links.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין קישורים להצגה.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
          {links.map((l) => (
            <li key={getHref(l)}>
              <a
                href={getHref(l)}
                target="_blank"
                rel="noopener noreferrer"
                className="qlink"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 12,
                  textDecoration: 'none',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.13), rgba(255,255,255,0.08))',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 14px rgba(0,0,0,0.35)'
                }}
              >
                <span aria-hidden style={{ fontSize: 18, lineHeight: 1 }}>
                  🔗
                </span>
                <span style={{ fontWeight: 800 }}>{l.title}</span>
                <span style={{ marginInlineStart: 'auto', opacity: 0.8, fontSize: 13 }}>פתח ↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
