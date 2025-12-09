'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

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
      {!open ? (
        <button
          type="button"
          className="btn btn--accent"
          onClick={() => {
            setOpen(true)
            setErr('')
            setPin('')
          }}
        >
          אזור ניהול - גבאים
        </button>
      ) : (
        <>
          <div className="admin-login-bar">
            <input
              className="admin-input admin-input--glass"
              type="password"
              placeholder="הקלד/י סיסמה"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              aria-label="סיסמת מנהל"
            />
            <button type="button" className="btn btn--accent" onClick={submit}>
              כניסה
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => setOpen(false)}>
              ביטול
            </button>
          </div>
          {err ? <div className="admin-error">{err}</div> : null}
        </>
      )}
    </div>
  )
}
