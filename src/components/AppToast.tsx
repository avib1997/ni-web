// file: src/components/AppToast.tsx

'use client'

import React, { useEffect } from 'react'

export type AppToastTone = 'success' | 'error' | 'warning' | 'info'

export type AppToastProps = {
  open: boolean
  message: string
  tone?: AppToastTone
  duration?: number
  onClose: () => void
}

const TONE_STYLES: Record<AppToastTone, { border: string; glow: string; accent: string }> = {
  success: {
    border: 'rgba(34, 197, 94, 0.65)',
    glow: 'rgba(34, 197, 94, 0.24)',
    accent: '#86efac'
  },
  error: {
    border: 'rgba(239, 68, 68, 0.7)',
    glow: 'rgba(239, 68, 68, 0.24)',
    accent: '#fca5a5'
  },
  warning: {
    border: 'rgba(245, 158, 11, 0.72)',
    glow: 'rgba(245, 158, 11, 0.24)',
    accent: '#fcd34d'
  },
  info: {
    border: 'rgba(59, 130, 246, 0.7)',
    glow: 'rgba(59, 130, 246, 0.24)',
    accent: '#93c5fd'
  }
}

export default function AppToast({ open, message, tone = 'success', duration = 2600, onClose }: AppToastProps) {
  useEffect(() => {
    if (!open) return

    const timer = window.setTimeout(() => {
      onClose()
    }, duration)

    return () => window.clearTimeout(timer)
  }, [open, duration, onClose])

  const toneStyle = TONE_STYLES[tone]

  return (
    <div aria-live="polite" aria-atomic="true" className={`app-toast-shell ${open ? 'is-open' : ''}`}>
      <div
        className="app-toast"
        style={
          {
            ['--toast-border' as string]: toneStyle.border,
            ['--toast-glow' as string]: toneStyle.glow,
            ['--toast-accent' as string]: toneStyle.accent
          } as React.CSSProperties
        }
      >
        <span className="app-toast__dot" />
        <span className="app-toast__message">{message}</span>
      </div>

      <style jsx>{`
        .app-toast-shell {
          position: fixed;
          top: 1.25rem;
          left: 50%;
          transform: translateX(-50%) translateY(-1rem);
          opacity: 0;
          pointer-events: none;
          z-index: 9999;
          transition:
            opacity 0.24s ease,
            transform 0.24s ease;
        }

        .app-toast-shell.is-open {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        .app-toast {
          min-width: min(22rem, calc(100vw - 2rem));
          max-width: min(36rem, calc(100vw - 2rem));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 0.95rem 1.25rem;
          border-radius: 1rem;
          border: 1px solid var(--toast-border);
          background: linear-gradient(180deg, rgba(36, 10, 28, 0.96), rgba(62, 10, 35, 0.94));
          box-shadow:
            0 14px 34px rgba(0, 0, 0, 0.42),
            0 0 0 1px rgba(255, 255, 255, 0.04) inset,
            0 0 24px var(--toast-glow);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .app-toast__dot {
          width: 0.72rem;
          height: 0.72rem;
          border-radius: 999px;
          flex: 0 0 auto;
          background: var(--toast-accent);
          box-shadow: 0 0 14px var(--toast-glow);
        }

        .app-toast__message {
          color: #fff7e6;
          font-family: var(--font-frank), serif;
          font-size: 1rem;
          font-weight: 700;
          line-height: 1.25;
          text-align: center;
          white-space: pre-wrap;
        }

        @media (max-width: 640px) {
          .app-toast-shell {
            top: 0.85rem;
          }

          .app-toast {
            min-width: auto;
            width: calc(100vw - 1rem);
            padding: 0.82rem 0.95rem;
            border-radius: 0.85rem;
          }

          .app-toast__message {
            font-size: 0.92rem;
          }
        }
      `}</style>
    </div>
  )
}
