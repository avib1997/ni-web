// src/app/sections/AnnouncementsSection.tsx
'use client'

import { useEffect, useState } from 'react'

type Announcement = {
  id: string
  title: string
  body: string
  createdAt: string
}

function scaleFontSizeValue(value: string, ratio: number) {
  return value.replace(/(\d*\.?\d+)(px|pt|rem|em|%)/gi, (match, rawNumber, unit) => {
    const size = Number(rawNumber)
    if (!Number.isFinite(size)) return match
    const nextSize = Number((size * ratio).toFixed(3))
    return `${nextSize}${unit}`
  })
}

function scaleRichHtmlForMobile(html: string, ratio: number) {
  if (typeof window === 'undefined') return html

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  doc.body.querySelectorAll<HTMLElement>('*').forEach((node) => {
    const inlineSize = node.style.fontSize
    if (inlineSize) {
      node.style.fontSize = scaleFontSizeValue(inlineSize, ratio)
    }

    const styleAttr = node.getAttribute('style')
    if (styleAttr && /font-size/i.test(styleAttr)) {
      node.setAttribute(
        'style',
        styleAttr.replace(/font-size\s*:\s*([^;]+)/gi, (_, value) => `font-size: ${scaleFontSizeValue(value, ratio)}`)
      )
    }

    const fontSizeAttr = node.getAttribute('size')
    if (node.tagName.toLowerCase() === 'font' && fontSizeAttr) {
      const size = Number(fontSizeAttr)
      if (Number.isFinite(size)) {
        node.setAttribute('size', String(Math.max(1, Math.round(size * ratio))))
      }
    }
  })

  return doc.body.innerHTML
}

export default function AnnouncementsSection() {
  const [anns, setAnns] = useState<Announcement[]>([])
  const [err, setErr] = useState<string>('')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const updateIsMobile = () => setIsMobile(window.innerWidth <= 640)

    updateIsMobile()
    window.addEventListener('resize', updateIsMobile)

    return () => window.removeEventListener('resize', updateIsMobile)
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        setErr('')
        const res = await fetch('/api/announcements', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad')
        const data = (await res.json()) as Announcement[] | { items?: Announcement[] }
        const list = Array.isArray(data) ? data : (data.items ?? [])
        setAnns(list)
      } catch {
        setErr('תקלה בטעינת ההודעות.')
        setAnns([])
      }
    })()
  }, [])

  return (
    <section className="card" id="ann" aria-labelledby="ann-title">
      <h2 className="h2 board-main-title" id="ann-title">
        הודעות
      </h2>

      {err && (
        <p className="pb-msg pb-msg--error ann-error" role="alert" aria-live="polite">
          {err}
        </p>
      )}

      {anns.length === 0 ?
        <p className="ann-empty">אין הודעות כרגע.</p>
      : <ul className="ann-list">
          {anns.map((a) => (
            <li key={a.id} className="ann-item">
              <div className="ann-frame">
                <div className="ann-topline" />
                <div className="ann-head">
                  <div className="ann-title">{a.title}</div>
                  <div className="ann-date">{new Date(a.createdAt).toLocaleString('he-IL')}</div>
                </div>
                <div className="ann-divider" />
                <div className="ann-body" dangerouslySetInnerHTML={{ __html: isMobile ? scaleRichHtmlForMobile(a.body, 0.8) : a.body }} />{' '}
              </div>
            </li>
          ))}
        </ul>
      }

      <style jsx>{`
        .ann-error {
          width: min(100%, 48rem);
          margin: 0 auto 1rem;
          text-align: center;
        }

        .ann-empty {
          width: min(100%, 42rem);
          margin: 0 auto;
          padding: 1.1rem 1.25rem;
          text-align: center;
          color: #2c4466;
          font-size: clamp(1.08rem, 1.35vw, 1.32rem);
          font-weight: 800;
          line-height: 1.65;
          border-radius: 1rem;
          background: linear-gradient(180deg, rgba(243, 238, 223, 0.98), rgba(235, 228, 210, 0.96));
          border: 1px solid rgba(49, 73, 107, 0.22);
          box-shadow:
            0 10px 24px rgba(7, 16, 30, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.66);
        }

        .ann-list {
          list-style: none;
          margin: 0 auto;
          padding: 0;
          display: grid;
          gap: 1.25rem;
          width: min(100%, 62rem);
        }

        .ann-item {
          display: block;
        }

        .ann-frame {
          position: relative;
          overflow: hidden;
          padding: 1.35rem 1.5rem 1.45rem;
          border-radius: 1.35rem;
          text-align: center;
          background: linear-gradient(180deg, rgba(243, 238, 223, 0.985), rgba(235, 228, 210, 0.97));
          border: 1px solid rgba(49, 73, 107, 0.24);
          box-shadow:
            0 14px 34px rgba(7, 16, 30, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .ann-topline {
          width: min(100%, 12rem);
          height: 3px;
          margin: 0 auto 1rem;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(44, 68, 102, 0), rgba(44, 68, 102, 0.9), rgba(44, 68, 102, 0));
        }

        .ann-head {
          display: grid;
          gap: 0.45rem;
          justify-items: center;
          text-align: center;
        }

        .ann-title {
          color: #2c4466;
          font-weight: 900;
          font-size: clamp(1.32rem, 1.9vw, 1.8rem);
          line-height: 1.35;
          text-align: center;
          max-width: 100%;
        }

        .ann-date {
          color: #5a6880;
          font-size: clamp(0.96rem, 1.05vw, 1.08rem);
          font-weight: 700;
          line-height: 1.45;
          text-align: center;
        }

        .ann-divider {
          width: min(100%, 22rem);
          height: 1px;
          margin: 1rem auto 1.05rem;
          background: linear-gradient(90deg, rgba(49, 73, 107, 0), rgba(49, 73, 107, 0.42), rgba(49, 73, 107, 0));
        }

        .ann-body {
          margin: 0;
          color: #243952;
          word-break: break-word;
          overflow-wrap: anywhere;
        }

        .ann-body :global(*) {
          max-width: 100%;
        }

        .ann-body :global(p),
        .ann-body :global(h1),
        .ann-body :global(h2),
        .ann-body :global(h3),
        .ann-body :global(h4),
        .ann-body :global(h5),
        .ann-body :global(h6),
        .ann-body :global(div),
        .ann-body :global(blockquote),
        .ann-body :global(ul),
        .ann-body :global(ol) {
          margin-top: 0;
        }

        .ann-body :global(ul),
        .ann-body :global(ol) {
          list-style-position: inside;
          padding-inline-start: 0;
        }

        .ann-body :global(*) {
          box-sizing: border-box;
        }

        .ann-body :global(p),
        .ann-body :global(h1),
        .ann-body :global(h2),
        .ann-body :global(h3),
        .ann-body :global(h4),
        .ann-body :global(h5),
        .ann-body :global(h6),
        .ann-body :global(ul),
        .ann-body :global(ol),
        .ann-body :global(blockquote) {
          margin: 0 0 0.9rem;
        }

        .ann-body :global(p:last-child),
        .ann-body :global(h1:last-child),
        .ann-body :global(h2:last-child),
        .ann-body :global(h3:last-child),
        .ann-body :global(h4:last-child),
        .ann-body :global(h5:last-child),
        .ann-body :global(h6:last-child),
        .ann-body :global(ul:last-child),
        .ann-body :global(ol:last-child),
        .ann-body :global(blockquote:last-child) {
          margin-bottom: 0;
        }

        .ann-body :global(p),
        .ann-body :global(li),
        .ann-body :global(div),
        .ann-body :global(blockquote) {
          line-height: 1.9;
        }

        .ann-body :global(ul),
        .ann-body :global(ol) {
          padding: 0;
          list-style-position: inside;
          text-align: center;
        }

        .ann-body :global(strong),
        .ann-body :global(b) {
          font-weight: 900;
        }

        .ann-body :global(em),
        .ann-body :global(i) {
          font-style: italic;
        }

        .ann-body :global(span),
        .ann-body :global(font) {
          font-family: inherit !important;
          color: inherit !important;
        }

        @media (max-width: 640px) {
          .ann-error {
            width: 100%;
            margin-bottom: 0.75rem;
          }

          .ann-empty {
            width: 100%;
            padding: 0.9rem 0.82rem;
            font-size: 0.88rem;
            line-height: 1.5;
            border-radius: 0.95rem;
          }

          .ann-list {
            width: 100%;
            gap: 0.8rem;
          }

          .ann-frame {
            padding: 0.92rem 0.78rem 0.96rem;
            border-radius: 1rem;
          }

          .ann-topline {
            margin-bottom: 0.68rem;
            width: min(100%, 7rem);
          }

          .ann-head {
            gap: 0.28rem;
          }

          .ann-title {
            font-size: 0.98rem;
            line-height: 1.32;
          }

          .ann-date {
            font-size: 0.72rem;
            line-height: 1.3;
          }

          .ann-divider {
            margin: 0.68rem auto 0.72rem;
            width: min(100%, 12rem);
          }

          .ann-body {
            line-height: 1.45;
          }

          .ann-body :global(p),
          .ann-body :global(li),
          .ann-body :global(div),
          .ann-body :global(blockquote),
          .ann-body :global(h1),
          .ann-body :global(h2),
          .ann-body :global(h3),
          .ann-body :global(h4),
          .ann-body :global(h5),
          .ann-body :global(h6) {
            line-height: 1.45;
          }

          .ann-body :global(p),
          .ann-body :global(h1),
          .ann-body :global(h2),
          .ann-body :global(h3),
          .ann-body :global(h4),
          .ann-body :global(h5),
          .ann-body :global(h6),
          .ann-body :global(ul),
          .ann-body :global(ol),
          .ann-body :global(blockquote) {
            margin: 0 0 0.72rem;
          }
        }
      `}</style>
    </section>
  )
}
