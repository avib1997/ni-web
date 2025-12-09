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

      {err && <p style={{ textAlign: 'center', color: '#f6c' }}> {err} </p>}

      {loading ? (
        <div className="bs-loader" role="status" aria-live="polite">
          <span className="sr-only">טוען…</span>
        </div>
      ) : (
        <div className="bs-grid">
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
                  const ext = blob.type === 'image/png' ? '.png' : blob.type === 'image/jpeg' ? '.jpg' : blob.type === 'image/webp' ? '.webp' : ''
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
      )}

      {active && (
        <div className="bs-modal" role="dialog" aria-modal="true" onClick={() => setActive(null)}>
          <div className="bs-modal-inner" onClick={(e) => e.stopPropagation()}>
            {/* סרגל עליון – מחוץ לתמונה */}
            <div className="bs-modal-toolbar">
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
                  const ext = blob.type === 'image/png' ? '.png' : blob.type === 'image/jpeg' ? '.jpg' : blob.type === 'image/webp' ? '.webp' : ''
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

            {/* אזור התמונה בלבד */}
            <div className="bs-modal-imgBox">
              <Image src={active.url} alt={active.title} fill className="bs-modal-img" />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        /* אייקון פתיחה – לא חוסם אירועים כשהוא מוסתר */
        .bs-open-icon {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 3.35));
          cursor: pointer;
          color: #fff;
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: none; /* ← לא לוכד אירועים כשהוא מוסתר */
        }
        .bs-card:hover .bs-open-icon {
          opacity: 1;
          pointer-events: auto; /* ← רק על hover לוכד אירועים */
        }

        /* אייקון SVG – גדול/לבן/“מודגש” */
        .fs-icon {
          width: 100px;
          height: 100px;
          transition: transform 1s ease;
        }
        .fs-icon .outline {
          fill: transparent;
        }
        .fs-icon .arrow {
          fill: #fff; /* ← לבן */
          stroke: #fff;
          stroke-width: 1; /* ← “מודגש” עדין */
          paint-order: stroke fill; /* שומר שה־stroke ייראה מעל */
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
          transition: transform 0.35s ease, fill 0.35s ease;
        }
        .fs-icon .tl,
        .fs-icon .tr,
        .fs-icon .bl,
        .fs-icon .br {
          transform: translate(0, 0);
        }

        .bs-card:hover .fs-icon {
          transform: scale(1.08);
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

        /* טקסט “לפתיחה לחץ” */
        .bs-open-label {
          font-weight: 800;
          font-size: 0.95rem;
          padding: 0.25rem 0.5rem;
          background: rgba(0, 0, 0, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 0.6rem;
          backdrop-filter: blur(4px);
        }

        #bs-scope .bs-loader {
          margin: 24px auto 40px;
          width: 52px;
          height: 52px;
          border: 3px solid rgba(255, 215, 0, 0.25);
          border-top-color: var(--bs-gold);
          border-radius: 50%;
          animation: bs-spin 0.9s linear infinite;
        }
        @keyframes bs-spin {
          to {
            transform: rotate(360deg);
          }
        }
        /* לנגישות: טקסט נסתר למסכים קוראים */
        #bs-scope .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        /* ========= VARS (שנה כאן שליטה מלאה) ========= */
        #bs-scope {
          --bs-bg: linear-gradient(135deg, #2b0016, #4a0f2f 48%, #2b0016);
          --bs-text: #fff;
          --bs-gold: #ffd700;
          --bs-gold2: #fff3a6;
          --bs-card-pad: 120px;
          --bs-radius: 18px;

          --bs-slide-w-desktop: min(20vw, 460px);
          --bs-slide-w-mobile: min(64vw, 720px);
          --bs-scale-rest: 0.72; /* סקייל לשקופיות בצדדים */
          --bs-scale-active: 1; /* סקייל לשקופית באמצע */
          --bs-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
          --bs-border: rgba(255, 255, 255, 0.18);

          --bs-arrow-size: 46px;
          --bs-arrow-color: #ffd700;
          --bs-arrow-hover: #ffe270;
        }

        /* ========= SECTION BOX ========= */
        #bs-scope {
          position: relative;
          padding-inline: clamp(24px, 7vw, 120px);
          padding-block: clamp(32px, 6vh, 100px);
          color: var(--bs-text);
        }
        #bs-scope::after {
          content: none; /* לא מצייר פס זהב/מסגרת – נטרול מלא של הפסאודו־אלמנט */
        }

        /* ========= TITLES ========= */
        #bs-scope .bs-title {
          margin: 0 0 6px;
          font-weight: 800;
          font-size: 1.4rem;
          background: linear-gradient(90deg, var(--bs-gold), var(--bs-gold2), #d4a017);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          text-align: center;
        }
        #bs-scope .bs-sub {
          margin: 20px 0 44px;
          text-align: center;
          color: #e7e0cf;
          opacity: 0.9;
          font-size: 0.92rem;
        }

        /* ========= SWIPER SCOPE ========= */
        :global(#bs-scope .bs-swiper) {
          overflow: visible;
          padding: 10px 4px 16px;
          padding-inline: 0;
        }

        :global(#bs-scope .bs-slide) {
          width: var(--bs-slide-w-desktop);
        }
        @media (max-width: 899px) {
          :global(#bs-scope .bs-slide) {
            width: var(--bs-slide-w-mobile);
          }
        }
        /* שליטה במרחק החיצים מהקצוות */
        #bs-scope {
          --bs-arrow-offset-desktop: -10rem; /* שלילי = יוצא עוד החוצה */
          --bs-arrow-offset-mobile: -1rem;
        }

        /* ===== Grid קטן ומאוזן לעין ===== */
        .bs-grid {
          display: grid;
          justify-content: center; /* ממרכז את כל הגריד */
          grid-template-columns: repeat(3, 350px); /* בדיוק 3 כרטיסים של 350px */
          gap: 32px; /* רווח בין הכרטיסים */
          width: 100%; /* נמתח על כל רוחב המסך */
          padding-inline: clamp(16px, 3vw, 48px); /* רווח קטן מהקצוות */
          box-sizing: border-box; /* מבטיח שהרווחים מחושבים נכון */
        }

        @media (max-width: 1100px) {
          .bs-grid {
            grid-template-columns: repeat(2, 350px);
          }
        }

        @media (max-width: 750px) {
          .bs-grid {
            grid-template-columns: repeat(1, 350px);
          }
        }

        /* כרטיס */
        .bs-card {
          position: relative;
          display: grid;
          gap: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 14px;
          padding: 8px; /* ← פחות Padding */
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .bs-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 215, 0, 0.35);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        }
        .bs-download-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px 14px;
          margin-bottom: 6px; /* רווח מהתמונה */
          border-radius: 10px;
          background: rgba(0, 0, 0, 0.45);
          color: #ffd700;
          font-weight: 700;
          text-decoration: none;
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(6px);
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .bs-download-btn:hover {
          background: rgba(0, 0, 0, 0.65);
          transform: scale(1.04);
        }
        .bs-download-label {
          font-size: 0.95rem;
        }
        .bs-download-label {
          font-weight: 800;
          font-size: 0.95rem;
        }

        /* תיבה לתמונה — קטנה יותר + דהייה בהובר */
        .bs-imgBox {
          all: unset;
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 3/4;
          border-radius: 12px;
          overflow: hidden;
          background: #0b0b0b;
          cursor: pointer;
          border: 1px solid rgba(255, 215, 0, 0.22);
        }
        .bs-img {
          object-fit: contain;
          transition: filter 0.25s ease, transform 0.25s ease;
        }
        .bs-card:hover .bs-img {
          filter: brightness(0.82);
          transform: scale(1.01);
        }

        .bs-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 3.35));
          color: #fff;
          font-weight: 700;
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: none;
        }
        .bs-card:hover .bs-overlay {
          opacity: 1;
          scale: 1.1;
        }

        .bs-overlay-icon {
          display: inline-block;
          font-size: 1.8rem;
          animation: bs-pulse 1.2s ease-in-out infinite;
        }
        @keyframes bs-pulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.18);
          }
        }
        .bs-overlay-text {
          font-size: 1.2rem;
          background: rgba(0, 0, 0, 0.45);
          padding: 0.25rem 0.5rem;
          border-radius: 0.6rem;
          border: 1px solid rgba(255, 255, 255, 0.18);
          backdrop-filter: blur(4px);
        }

        .bs-caption {
          text-align: center;
          font-weight: 800;
          font-size: 0.92rem;
          color: #ffd700;
          text-shadow: 0 0 6px rgba(255, 215, 0, 0.25);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 2px 4px 6px;
        }

        .bs-modal {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(0, 0, 0, 0.82);
          display: grid;
          place-items: center;
        }
        .bs-modal-inner {
          position: relative;
          aspect-ratio: 3 / 4;
          height: min(100vh, 900px);
          max-width: 85vw;
          width: 34vw;
          background: #0a0a0a;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          overflow: hidden;
          display: grid;
          grid-template-rows: auto 1fr;
        }

        @media (max-width: 699px) {
          .bs-download-btn {
            top: 8px;
            left: 8px;
            width: 34px;
            height: 34px;
          }
          .bs-modal-inner {
            height: 88vh;
            padding: 0;
          }
          .bs-modal-close {
            left: 10px;
            top: 10px;
            height: 38px;
          }
          .bs-modal-download {
            left: 58px;
            top: 10px;
            height: 38px;
          }
        }

        /* סרגל עליון – לא על התמונה */
        .bs-modal-toolbar {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 12px;
          padding: 8px 14px;
          background: rgba(0, 0, 0, 0.65);
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        }

        .bs-modal-title {
          text-align: center;
          font-weight: 800;
          color: #ffd700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-inline: 8px;
        }

        /* תמונה גדולה */
        .bs-modal-imgBox {
          position: relative;
          width: 100%;
          height: calc(100% - var(--h)); /* ← לא נחתך יותר */
        }
        .bs-modal-img {
          object-fit: contain;
        }

        .bs-modal-close,
        .bs-modal-download {
          height: 38px;
          padding: 0 0.9rem;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(0, 0, 0, 0.45);
          color: #ffd700;
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(6px);
          cursor: pointer;
          text-decoration: none;
          font-weight: 700;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .bs-modal-close:hover,
        .bs-modal-download:hover {
          transform: scale(1.06);
          background: rgba(0, 0, 0, 0.6);
        }

        /* כיתוב במודל */
        .bs-modal-caption {
          position: absolute;
          bottom: 0;
          inset-inline: 0;
          color: #ffd700;
          text-align: center;
          font-weight: 800;
          padding: 0.4rem 0.8rem;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0));
          pointer-events: none;
        }

        .bs-caption {
          text-align: center;
          font-weight: 800;
          font-size: 0.95rem;
          color: #ffd700;
          text-shadow: 0 0 6px rgba(255, 215, 0, 0.25);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 4px 6px 6px;
        }

        #bs-scope .bs-caption {
          text-align: center;
          font-weight: 800;
          font-size: 0.95rem;
          color: var(--bs-gold);
          text-shadow: 0 0 6px rgba(255, 215, 0, 0.25);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </section>
  )
}
