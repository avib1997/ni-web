'use client'

import Link from 'next/link'
import InlineAdminLogin from './InlineAdminLogin'

export default function Footer() {
  return (
    <footer style={{ marginTop: 32, padding: '20px 0', borderTop: '1px solid var(--ni-border)', fontSize: 14, color: 'var(--ni-muted)', textAlign: 'center' }}>
      <InlineAdminLogin />
      <div style={{ marginTop: 18 }}>
        <a href="https://brotechstudio.com/" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center', lineHeight: 1.3 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              background: 'linear-gradient(90deg, #fff3b0, #ffe88a, #d4a017)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              opacity: 0.9,
              marginBottom: 2
            }}
          >
            פותח על ידי
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              background: 'linear-gradient(90deg, #ffd700, #fff6c3, #d4a017)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 4px rgba(255,215,0,0.55)'
            }}
          >
            BroTech
          </div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              background: 'linear-gradient(90deg, #ffd700, #fff6c3, #d4a017)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            עיצוב. פיתוח. תוצאות — <span style={{ textDecoration: 'underline' }}>לחץ כאן</span>
          </div>
        </a>
      </div>
      <p style={{ marginBottom: 6 }}>
        <Link href="/terms" style={{ color: '#ffd86b', textDecoration: 'none', marginInline: 8 }}>
          תנאי שימוש
        </Link>
        |
        <Link href="/privacy" style={{ color: '#ffd86b', textDecoration: 'none', marginInline: 8 }}>
          מדיניות פרטיות
        </Link>
        |
        <Link href="/accessibility" style={{ color: '#ffd86b', textDecoration: 'none', marginInline: 8 }}>
          נגישות ופניות
        </Link>
      </p>
      <p style={{ fontSize: 13, color: '#777' }}>© {new Date().getFullYear()} נתיבות ישראל · כל הזכויות שמורות</p>
    </footer>
  )
}
