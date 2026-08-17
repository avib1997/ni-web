// File: src/app/public/CommunitySection.tsx
'use client'
import { useEffect, useMemo, useState } from 'react'
import type { CommunityItem, CommunityCategory } from '../admin/types'

export default function CommunitySection() {
  // מקור הנתונים הלא-מסוננים מהשרת
  const [allItems, setAllItems] = useState<CommunityItem[]>([])

  // פילטרים
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<CommunityCategory | ''>('')
  const [area, setArea] = useState('')
  const [activeOnly, setActiveOnly] = useState(true)

  // הבאה מהשרת (ללא תלות בפילטרים)
  useEffect(() => {
    fetch('/api/community', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setAllItems(d.items || []))
      .catch(() => setAllItems([]))
  }, [])

  // רשימת אזורים – תמיד מכלל הנתונים
  const areas = useMemo(() => Array.from(new Set(allItems.map((i) => i.area || '').filter(Boolean))).sort(), [allItems])
  // סינון ומיון בצד-לקוח
  const filtered = useMemo(() => {
    const qv = q.trim().toLowerCase()
    return allItems
      .filter((i) => !activeOnly || i.isActive !== false) // <-- isActive
      .filter((i) => !category || i.category === category)
      .filter((i) => !area.trim() || i.area === area.trim())
      .filter((i) => {
        if (!qv) return true
        const t = i.title?.toLowerCase() || ''
        const d = i.description?.toLowerCase() || ''
        const tags = Array.isArray(i.tags) ? (i.tags as string[]) : [] // <-- בלי any
        return t.includes(qv) || d.includes(qv) || tags.some((x) => x.toLowerCase().includes(qv))
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'he'))
  }, [allItems, q, category, area, activeOnly])

  return (
    <section id="community" className="card">
      <div className="h2">מידע קהילתי</div>

      <div className="filters">
        <input placeholder="חיפוש לפי שם/תגית" value={q} onChange={(e) => setQ(e.target.value)} />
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
        <label className="chk">
          <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} />
          פעילים בלבד
        </label>
      </div>

      <ul className="grid">
        {filtered.map((it) => (
          <li key={it.id} className="c-card">
            <header className="c-hdr">
              <h3 className="c-title" title={it.title}>
                {it.title}
              </h3>
              <span className="tag">{labelCat(it.category)}</span>
            </header>

            {it.description && (
              <p className="desc" title={it.description}>
                {it.description}
              </p>
            )}

            <dl className="rows">
              <div className="row">
                <dt>אזור</dt>
                <dd>{it.area || '—'}</dd>
              </div>
              <div className="row">
                <dt>שעות</dt>
                <dd>{it.hours || '—'}</dd>
              </div>
              <div className="row">
                <dt>טלפון</dt>
                <dd>
                  {it.phone ? (
                    <a href={`tel:${it.phone}`} className="link">
                      {it.phone}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className="row">
                <dt>אימייל</dt>
                <dd>
                  {it.email ? (
                    <a href={`mailto:${it.email}`} className="link" rel="noopener">
                      {it.email}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      {!filtered.length && <p className="empty">אין תוצאות.</p>}

      <style jsx>{`
        .filters {
          display: grid;
          grid-template-columns:
            1fr clamp(12.5rem, 18vw, 16.875rem)
            clamp(12.5rem, 18vw, 16.875rem)
            auto; /* היה 180px → ×1.5 */
          gap: clamp(0.75rem, 1.6vw, 0.9rem); /* היה 8px → ×1.5 */
          margin-bottom: clamp(0.94rem, 2vw, 1.125rem); /* היה 10px → ×1.5 */
        }

        .chk {
          display: inline-flex;
          align-items: center;
          gap: clamp(0.56rem, 1.4vw, 0.7rem); /* היה 6px → ×1.5 */
          font-size: clamp(1rem, 1.4vw, 1.1rem);
        }

        .grid {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: clamp(0.94rem, 2vw, 1.125rem); /* היה 10px → ×1.5 */
          grid-template-columns: repeat(auto-fit, minmax(clamp(26.25rem, 32vw, 28.75rem), 1fr)); /* היה 280px → ×1.5 */
        }

        .c-card {
          padding: clamp(0.94rem, 2vw, 1.125rem) clamp(1.1rem, 2.4vw, 1.3rem); /* היה 10px 12px → ×1.5 */
          border-radius: clamp(1.3rem, 2.6vw, 1.5rem); /* היה 14px → ×1.5 */
          background: rgba(255, 255, 255, 0.06);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 6px 14px rgba(0, 0, 0, 0.28);
          display: grid;
          gap: clamp(0.75rem, 1.6vw, 0.9rem); /* היה 8px → ×1.5 */
        }

        .c-hdr {
          display: flex;
          align-items: center;
          gap: clamp(0.75rem, 1.6vw, 0.9rem); /* היה 8px → ×1.5 */
          justify-content: space-between;
        }

        .c-title {
          margin: 0;
          font-weight: 800;
          font-size: clamp(1.5rem, 1.8vw, 1.65rem); /* היה 16px → ×1.5 */
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .tag {
          flex-shrink: 0;
          font-size: clamp(1.05rem, 1.4vw, 1.15rem); /* היה 12px → ×1.5 */
          font-weight: 800;
          color: #ffd700;
          opacity: 0.9;
        }

        .desc {
          margin: 0;
          font-size: clamp(1.2rem, 1.6vw, 1.3rem); /* היה 13px → ×1.5 */
          line-height: 1.35;
          max-height: 2.7em;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          opacity: 0.95;
        }

        .rows {
          margin: 0;
        }

        .row {
          display: grid;
          grid-template-columns: clamp(6rem, 10vw, 6.75rem) 1fr; /* היה 64px → ×1.5 */
          gap: clamp(0.75rem, 1.6vw, 0.9rem); /* היה 8px → ×1.5 */
          align-items: baseline;
          padding: clamp(0.375rem, 1vw, 0.5rem) 0; /* היה 4px → ×1.5 */
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .row:first-child {
          border-top: 0;
        }

        dt {
          font-weight: 800;
          font-size: clamp(1.05rem, 1.4vw, 1.15rem); /* היה 12px → ×1.5 */
          color: #e9e2d0;
          opacity: 0.9;
        }

        dd {
          margin: 0;
          font-size: clamp(1.2rem, 1.6vw, 1.3rem); /* היה 13px → ×1.5 */
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .link {
          text-decoration: none;
          color: #ffd700;
          font-size: inherit;
        }

        .link:hover {
          text-decoration: underline;
        }

        .empty {
          opacity: 0.7;
          margin: clamp(0.75rem, 1.6vw, 0.9rem) 0 0; /* היה 8px → ×1.5 */
          font-size: clamp(1.05rem, 1.4vw, 1.15rem);
        }

        @media (max-width: 640px) {
          .filters {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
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

function formatPhone(p: string) {
  const d = p.replace(/[^\d]/g, '')
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : p
}
