// file: src/app/sections/Footer.tsx
'use client'

import Link from 'next/link'
import InlineAdminLogin from './InlineAdminLogin'

export default function Footer() {
  return (
    <footer className="footer">
      <InlineAdminLogin />

      <div className="brand">
        <a href="https://brotechstudio.com/" target="_blank" rel="noopener noreferrer" className="brand-link">
          <div className="brand-by">פותח על ידי</div>

          <div className="brand-name">BroTech</div>

          <div className="brand-tagline">
            עיצוב. פיתוח. תוצאות — <span>לחץ כאן</span>
          </div>
        </a>
      </div>

      <p className="footer-links">
        <Link href="/terms">תנאי שימוש</Link>
        <span className="sep">|</span>
        <Link href="/privacy">מדיניות פרטיות</Link>
        <span className="sep">|</span>
        <Link href="/accessibility">נגישות ופניות</Link>
      </p>

      <p className="copyright">© {new Date().getFullYear()} נתיבות ישראל · כל הזכויות שמורות</p>

      <style jsx>{`
        .footer {
          margin-top: clamp(1.5rem, 4vw, 2.5rem);
          padding: clamp(1rem, 3vw, 1.5rem) 0 0;
          border-top: 1px solid var(--ni-border);
          color: var(--ni-muted);
          text-align: center;
          font-size: clamp(0.9rem, 1.2vw, 1.25rem);
        }

        .brand {
          margin-top: clamp(0.9rem, 2.5vw, 1.2rem);
        }

        .brand-link {
          display: inline-block;
          text-decoration: none;
          line-height: 1.25;
        }

        .brand-by {
          font-weight: 600;
          font-size: clamp(0.85rem, 1.1vw, 1.25rem);
          margin-bottom: clamp(0.15rem, 0.4vw, 0.25rem);
          background: linear-gradient(90deg, #fff3b0, #ffe88a, #d4a017);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          opacity: 0.9;
        }

        .brand-name {
          font-weight: 800;
          font-size: clamp(1.6rem, 3.5vw, 2.4rem);
          background: linear-gradient(90deg, #ffd700, #fff6c3, #d4a017);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 clamp(2px, 0.6vw, 4px) rgba(255, 215, 0, 0.55);
        }

        .brand-tagline {
          font-weight: 600;
          font-size: clamp(0.95rem, 1.4vw, 1.35rem);
          background: linear-gradient(90deg, #ffd700, #fff6c3, #d4a017);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .brand-tagline span {
          text-decoration: underline;
        }

        .footer-links {
          margin: clamp(0.8rem, 2.5vw, 1.2rem) 0 clamp(0.3rem, 1vw, 0.5rem);
          font-size: clamp(0.8rem, 1.1vw, 1.1rem);
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
        }

        .footer-links a,
        p {
          color: #ffd86b;
          text-decoration: none;
          margin-inline: clamp(0.3rem, 0.8vw, 0.6rem);
        }

        .footer-links a:hover {
          text-decoration: underline;
        }

        .sep {
          opacity: 0.6;
          margin-right: 0.5rem;
          margin-left: 0.5rem;
        }

        .copyright {
          font-size: clamp(0.75rem, 1vw, 1rem);
          margin: 0;
        }

        @media (max-width: 640px) {
          .footer {
            margin-top: 1.1rem;
            padding: 0.7rem 0 0.85rem;
            font-size: 0.84rem;
          }

          .brand {
            margin-top: 0.55rem;
          }

          .brand-link {
            line-height: 1.14;
          }

          .brand-by {
            font-size: 0.72rem;
            margin-bottom: 0.08rem;
          }

          .brand-name {
            font-size: 1.5rem;
          }

          .brand-tagline {
            font-size: 0.78rem;
          }

          .footer-links {
            margin: 0.6rem 0 0.28rem;
            font-size: 0.74rem;
            line-height: 1.35;
            gap: 0.12rem;
          }

          .footer-links a {
            margin-inline: 0.18rem;
          }

          .sep {
            margin-right: 0.18rem;
            margin-left: 0.18rem;
          }

          .copyright {
            font-size: 0.68rem;
          }
        }
      `}</style>
    </footer>
  )
}
