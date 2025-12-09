// src/app/admin/components/Collapsible.tsx
'use client'

import { useEffect, useRef } from 'react'

type Props = {
  id: string
  title: string
  open: boolean
  onToggle: (id: string) => void
  children: React.ReactNode
}

export default function Collapsible({ id, title, open, onToggle, children }: Props) {
  const headerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const el = headerRef.current
    if (!el) return

    // להמתין לציור הפריסה לאחר פתיחה כדי שהגובה יהיה סופי
    const doScroll = () => {
      const rect = el.getBoundingClientRect()
      const absoluteTop = rect.top + window.scrollY
      const targetTop = absoluteTop - (window.innerHeight / 2 - rect.height / 2)
      window.scrollTo({ top: Math.max(targetTop, 0), behavior: 'smooth' })
    }

    // rAF כפול מבטיח שהDOM עודכן לגמרי
    requestAnimationFrame(() => requestAnimationFrame(doScroll))
  }, [open])
  return (
    <section className="card" style={{ marginBottom: 12 }}>
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: open ? '12px 16px' : '6px 16px'
        }}
      >
        <span className="h2" style={{ margin: 0 }}>
          {title}
        </span>
        <span
          aria-hidden
          style={{
            display: 'inline-block',
            transition: 'transform 0.15s ease',
            transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
            color: '#ffd700',
            fontWeight: 800,
            fontSize: 18,
            flexShrink: 0
          }}
        >
          ▶
        </span>
      </button>
      {open ? <div style={{ borderTop: '1px solid #eee', paddingTop: 8 }}>{children}</div> : null}
    </section>
  )
}
