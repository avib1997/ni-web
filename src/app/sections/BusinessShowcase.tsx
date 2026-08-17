'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'

type ImageItem = { id: string; title: string; url: string; order?: number } // url = תמונה

export default function BusinessShowcase() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<ImageItem[]>([])
  const [err, setErr] = useState('')
  const [active, setActive] = useState<ImageItem | null>(null) // ← חדש: פריט פתוח במודל

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        setErr('')
        setLoading(true)
        const res = await fetch('/api/biz-ads', { cache: 'no-store' })
        if (!res.ok) throw new Error(String(res.status))
        const j = (await res.json()) as { ok?: boolean; items?: ImageItem[] }
        if (alive) {
          const arr = Array.isArray(j.items) ? j.items : []
          setItems(arr.filter((x) => !!x.url).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
        }
      } catch {
        if (alive) setErr('שגיאה בטעינת עסקים — מציג ברירת-מחדל')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    if (active) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', onEsc)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onEsc)
    }
  }, [active])

  return (
    <section id="bs-scope">
      <h2 className="bs-title">🛍️ פרסום עסקים בקהילה</h2>
      <p className="bs-sub">במה לעסקים מהקהילה לחיזוק ותמיכה הדדית</p>

      {err && (
        <p className="pb-msg pb-msg--error bs-error-msg" role="alert" aria-live="polite">
          {err}
        </p>
      )}

      {loading ?
        <div className="bs-loader" role="status" aria-live="polite">
          <span className="sr-only">טוען…</span>
        </div>
      : <div className="bs-grid">
          {items.map((it) => (
            <article key={it.id} className="bs-card">
              <button
                className="bs-download-btn"
                onClick={async (e) => {
                  e.stopPropagation()
                  const name = (it.title || 'file').replace(/[^\w\d_-]+/g, '_')
                  const res = await fetch(`/api/dl?url=${encodeURIComponent(it.url)}&name=${encodeURIComponent(name)}`)
                  if (!res.ok) return
                  const blob = await res.blob()
                  const a = document.createElement('a')
                  a.href = URL.createObjectURL(blob)
                  // נסה לנחש סיומת
                  const ext =
                    blob.type === 'image/png' ? '.png'
                    : blob.type === 'image/jpeg' ? '.jpg'
                    : blob.type === 'image/webp' ? '.webp'
                    : ''
                  a.download = name + ext
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
                }}
              >
                ⬇︎ <span className="bs-download-label">לחץ להורדה</span>
              </button>
              <button className="bs-imgBox" title={it.title} onClick={() => setActive(it)}>
                <Image src={it.url} alt={it.title} fill className="bs-img" sizes="(max-width: 699px) 92vw, (max-width: 1199px) 40vw, 28vw" />
                <div
                  role="button"
                  tabIndex={0}
                  className="bs-open-icon"
                  aria-label="פתיחה"
                  onClick={(e) => {
                    e.stopPropagation()
                    setActive(it)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation()
                      setActive(it)
                    }
                  }}
                >
                  <svg className="fs-icon" viewBox="0 0 100 100" aria-hidden>
                    {/* Top Right */}
                    <path
                      className="tr arrow"
                      d="M74.6 33.6l0-4.3L63.2 40.7c-1.1 1.1-2.8 1.1-3.8 0c-1.1-1.1-1.1-2.8 0-3.9l11.4-11.4h-4.3 c-1.5 0-2.7-1.2-2.7-2.7c0-1.5 1.2-2.7 2.7-2.7h10.9c1.5 0 2.7 1.2 2.7 2.7v10.9c0 1.5-1.2 2.7-2.7 2.7 C75.8 36.3 74.6 35.1 74.6 33.6z"
                    />
                    {/* Top Left */}
                    <path
                      className="tl arrow"
                      d="M33.6 25.4h-4.3l11.4 11.4c1.1 1.1 1.1 2.8 0 3.8c-1.1 1.1-2.8 1.1-3.8 0L25.4 29.3v4.3 c0 1.5-1.2 2.7-2.7 2.7c-1.5 0-2.7-1.2-2.7-2.7V22.7c0-1.5 1.2-2.7 2.7-2.7l10.9 0c1.5 0 2.7 1.2 2.7 2.7 C36.3 24.2 35.1 25.4 33.6 25.4z"
                    />
                    {/* Bottom Left */}
                    <path
                      className="bl arrow"
                      d="M25.4 66.4l0 4.3l11.4-11.4c1.1-1.1 2.8-1.1 3.8 0c1.1 1.1 1.1 2.8 0 3.9L29.3 74.6h4.3 c1.5 0 2.7 1.2 2.7 2.7c0 1.5-1.2 2.7-2.7 2.7H22.7c-1.5 0-2.7-1.2-2.7-2.7V66.4c0-1.5 1.2-2.7 2.7-2.7 C24.2 63.7 25.4 64.9 25.4 66.4z"
                    />
                    {/* Bottom Right */}
                    <path
                      className="br arrow"
                      d="M66.4 74.6h4.3L59.3 63.2c-1.1-1.1-1.1-2.8 0-3.8c1.1-1.1 2.8-1.1 3.8 0l11.4 11.4v-4.3 c0-1.5 1.2-2.7 2.7-2.7c1.5 0 2.7 1.2 2.7 2.7v10.9c0 1.5-1.2 2.7-2.7 2.7l-10.9 0c-1.5 0-2.7-1.2-2.7-2.7 C63.7 75.8 64.9 74.6 66.4 74.6z"
                    />
                    {/* Outline */}
                    <path
                      className="outline"
                      d="M94 5c0.5 0 1 0.5 1 1v88c0 0.5-0.5 1-1 1H6c-0.5 0-1-0.5-1-1V6c0-0.5 0.5-1 1-1H94 M94 0H6C2.7 0 0 2.7 0 6v88 c0 3.3 2.7 6 6 6h88c3.3 0 6-2.7 6-6V6C100 2.7 97.3 0 94 0L94 0z"
                    />
                  </svg>
                  <span className="bs-open-label">לפתיחה לחץ</span>
                </div>
              </button>

              <div className="bs-caption">{it.title}</div>
            </article>
          ))}
        </div>
      }

      {active && (
        <div className="bs-modal" role="dialog" aria-modal="true" onClick={() => setActive(null)}>
          <div className="bs-modal-inner" onClick={(e) => e.stopPropagation()}>
            <div className="bs-modal-topbar">
              <button className="bs-modal-close" onClick={() => setActive(null)} aria-label="סגירה">
                ✕
              </button>

              <div className="bs-modal-title" title={active.title}>
                {active.title}
              </div>

              <button
                className="bs-modal-download"
                onClick={async () => {
                  const name = (active.title || 'file').replace(/[^\w\d_-]+/g, '_')
                  const res = await fetch(`/api/dl?url=${encodeURIComponent(active.url)}&name=${encodeURIComponent(name)}`)
                  if (!res.ok) return
                  const blob = await res.blob()
                  const a = document.createElement('a')
                  a.href = URL.createObjectURL(blob)
                  const ext =
                    blob.type === 'image/png' ? '.png'
                    : blob.type === 'image/jpeg' ? '.jpg'
                    : blob.type === 'image/webp' ? '.webp'
                    : ''
                  a.download = name + ext
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
                }}
                aria-label="הורדה"
                title="הורדה"
              >
                הורדה ⬇︎
              </button>
            </div>

            <div className="bs-modal-frame">
              <div className="bs-modal-imgBox">
                <Image src={active.url} alt={active.title} fill className="bs-modal-img" />
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .bs-open-icon {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: clamp(0.55rem, 1vw, 0.8rem);
          background: linear-gradient(180deg, rgba(8, 18, 34, 0.08), rgba(8, 18, 34, 0.58));
          cursor: pointer;
          color: #fff;
          opacity: 0;
          transition:
            opacity 0.22s ease,
            transform 0.22s ease;
          pointer-events: none;
        }

        .bs-card:hover .bs-open-icon {
          opacity: 1;
          pointer-events: auto;
        }

        .fs-icon {
          width: clamp(3.1rem, 4.5vw, 4.2rem);
          height: clamp(3.1rem, 4.5vw, 4.2rem);
          transition: transform 0.45s ease;
        }

        .fs-icon .outline {
          fill: transparent;
        }

        .fs-icon .arrow {
          fill: #f8f3e7;
          stroke: #f8f3e7;
          stroke-width: 1.5;
          paint-order: stroke fill;
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
          transition: transform 0.3s ease;
        }

        .bs-card:hover .fs-icon {
          transform: scale(1.05);
        }

        .bs-card:hover .fs-icon .tl {
          transform: translate(-4px, -4px);
        }

        .bs-card:hover .fs-icon .tr {
          transform: translate(4px, -4px);
        }

        .bs-card:hover .fs-icon .bl {
          transform: translate(-4px, 4px);
        }

        .bs-card:hover .fs-icon .br {
          transform: translate(4px, 4px);
        }

        .bs-open-label {
          font-weight: 800;
          font-size: clamp(0.82rem, 0.95vw, 0.95rem);
          padding: 0.42rem 0.72rem;
          background: rgba(12, 25, 43, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 0.85rem;
          backdrop-filter: blur(4px);
        }

        #bs-scope .bs-loader {
          margin: 2.25rem auto 3.75rem;
          width: 4.1rem;
          height: 4.1rem;
          border: 4px solid rgba(255, 215, 0, 0.22);
          border-top-color: #d7b56d;
          border-radius: 50%;
          animation: bs-spin 0.9s linear infinite;
        }

        @keyframes bs-spin {
          to {
            transform: rotate(360deg);
          }
        }

        #bs-scope {
          position: relative;
          padding-inline: clamp(0.8rem, 2vw, 1.6rem);
          padding-block: clamp(2rem, 4vw, 3rem);
          color: var(--public-text);
        }

        #bs-scope .bs-title {
          margin: 0 0 0.65rem;
          text-align: center;
          font-weight: 800;
          font-size: clamp(1.7rem, 2.6vw, 2.3rem);
        }

        #bs-scope .bs-sub {
          margin: 0 0 1.6rem;
          text-align: center;
          color: #e7e0cf;
          opacity: 0.92;
          font-size: clamp(1rem, 1.25vw, 1.18rem);
        }

        #bs-scope .bs-error-msg {
          width: fit-content;
          margin: 0 auto 1.35rem;
          color: #f8efe2;
          background: linear-gradient(180deg, rgba(164, 39, 39, 0.42), rgba(92, 20, 20, 0.3));
          border: 1px solid rgba(255, 214, 214, 0.28);
          box-shadow:
            0 10px 24px rgba(0, 0, 0, 0.22),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
          text-shadow: none;
        }

        .bs-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 1rem;
          align-items: start;
          width: 100%;
          max-width: 96rem;
          margin: 0 auto;
        }

        @media (max-width: 1500px) {
          .bs-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }

        @media (max-width: 1180px) {
          .bs-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 860px) {
          .bs-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.85rem;
          }
        }

        @media (max-width: 560px) {
          .bs-grid {
          }
        }

        .bs-card {
          position: relative;
          display: grid;
          gap: 0.72rem;
          align-content: start;
          padding: 0.72rem;
          border-radius: 1.5rem;
          background: linear-gradient(180deg, rgba(243, 238, 223, 0.985), rgba(235, 228, 210, 0.975));
          border: 1px solid rgba(49, 73, 107, 0.24);
          box-shadow:
            0 14px 32px rgba(7, 16, 30, 0.18),
            inset 0 1px 0 rgba(255, 255, 255, 0.62);
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease,
            border-color 0.22s ease;
        }

        .bs-card:hover {
          transform: translateY(-4px);
          box-shadow:
            0 20px 38px rgba(7, 16, 30, 0.22),
            inset 0 1px 0 rgba(255, 255, 255, 0.68);
        }

        .bs-download-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.42rem;
          width: 100%;
          padding: 0.62rem 0.8rem;
          margin: 0;
          border: 1px solid rgba(49, 73, 107, 0.28);
          border-radius: 0.95rem;
          background: linear-gradient(180deg, #f8f3e7, #ddd1ba);
          color: #2c4466;
          font-size: clamp(0.78rem, 0.9vw, 0.92rem);
          font-weight: 800;
          cursor: pointer;
          box-shadow:
            0 8px 18px rgba(20, 34, 53, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.7);
          transition:
            transform 0.18s ease,
            filter 0.18s ease;
        }

        .bs-download-btn:hover {
          filter: brightness(1.02);
          transform: translateY(-1px);
        }

        .bs-download-btn:active {
          transform: translateY(0);
        }

        .bs-imgBox {
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 3 / 4;
          border: 0;
          border-radius: 1.15rem;
          overflow: hidden;
          background: linear-gradient(180deg, #213a5a, #31496b);
          padding: 0.34rem;
          cursor: pointer;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.18),
            0 10px 24px rgba(18, 32, 52, 0.16);
        }

        .bs-img {
          object-fit: cover;
          border-radius: 0.9rem;
        }

        .bs-caption,
        #bs-scope .bs-caption {
          color: #2c4466;
          font-size: clamp(0.88rem, 0.95vw, 1rem);
          font-weight: 800;
          line-height: 1.35;
          text-align: center;
          padding: 0 0.15rem 0.1rem;
          min-height: 2.65em;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .bs-modal {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(0.8rem, 2vw, 1.5rem);
          background: rgba(7, 16, 30, 0.72);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .bs-modal-inner {
          width: min(92vw, 42rem);
          max-height: 92vh;
          display: flex;
          flex-direction: column;
          gap: 0;
          padding: clamp(0.72rem, 1.2vw, 0.95rem);
          border-radius: 1.7rem;
          background: linear-gradient(180deg, rgba(243, 238, 223, 0.985), rgba(235, 228, 210, 0.975));
          border: 1px solid rgba(49, 73, 107, 0.32);
          box-shadow:
            0 28px 80px rgba(3, 10, 20, 0.42),
            inset 0 1px 0 rgba(255, 255, 255, 0.65);
        }

        .bs-modal-topbar {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 0.65rem;
          margin-bottom: 0.75rem;
        }

        .bs-modal-title {
          min-width: 0;
          text-align: center;
          color: #2c4466;
          font-weight: 900;
          font-size: clamp(0.98rem, 1.4vw, 1.22rem);
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bs-modal-frame {
          position: relative;
          padding: 0.42rem;
          border-radius: 1.35rem;
          background: linear-gradient(180deg, #213a5a, #31496b);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.18),
            0 12px 28px rgba(18, 32, 52, 0.2);
        }

        .bs-modal-imgBox {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 4;
          max-height: calc(92vh - 8rem);
          border-radius: 1rem;
          overflow: hidden;
          background: #d9cfbb;
        }

        .bs-modal-img {
          object-fit: contain;
        }

        .bs-modal-close,
        .bs-modal-download {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 2.8rem;
          min-width: 2.8rem;
          padding: 0 0.9rem;
          border: 1px solid rgba(49, 73, 107, 0.38);
          border-radius: 0.9rem;
          background: linear-gradient(180deg, #f8f3e7, #ddd1ba);
          color: #2c4466;
          font-weight: 800;
          font-size: 0.96rem;
          cursor: pointer;
          box-shadow:
            0 8px 18px rgba(20, 34, 53, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.7);
          transition:
            transform 0.18s ease,
            filter 0.18s ease;
        }

        .bs-modal-close:hover,
        .bs-modal-download:hover {
          filter: brightness(1.03);
          transform: translateY(-1px);
        }

        .bs-modal-close:active,
        .bs-modal-download:active {
          transform: translateY(0);
        }

        @media (max-width: 640px) {
          #bs-scope {
            padding-inline: 0.4rem;
            padding-block: 1.4rem;
          }

          #bs-scope .bs-title {
            font-size: 1.35rem;
          }

          #bs-scope .bs-sub {
            font-size: 0.92rem;
            margin-bottom: 1rem;
          }

          .bs-card {
            padding: 0.62rem;
            gap: 0.62rem;
            border-radius: 1.2rem;
          }

          .bs-imgBox {
            border-radius: 1rem;
            padding: 0.28rem;
          }

          .bs-img {
            border-radius: 0.78rem;
          }

          .bs-caption,
          #bs-scope .bs-caption {
            font-size: 0.86rem;
            min-height: auto;
          }

          .bs-modal {
            padding: 0.65rem;
          }

          .bs-modal-inner {
            width: min(96vw, 25rem);
            padding: 0.62rem;
            border-radius: 1.15rem;
          }

          .bs-modal-topbar {
            gap: 0.42rem;
            margin-bottom: 0.55rem;
          }

          .bs-modal-title {
            font-size: 0.88rem;
          }

          .bs-modal-frame {
            padding: 0.32rem;
            border-radius: 1rem;
          }

          .bs-modal-imgBox {
            border-radius: 0.78rem;
            max-height: calc(92vh - 6.5rem);
          }

          .bs-modal-close,
          .bs-modal-download {
            height: 2.35rem;
            min-width: 2.35rem;
            padding: 0 0.68rem;
            border-radius: 0.72rem;
            font-size: 0.84rem;
          }

          .bs-open-label {
            font-size: 0.76rem;
            padding: 0.36rem 0.58rem;
          }
        }
      `}</style>
    </section>
  )
}
