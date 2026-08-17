// File: src/app/sections/DonationStrip.tsx
'use client'
import React from 'react'

type DonationData = {
  addressLine: Array<string | null | undefined>
  bankLine: Array<string | null | undefined>
}

const DATA: DonationData = {
  // שורה 1 – כתובת/מיקום (החלף לפי הצורך)
  addressLine: ['רחוב רב חנינא 17', 'רמת נתיבות ישראל', 'רמה ד׳ 4', 'בית שמש', 'קו הקהילה - 073-318-3720'],

  // שורה 2 – פרטי בנק / תרומה (החלף לפי הצורך)
  bankLine: ['ע״ר: 580796092', 'בנק: מרכנתיל [17]', 'סניף: 725', 'חשבון: 0150025655', 'מספר קופה בנדרים: 4078']
}

export default function DonationStrip() {
  const { addressLine, bankLine } = DATA
  return (
    <section id="donations" className="card" dir="rtl">
      <h2 className="h2 board-main-title" style={{ marginTop: 0, textAlign: 'center' }}>
        מידע תרומות
      </h2>

      <div className="row" aria-label="פרטי כתובת">
        {addressLine.filter(Boolean).map((part, i) => (
          <span key={`addr-${i}`} className="seg">
            {part}
            {i < addressLine.filter(Boolean).length - 1 && <span className="sep">|</span>}
          </span>
        ))}
      </div>

      <div className="row dim" aria-label="פרטי בנק">
        {bankLine.filter(Boolean).map((part, i) => (
          <span key={`bank-${i}`} className="seg">
            {part}
            {i < bankLine.filter(Boolean).length - 1 && <span className="sep">|</span>}
          </span>
        ))}
      </div>

      <style jsx>{`
        #donations {
          padding-top: clamp(1.125rem, 2.5vw, 1.3125rem); /* היה 12px → ×1.5 */
        }

        .row {
          display: flex;
          flex-wrap: wrap;
          gap: clamp(0.56rem, 1.6vw, 0.7rem) clamp(0.94rem, 2.4vw, 1.1rem); /* desktop spacing */
          align-items: baseline;
          justify-content: center;
          font-size: clamp(1.6rem, 1.8vw, 1.85rem); /* desktop size */
          line-height: 1.6;
          text-align: center;
          margin: clamp(0.375rem, 1.2vw, 0.5rem) 0; /* desktop margin */
          font-weight: 500;
          font-family: var(--font-frank), 'Heebo', sans-serif;
          width: 100%;
        }

        .dim {
          opacity: 0.95;
        }

        .seg {
          white-space: nowrap;
        }

        .sep {
          opacity: 0.6;
          margin: 0 clamp(0.56rem, 1.6vw, 0.7rem); /* היה 6px → ×1.5 */
          user-select: none;
          font-size: inherit;
        }

        @media (max-width: 640px) {
          #donations {
            padding-top: 0.95rem;
            padding-left: 0.55rem;
            padding-right: 0.55rem;
          }

          .row {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 0.34rem 0.55rem;
            font-size: 0.96rem;
            line-height: 1.5;
            margin: 0.34rem 0;
          }

          .seg {
            display: inline-flex;
            align-items: center;
            white-space: nowrap;
          }

          .sep {
            margin: 0 0.34rem;
            opacity: 0.5;
          }
        }
      `}</style>
    </section>
  )
}
