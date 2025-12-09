'use client'

export default function ScrollLeftCredit() {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const section = document.querySelector('#bs-scope')
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div
      className="corner-logo corner-left"
      style={{
        position: 'fixed',
        top: '4vh',
        left: '2vw',
        zIndex: 3,
        textAlign: 'center',
        cursor: 'pointer',
        lineHeight: 1.4,
        maxWidth: '22vw',
        marginBottom: '0px',
        paddingBottom: '0px'
      }}
    >
      <a
        href="#bs-scope"
        onClick={handleClick}
        style={{
          textDecoration: 'none',
          background: 'linear-gradient(90deg, #ffd700, #fff6c3, #d4a017)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textShadow: '0 0 6px rgba(255, 215, 0, 0.6)',
          display: 'inline-block'
        }}
      >
        <div
          style={{
            fontSize: 'clamp(10px, 1.2vw, 14px)',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #fff3b0, #ffe88a, #d4a017)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: 0.85,
            lineHeight: 1.3
          }}
        >
          <span style={{ display: 'block' }}>רוצה שגם</span>
          <span style={{ display: 'block' }}>העסק שלך יופיע כאן?</span>
        </div>

        <div
          style={{
            fontSize: 'clamp(20px, 1.4vw, 45px)',
            fontWeight: 800,
            background: 'linear-gradient(90deg, #ffd700, #fff6c3, #d4a017)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 6px rgba(255, 215, 0, 0.7)'
          }}
        >
          פרסום עסקים בקהילה
        </div>

        <div
          style={{
            fontSize: 'clamp(8px, 1vw, 12px)',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #fff3b0, #ffe88a, #d4a017)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: 0.85
          }}
        >
          חשיפה. חיבור. תמיכה הדדית.
          <br />
          לחץ כאן לפרטים
        </div>
        <div
          style={{
            marginTop: '1px',
            fontSize: '.7rem',
            color: '#ffd700',
            textShadow: '0 0 6px rgba(255,215,0,0.5)',
            animation: 'arrowDown 1.5s infinite ease-in-out',
            marginBottom: '0px',
            paddingBottom: '0px'
          }}
        >
          ⬇
        </div>
      </a>
    </div>
  )
}
