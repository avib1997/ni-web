// File: src/app/sections/DonationStrip.tsx
'use client'
import React from 'react'

type DonationData = {
  addressLine: Array<string | null | undefined>
  bankLine: Array<string | null | undefined>
}

const DATA: DonationData = {
  // שורה 1 – כתובת/מיקום (החלף לפי הצורך)
  addressLine: ['רחוב רב חנינא 17', 'רמת נתיבות ישראל', 'רמה ד׳ 4', 'בית שמש'],

  // שורה 2 – פרטי בנק / תרומה (החלף לפי הצורך)
  bankLine: ['ע״ר: 580796092', 'בנק: מרכנתיל [17]', 'סניף: 725', 'חשבון: 0150025655', 'מספר קופה בנדרים: 4078']
}

export default function DonationStrip() {
  const { addressLine, bankLine } = DATA
  return (
    <section id="donations" className="card" dir="rtl">
      <h2 className="h2" style={{ marginTop: 0, textAlign: 'center' }}>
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
          padding-top: 12px;
        }
        .row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 10px;
          align-items: baseline;
          justify-content: center;
          font-size: 22px;
          line-height: 1.6;
          text-align: center;
          margin: 4px 0;
          font-weight: 500;
          font-family: var(--font-frank), 'Heebo', sans-serif;
        }
        .dim {
          opacity: 0.95;
        }
        .seg {
          white-space: nowrap;
        }
        .sep {
          opacity: 0.6;
          margin: 0 6px;
          user-select: none;
        }
        @media (max-width: 640px) {
          .row {
            font-size: 14px;
          }
          .sep {
            margin: 0 4px;
          }
        }
      `}</style>
    </section>
  )
}
