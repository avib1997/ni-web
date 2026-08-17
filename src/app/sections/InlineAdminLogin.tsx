'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import ArtDecoButton from '@/components/ArtDecoButton'

export default function InlineAdminLogin() {
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const router = useRouter()

  const submit = async () => {
    try {
      const res = await fetch('/api/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      })

      const data = await res.json()

      if (data.ok) {
        window.localStorage.setItem('adminAuth', '1')
        router.push('/admin')
        setTimeout(() => window.location.assign('/admin'), 0)
      } else {
        setErr('סיסמה שגויה')
      }
    } catch {
      setErr('שגיאת תקשורת מול השרת')
    }
  }

  return (
    <div className="inline-admin">
      {!open ?
        <ArtDecoButton
          type="button"
          className="inline-admin__open-btn"
          style={
            {
              '--btn-bg': 'linear-gradient(180deg, #d4af37, #aa7c11)' /* זהב למנהלים */,
              '--border': '#2a1a0e' /* מסגרת כהה */,
              '--text': '#2a1a0e'
            } as React.CSSProperties
          }
          onClick={() => {
            setOpen(true)
            setErr('')
            setPin('')
          }}
        >
          אזור ניהול - גבאים
        </ArtDecoButton>
      : <>
          <div className="admin-login-bar inline-admin__actions">
            <input
              className="admin-input admin-input--glass inline-admin__input"
              type="password"
              placeholder="הקלד/י סיסמה"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              aria-label="סיסמת מנהל"
            />
            <ArtDecoButton
              type="button"
              className="inline-admin__submit-btn"
              style={
                {
                  '--btn-bg': 'linear-gradient(180deg, #1b3a4b, #112633)' /* ירוק-כחול עמוק */,
                  '--border': '#d4af37' /* מסגרת זהב */,
                  '--text': '#f4eee1' /* טקסט בהיר */
                } as React.CSSProperties
              }
              onClick={submit}
            >
              כניסה
            </ArtDecoButton>
            <ArtDecoButton
              type="button"
              className="inline-admin__cancel-btn"
              style={
                {
                  '--btn-bg': 'linear-gradient(180deg, #6b1414, #4a0d0d)' /* אדום-בורדו */,
                  '--border': '#f4eee1' /* מסגרת בהירה */,
                  '--text': '#f4eee1' /* טקסט בהיר */
                } as React.CSSProperties
              }
              onClick={() => setOpen(false)}
            >
              ביטול
            </ArtDecoButton>
          </div>
          {err ?
            <div className="admin-error inline-admin__error">{err}</div>
          : null}
        </>
      }

      <style jsx>{`
        @media (max-width: 640px) {
          .inline-admin__open-btn {
            font-size: 0.9rem;
            padding: 0.62rem 0.9rem;
          }

          .inline-admin__actions {
            gap: 0.55rem;
          }

          .inline-admin__input {
            min-width: 0;
            width: 100%;
            max-width: 100%;
            padding: 0.78rem 0.95rem;
            font-size: 0.88rem;
          }

          .inline-admin__submit-btn,
          .inline-admin__cancel-btn {
            padding: 0.62rem 0.95rem;
            font-size: 0.84rem;
          }

          .inline-admin__error {
            font-size: 0.82rem;
            line-height: 1.35;
            text-align: center;
          }
        }
      `}</style>
    </div>
  )
}
