'use client'

import Link from 'next/link'

export default function AccessibilityPage() {
  return (
    <main
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #2b071a 0%, #3c0d26 50%, #200512 100%)',
        color: '#fff',
        padding: '40px 16px',
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <div
        className="card"
        style={{
          background: 'radial-gradient(circle at top left, rgba(255,255,255,0.08), rgba(0,0,0,0.4))',
          boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
          borderRadius: 20,
          border: '1px solid rgba(255,255,255,0.15)',
          maxWidth: 900,
          padding: '32px 28px',
          lineHeight: 1.7,
          fontSize: 16
        }}
      >
        <header style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#ffd86b' }}>הצהרת נגישות</h1>
          <p style={{ color: '#e2e2e2' }}>אתר נתיבות ישראל פועל בהתאם להנחיות הנגישות ברמה AA של תקן הישראלי 5568.</p>
        </header>

        <section>
          <p>אנו משקיעים מאמצים מתמידים להבטיח כי האתר יהיה נגיש לכלל הציבור, לרבות אנשים עם מוגבלות.</p>
          <p>
            אם נתקלת בבעיה או יש לך הצעה לשיפור, נשמח שתעדכן אותנו:
            <br />
            <a href="mailto:a580796092@gmail.com" style={{ color: '#ffd86b' }}>
              a580796092@gmail.com
            </a>
          </p>
          <p>נשיב לכל פנייה בנושא נגישות תוך זמן סביר.</p>
        </section>

        <footer style={{ marginTop: 24, textAlign: 'center' }}>
          <Link href="/" style={{ color: '#ffd86b', textDecoration: 'none' }}>
            חזרה לדף הבית
          </Link>
        </footer>
      </div>
    </main>
  )
}
