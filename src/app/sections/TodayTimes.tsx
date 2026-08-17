// file: src/app/sections/TodayTimes.tsx
'use client'
import { useEffect, useState } from 'react'

type Zmanim = {
  alotHashachar?: string
  sunrise?: string
  solarNoon?: string
  minchaGedola?: string
  sunset?: string
  tzeit6?: string
  sofShma?: string
  sofTfila?: string
}

export default function TodayTimes() {
  const [zmanim, setZmanim] = useState<Zmanim | null>(null)
  const [err, setErr] = useState('')
  const [readyDelay, setReadyDelay] = useState(false)
  const [readyData, setReadyData] = useState(false)
  const loading = !(readyDelay && readyData)

  useEffect(() => {
    const timer = setTimeout(() => setReadyDelay(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  const isoToHM = (iso?: string) => {
    if (!iso) return '—'
    const d = new Date(iso)
    return d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  // שורה עברית/לועזית ליום
  const today = new Date()
  const numberToHebrew = (num: number) =>
    [
      '',
      'א׳',
      'ב׳',
      'ג׳',
      'ד׳',
      'ה׳',
      'ו׳',
      'ז׳',
      'ח׳',
      'ט׳',
      'י׳',
      'יא׳',
      'יב׳',
      'יג׳',
      'יד׳',
      'טו׳',
      'טז׳',
      'יז׳',
      'יח׳',
      'יט׳',
      'כ׳',
      'כא׳',
      'כב׳',
      'כג׳',
      'כד׳',
      'כה׳',
      'כו׳',
      'כז׳',
      'כח׳',
      'כט׳',
      'ל׳'
    ][num] || String(num)
  const heb = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(today)
  const hebLine = `${numberToHebrew(parseInt(heb.find((p) => p.type === 'day')?.value || '0', 10))} ${heb.find((p) => p.type === 'month')?.value || ''} — ${
    heb.find((p) => p.type === 'weekday')?.value || ''
  }`
  const gregLine = new Intl.DateTimeFormat('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(today)

  useEffect(() => {
    async function load() {
      try {
        setErr('')
        const lat = 31.748,
          lon = 34.988,
          tzid = 'Asia/Jerusalem'
        const todayISO = new Date().toISOString().split('T')[0]
        const res = await fetch(`/api/zmanim?date=${todayISO}&lat=${lat}&lon=${lon}&tzid=${tzid}`, { cache: 'no-store' })
        if (!res.ok) throw new Error('zmanim fetch failed')
        const d = await res.json()
        setZmanim({
          alotHashachar: d.times?.alotHaShachar || d.times?.dawn,
          sunrise: d.times?.sunrise,
          solarNoon: d.times?.chatzot || d.times?.solarNoon,
          sunset: d.times?.sunset,
          minchaGedola: d.times?.minchaGedola,

          // סוף זמן קריאת שמע – קודם גר״א (sofZmanShma), אחר כך נפילה למ״גא אם חסר
          sofShma: d.times?.sofZmanShma || d.times?.sofZmanShmaGRA || d.times?.sofZmanShmaMGA,

          // אם גם סוף זמן תפילה אתה רוצה לפי גר״א – שנה גם כאן:
          sofTfila: d.times?.sofZmanTfilla || d.times?.sofZmanTfillaGRA || d.times?.sofZmanTfillaMGA,

          tzeit6: d.times?.tzeit7083deg || d.times?.beinHaShmashos
        })
      } catch {
        setErr('תקלה בטעינת זמני היום.')
        setZmanim(null)
      } finally {
        setReadyData(true)
      }
    }
    load()
    const t = setInterval(load, 6 * 60 * 60 * 1000)
    return () => clearInterval(t)
  }, [])

  const tiles: Array<[string, string]> = [
    ['עלות השחר', isoToHM(zmanim?.alotHashachar)],
    ['נץ החמה', isoToHM(zmanim?.sunrise)],
    ['סוף זמן ק״ש', isoToHM(zmanim?.sofShma)],
    ['סוף זמן תפילה', isoToHM(zmanim?.sofTfila)],
    ['חצות היום', isoToHM(zmanim?.solarNoon)],
    ['מנחה גדולה', isoToHM(zmanim?.minchaGedola)],
    ['שקיעה', isoToHM(zmanim?.sunset)],
    ['צאת כוכבים', isoToHM(zmanim?.tzeit6)]
  ]

  return (
    <section className="card" id="today">
      <div className="h2" style={{ marginBottom: '0.25rem', textAlign: 'center', fontSize: '1.8rem' }}>
        זמני היום
      </div>
      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <div
          style={{
            fontWeight: 800,
            background: 'linear-gradient(90deg,#ffd700,#fff6c3,#d4a017)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 6px rgba(255,215,0,0.6)',
            fontSize: '2rem',
            marginBottom: 4
          }}
        >
          {hebLine}
        </div>
        <div style={{ fontWeight: 600, color: '#ffd700', textShadow: '0 0 1px rgba(255,215,0,0.5)' , fontSize: '1.5rem' }}>{gregLine}</div>
      </div>
      <div className="times-wrap times-wrap--grid8" aria-label="זמני היום (הלכתיים)">
        {tiles.map(([label, val]) => (
          <div className={`time-pill ${loading ? 'is-loading' : 'is-ready'}`} key={label}>
            {loading ? (
              <div className="spinner" aria-label="טוען"></div>
            ) : (
              <>
                <div className="time-label">{label}</div>
                <div className="time-value">{val}</div>
              </>
            )}
          </div>
        ))}
      </div>
      {err ? <p style={{ color: '#ffb7b7', textAlign: 'center', marginTop: 8 }}>{err}</p> : null}
    </section>
  )
}
