// file: src/components/ArtDecoButton.tsx
'use client'

import React from 'react'

// הגדרת ה-Props כדי שהכפתור יקבל טקסט, פונקציות (כמו onClick) ועוד
interface ArtDecoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export default function ArtDecoButton({ children, className = '', ...props }: ArtDecoButtonProps) {
  return (
    <>
      <button className={`art-deco-btn ${className}`} {...props}>
        <span className="btn-left"></span>
        <span className="btn-right"></span>
        <span className="btn-text">{children}</span>
      </button>

      <style jsx>{`
        .art-deco-btn {
          --border: #2c4466;
          --text: #362215;
          --btn-bg: linear-gradient(180deg, #eadcc4, #c4ae8d);

          display: inline-flex;
          all: unset;
          font-family: var(--font-frank), 'Viaoda Libre', serif;
          font-weight: bold;
          font-size: clamp(0.95rem, 1.2vw, 1.1rem);
          text-align: center;

          background: var(--btn-bg);
          color: var(--text);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);

          height: 2.18rem;
          padding: 0 2.35rem;
          position: relative;
          margin: 0 0.8rem;
          cursor: pointer;
          justify-content: center;
          align-items: center;
          flex: 0 0 auto;
          white-space: nowrap;

          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
          direction: rtl;
        }

        .btn-text {
          position: relative;
          z-index: 2;
          white-space: nowrap;
        }

        .btn-left,
        .btn-right {
          position: absolute;
          width: 1.58rem;
          height: 1.58rem;
          border-bottom: 1px solid var(--border);
          border-left: 1px solid var(--border);

          background: var(--btn-bg);
          z-index: 1;
          top: 0.31rem;
        }

        .btn-left::before,
        .btn-right::before {
          content: '';
          width: 0.75rem;
          height: 0.75rem;
          border: 1px solid var(--border);
          position: absolute;
          top: calc(1.1rem - 1px);
          left: calc(-0.18rem - 1px);
          background: var(--btn-bg, #c4ae8d);
          z-index: -1;
        }

        .btn-left::after,
        .btn-right::after {
          content: '';
          width: 0.5rem;
          height: 0.5rem;
          background: var(--border);
          position: absolute;
          top: calc(1.1rem - 1px);
          left: calc(0.18rem - 1px);
        }

        .btn-left {
          left: -0.8rem;
          transform: rotate(45deg);
        }

        .btn-right {
          right: -0.8rem;
          transform: rotate(-135deg);
        }

        /* === אפקטים במעבר עכבר ובלחיצה === */
        .art-deco-btn:hover {
          transform: scale(1.04) translateY(-3px);
          box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
        }

        .art-deco-btn:active {
          transform: scale(0.98) translateY(1px);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
        }

        @media (max-width: 640px) {
          .art-deco-btn {
            font-size: 0.84rem;
            height: 1.82rem;
            padding: 0 1.55rem;
            margin: 0 0.45rem;
            max-width: 100%;
            white-space: nowrap;
          }

          .btn-text {
            white-space: nowrap;
          }

          .btn-left,
          .btn-right {
            width: 1.02rem;
            height: 1.02rem;
            top: 0.4rem;
          }

          .btn-left::before,
          .btn-right::before {
            width: 0.46rem;
            height: 0.46rem;
            top: calc(0.72rem - 1px);
            left: calc(-0.24rem - 1px);
          }

          .btn-left::after,
          .btn-right::after {
            width: 0.3rem;
            height: 0.3rem;
            top: calc(0.72rem - 1px);
            left: calc(0.02rem - 1px);
          }

          .btn-left {
            left: -0.5rem;
          }

          .btn-right {
            right: -0.5rem;
          }
        }
      `}</style>
    </>
  )
}
