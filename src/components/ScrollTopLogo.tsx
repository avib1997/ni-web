'use client'
import Image from 'next/image'
import { useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export default function ScrollTopLogo() {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  const handleClick = () => {
    if (pathname?.startsWith('/admin')) {
      router.push('/') // מעבר לדף הראשי
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' }) // גלילה רגילה
    }
  }

  return (
    <>
      {/* עיגול הלוגו */}
      <div
        ref={ref}
        className="corner-logo corner-right"
        style={{
          position: 'fixed',
          top: '2vh',
          right: '2vw',
          zIndex: 3,
          width: 'clamp(100px, 15vw, 200px)',
          height: 'auto',
          cursor: 'pointer',
          transition: 'transform 0.3s ease'
        }}
        onClick={handleClick}
        onMouseEnter={() => {
          if (ref.current) ref.current.style.transform = 'scale(1.08)'
        }}
        onMouseLeave={() => {
          if (ref.current) ref.current.style.transform = 'scale(1)'
        }}
      >
        <Image src="/ni11.png" alt="נתיבות ישראל" width={200} height={100} style={{ width: '100%', height: 'auto', display: 'block' }} priority />
      </div>

      {/* טקסט וחץ מתחת ללוגו */}
      <div
        className="scroll-text"
        style={{
          position: 'fixed',
          top: 'calc(2vh + clamp(100px, 15vw, 180px) + 10px)',
          right: '3.2vw',
          zIndex: 2,
          textAlign: 'center',
          color: '#ffd700',
          fontWeight: 700,
          fontSize: '0.95rem',
          letterSpacing: '0.03em',
          textShadow: '0 0 6px rgba(255,215,0,0.35)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px'
        }}
        onClick={handleClick}
      >
        <span>{pathname?.startsWith('/admin') ? 'חזרה לדף הראשי' : 'חזרה לראש הדף'}</span>
        <span
          className="scroll-arrow"
          style={{
            display: 'inline-block',
            fontSize: '1.3rem',
            animation: 'arrowUp 1.5s infinite ease-in-out'
          }}
        >
          ⬆
        </span>
      </div>

      <style jsx>{`
        @keyframes arrowUp {
          0%,
          100% {
            transform: translateY(0);
            opacity: 1;
          }
          50% {
            transform: translateY(-6px);
            opacity: 0.7;
          }
        }
      `}</style>
    </>
  )
}
