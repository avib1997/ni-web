// file: src/app/sections/NavTabs.tsx
'use client'

type Item = { id: string; label: string }

const DEFAULT_ITEMS: Item[] = [
  { id: 'today', label: 'זמני היום' },
  { id: 'board', label: 'לוח תפילות' },
  { id: 'donations', label: 'מידע' },
  { id: 'quick-links', label: 'תרומות' },
  { id: 'ann', label: 'הודעות' },
  { id: 'directory', label: 'אלפון' }
]

export default function NavTabs({ items = DEFAULT_ITEMS }: { items?: Item[] }) {
  const go = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <nav aria-label="ניווט" className="nav-tabs">
      {items.map((it, i) => (
        <span key={it.id} className="nav-wrapper">
          {i > 0 && (
            <span aria-hidden="true" className="sep">
              |
            </span>
          )}
          <span className="nav-item">
            <a
              href={`#${it.id}`}
              onClick={(e) => {
                e.preventDefault()
                go(it.id)
              }}
            >
              {it.label}
            </a>
          </span>
        </span>
      ))}

      <style jsx>{`
        .nav-tabs {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 0; /* אין רווח כפול */
          margin: 0 0 16px;
        }

        .nav-wrapper {
          display: flex;
          align-items: center;
        }

        .sep {
          color: #e9e2d07b;
          margin: 0 10px; /* רווח שווה מימין ומשמאל */
          font-weight: 400;
          user-select: none;
        }

        .nav-item a {
          text-decoration: none;
          padding: 6px 14px; /* ריווח פנימי של כל כפתור */
          border-radius: 999px;
          font-weight: 800;
          background: rgba(255, 255, 255, 0.08);
          color: #e9e2d0;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
          transition: background 0.2s ease;
        }

        .nav-item a:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        @media (max-width: 640px) {
          .nav-tabs {
            flex-wrap: wrap;
            row-gap: 8px;
          }
        }
      `}</style>
    </nav>
  )
}
