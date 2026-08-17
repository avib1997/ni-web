// file: src/app/sections/NavTabs.tsx
'use client'
import ArtDecoButton from '@/components/ArtDecoButton'
type Item = { id: string; label: string }

const DEFAULT_ITEMS: Item[] = [
  // { id: 'today', label: 'זמני היום' },
  { id: 'board', label: 'לוח תפילות' },
  { id: 'ann', label: 'הודעות' },
  { id: 'quick-links', label: 'קישורים חשובים' },
  { id: 'bs-scope', label: 'פירסם בקהילה' }
  // { id: 'directory', label: 'אלפון' }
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
            <ArtDecoButton
              onClick={() => go(it.id)}
              style={{
                fontSize: 'clamp(0.88rem, 4vw, 2rem)',
                color: '#2c4466',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: '1'
              }}
            >
              {it.label}
            </ArtDecoButton>
          </span>
        </span>
      ))}

      <style jsx>{`
        .nav-tabs {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: center;
          gap: 0;
          margin: 0 0 clamp(1.5rem, 3vw, 1.875rem);
          width: 100%;
          overflow-x: visible;
        }

        .nav-wrapper {
          display: inline-flex;
          align-items: center;
          flex: 0 0 auto;
        }

        .sep {
          color: #e9e2d07b;
          margin: 0 clamp(0.94rem, 2vw, 1.125rem);
          font-weight: 400;
          user-select: none;
          font-size: clamp(1.1rem, 1.4vw, 1.25rem);
        }

        .nav-item a {
          text-decoration: none;
          padding: clamp(0.7rem, 1.2vw, 0.9rem) clamp(1.4rem, 2.4vw, 1.8rem);
          border-radius: 999px;
          font-weight: 800;
          font-size: clamp(1.2rem, 1.6vw, 1.4rem); /* דסקטופ גדול יותר */
          background: rgba(255, 255, 255, 0.08);
          color: #e9e2d0;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
          transition: background 0.2s ease;
          line-height: 1.25;
        }

        .nav-item a:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        @media (max-width: 640px) {
          .nav-tabs {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            row-gap: 0.55rem;
            column-gap: 0.45rem;
            margin: 0 0 1rem;
            width: 100%;
          }

          .nav-wrapper {
            display: contents;
          }

          .sep {
            display: none;
          }

          .nav-item {
            width: 100%;
            min-width: 0;
            display: flex;
            justify-content: center;
          }

          .nav-item :global(.art-deco-btn) {
            width: 100%;
            max-width: 9rem;
            min-width: 0;
            margin: 0;
            padding: 0 0.45rem;
            box-sizing: border-box;
          }

          .nav-item :global(.btn-text) {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      `}</style>
    </nav>
  )
}
