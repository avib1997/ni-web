'use client'

import Link from 'next/link'

export default function NotFound() {
  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: 24, textAlign: 'center' }}>
      <h1 style={{ marginTop: 0, fontSize: 28 }}>הדף לא נמצא</h1>
      <p style={{ color: '#555' }}>ייתכן שהקישור שגוי או שהעמוד הועבר.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
        <Link href="/" className="btn">
          חזרה לדף הבית
        </Link>
        <Link href="/admin" className="btn btn--secondary">
          כניסה לניהול
        </Link>
      </div>
    </main>
  )
}
