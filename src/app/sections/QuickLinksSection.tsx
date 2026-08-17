// File: src/app/sections/QuickLinksSection.tsx
'use client'
import { useEffect, useState } from 'react'
import { useAppToast } from '@/hooks/useAppToast'

type QuickLink = {
  id: string
  title: string
  href?: string
  url?: string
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
  const { showToast } = useAppToast()

  useEffect(() => {
    ;(async () => {
      const mergeLinks = (extra: QuickLink[]) => {
        const normalizedDefaults = DEFAULT_QUICK.map((item, index) => ({
          ...item,
          order: item.order ?? index
        }))

        const normalizedExtra = extra.map((item, index) => ({
          ...item,
          order: item.order ?? normalizedDefaults.length + index
        }))

        const merged = [...normalizedDefaults]
        const seen = new Set(normalizedDefaults.map((item) => `${item.title.trim()}__${(item.href || item.url || '').trim()}`))

        for (const item of normalizedExtra) {
          const key = `${item.title.trim()}__${(item.href || item.url || '').trim()}`
          if (!seen.has(key)) {
            seen.add(key)
            merged.push(item)
          }
        }

        merged.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))

        if (merged.length === 0) {
          showToast({
            message: 'אין קישורים להצגה — כרגע לא קיימים קישורים זמינים בסקשן זה.'
          })
        }

        setLinks(merged)
      }

      try {
        setErr('')
        const res = await fetch('/api/quicklinks', { cache: 'no-store' })
        if (res.ok) {
          const data = (await res.json()) as QuickLink[] | { items?: QuickLink[] }
          const list = (Array.isArray(data) ? data : data.items) ?? []
          mergeLinks(list)
          return
        }
        throw new Error('api failed')
      } catch {
        try {
          const raw = localStorage.getItem(LS_QUICK)
          const ls: QuickLink[] = raw ? JSON.parse(raw) : []
          mergeLinks(ls)
          setErr('טעינת הקישורים מהשרת נכשלה – מוצגים גם קישורי ברירת מחדל.')
          showToast({
            message: 'טעינה חלקית הושלמה — טעינת הקישורים מהשרת נכשלה. מוצגים קישורים מקומיים וברירת מחדל.'
          })
          return
        } catch {}

        setLinks(DEFAULT_QUICK)
        setErr('טעינת הקישורים מהשרת נכשלה – מוצגים קישורי ברירת מחדל.')
        showToast({
          message: 'מוצגים קישורי ברירת מחדל — לא ניתן היה לטעון את הקישורים מהשרת או מהזיכרון המקומי.'
        })
      }
    })()
  }, [showToast])

  const getHref = (l: QuickLink) => l.href || l.url || '#'

  return (
    <section className="card" id="quick-links">
      <div className="qlinks-head">
        <h2 className="h2 board-main-title" id="quick-links-title">
          קישורים חשובים
        </h2>
      </div>

      {err && (
        <p className="pb-msg pb-msg--error" role="alert" aria-live="polite">
          {err}
        </p>
      )}

      {links.length === 0 ?
        <p className="pb-msg pb-msg--error" role="alert" aria-live="polite">
          אין קישורים להצגה.
        </p>
      : <ul className="qlinks">
          {links.map((l) => (
            <li key={getHref(l)} className="qlinks-item">
              <a href={getHref(l)} target="_blank" rel="noopener noreferrer" className="qlink qlink--item">
                <span className="qlink__text">{l.title}</span>
                <span className="qlink__action">לפתיחה</span>
              </a>
            </li>
          ))}
        </ul>
      }

      <style jsx>{`
        .qlinks-head {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.1rem;
        }

        .qlinks {
          list-style: none;
          padding: 0;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
          width: min(100%, 62rem);
        }

        .qlinks-item {
          display: flex;
        }

        .qlink--item {
          width: 100%;
          min-height: 5.65rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.12rem 1.35rem;
          border-radius: 18px;
          text-decoration: none;
          color: #2c4466;
          background: linear-gradient(180deg, rgba(243, 238, 223, 0.98), rgba(235, 228, 210, 0.96));
          border: 1px solid rgba(49, 73, 107, 0.26);
          box-shadow:
            0 10px 24px rgba(7, 16, 30, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.62);
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            border-color 0.18s ease,
            filter 0.18s ease;
        }

        .qlink--item:hover {
          transform: translateY(-2px);
          filter: none;
          border-color: rgba(44, 68, 102, 0.42);
          box-shadow:
            0 14px 30px rgba(7, 16, 30, 0.18),
            inset 0 1px 0 rgba(255, 255, 255, 0.72);
        }

        .qlink--item:active {
          transform: translateY(0);
        }

        .qlink__text {
          flex: 1;
          text-align: right;
          font-weight: 800;
          font-size: clamp(1.16rem, 1.38vw, 1.34rem);
          line-height: 1.5;
        }

        .qlink__action {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 6.5rem;
          padding: 0.7rem 1.05rem;
          border-radius: 12px;
          background: linear-gradient(180deg, #f8f3e7, #ddd1ba);
          border: 1px solid rgba(49, 73, 107, 0.24);
          color: #2c4466;
          font-weight: 800;
          font-size: 1.02rem;
          box-shadow:
            0 6px 14px rgba(20, 34, 53, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.68);
        }

        @media (max-width: 640px) {
          .qlinks-head {
            margin-bottom: 0.7rem;
          }

          .qlinks-head :global(.h2) {
            font-size: 1.05rem;
            line-height: 1.15;
            margin-bottom: 0;
          }

          :global(#quick-links .pb-msg) {
            width: 100%;
            font-size: 0.96rem;
            line-height: 1.45;
            padding: 0.72rem 0.82rem;
            margin: 0 0 0.65rem;
          }

          .qlinks {
            grid-template-columns: 1fr;
            gap: 0.7rem;
          }

          .qlink--item {
            min-height: 4.9rem;
            padding: 0.92rem 1rem;
            border-radius: 14px;
            gap: 0.72rem;
          }

          .qlink__text {
            font-size: 0.98rem;
            line-height: 1.42;
          }

          .qlink__action {
            min-width: 5.35rem;
            padding: 0.56rem 0.82rem;
            font-size: 0.86rem;
            border-radius: 10px;
          }
        }
      `}</style>
    </section>
  )
}
