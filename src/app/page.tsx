//src/app/page.tsx
'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import CommunitySection from './sections/community'
import DonationStrip from './sections/DonationStrip'
import TodayTimes from './sections/TodayTimes'
import PrayerBoard from './sections/PrayerBoard'
import AnnouncementsSection from './sections/AnnouncementsSection'
import QuickLinksSection from './sections/QuickLinksSection'
import DirectorySection from './sections/DirectorySection'
import NavTabs from './sections/NavTabs'
import Footer from './sections/Footer'
import BusinessShowcase from './sections/BusinessShowcase'

/* ------------ TYPES ------------ */
type Announcement = { id: string; title: string; body: string; createdAt: string }
type DayType = 'WEEKDAY' | 'FRIDAY' | 'SHABBAT' | 'HOLIDAY'
type PrayerRow = { dayType: DayType; shacharit: string; mincha: string; maariv: string; notes?: string }
type DisplayNames = { shacharit?: string; mincha?: string; maariv?: string }
type SpecialItem = { id: string; title: string; details?: string }
type DayOfWeek = 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT'
type ClassItem = {
  id: string
  title: string
  dayOfWeek: DayOfWeek
  time: string
  rabbiName?: string
  location?: string
  notes?: string
  order?: number
}

/* תאימות לאחור */
type ShabbatExtras = {
  kiddushaNote1?: string
  kiddushaNote2?: string
  kiddushaRabba?: string
  avotBanin?: string
  motzashA?: string
  motzashB?: string
}

/* שבת גנרי */
type ShabbatBlockKind = 'HEADER' | 'PRAYER' | 'NOTE'
type ShabbatBlock = {
  id: string
  kind: ShabbatBlockKind
  title?: string
  name?: string
  value?: string
  text?: string
}

type MetaBag = {
  displayNames?: DisplayNames
  shabbatExtras?: ShabbatExtras
  shabbatLayout?: ShabbatBlock[]
  weekdayNote?: string
}

type QuickLink = { id: string; title: string; href: string }

/* ------------ GABBAIM / ROLES (PUBLIC) ------------ */
type RoleField = { id: string; label: string; value: string }
type RoleCard = {
  id: string
  title: string
  name: string
  fields: RoleField[]
  order?: number
  avatarDataUrl?: string
  avatarUrl?: string
}

type DirectoryItem = {
  id: string
  name: string
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  address?: string
  notes?: string
  order?: number
}

function splitFullName(full?: string): { firstName: string; lastName: string } {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const parts = s.split(' ')
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  const lastName = parts.pop() as string
  return { firstName: parts.join(' '), lastName }
}

function normalizeDirectoryItem(p: DirectoryItem): DirectoryItem {
  let { firstName = '', lastName = '' } = p
  if (!firstName && !lastName && p.name) {
    const s = splitFullName(p.name)
    firstName = s.firstName
    lastName = s.lastName
  }
  const name = [firstName, lastName].filter(Boolean).join(' ')
  return { ...p, firstName, lastName, name }
}

/** מיון: שם משפחה -> שם פרטי (עברית) */
function comparePeople(a: DirectoryItem, b: DirectoryItem) {
  const coll = new Intl.Collator('he', { sensitivity: 'base' })
  const byLast = coll.compare(a.lastName || '', b.lastName || '')
  if (byLast) return byLast
  return coll.compare(a.firstName || '', b.firstName || '')
}

const LS_ROLES = 'gabbaiRoles'

/* ------------ LS KEYS ------------ */
const LS_QUICK = 'quickLinks'
const LS_ANN = 'anns'
const LS_PRAYERS = 'prayers'
const LS_META = 'prayerMeta'
const LS_CLASSES = 'classes'
const LS_ACTIVE_DAY = 'activeDayType'

/* ------------ DEFAULTS ------------ */
const DEFAULT_QUICK: QuickLink[] = [
  { id: 'd1', title: 'להו״ק נדרים ונדבות דרך נדרים פלוס לחץ כאן!', href: 'https://www.matara.pro/nedarimplus/online/?S=WCKv' },
  { id: 'd2', title: 'מניידים, חוסכים, ותורמים, בחשבון החשמל', href: 'https://matara.pro/nedarimplus/Forms/2820.html?k=364' },
  { id: 'd3', title: 'לחץ כאן לחתימה על בקשת הקצאה', href: 'https://docs.google.com/forms/d/e/1FAIpQLScfYzCVjnkNokyTEHJw6fdIaopDB0euHAokUhuamv3p62p3Ew/viewform?usp=header' }
]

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

export default function Home() {
  const [, setAnns] = useState<Announcement[]>([])
  const [, setPrayersMap] = useState<Partial<Record<DayType, PrayerRow>>>({})
  const [, setDisplayNames] = useState<DisplayNames>({})
  const [] = useState<SpecialItem[]>([])
  const [, setClasses] = useState<ClassItem[]>([])
  const [, setActiveDayManual] = useState<DayType | ''>('')
  const [, setShabbatExtras] = useState<ShabbatExtras | undefined>(undefined)
  const [, setShabbatLayout] = useState<ShabbatBlock[] | undefined>(undefined)
  const [, setQuickLinks] = useState<QuickLink[]>(DEFAULT_QUICK)
  const [, setWeekdayNote] = useState<string>('')

  const [, setZmanim] = useState<Zmanim | null>(null)
  const [, setZErr] = useState('')

  const [roles, setRoles] = useState<RoleCard[]>([])

  const [, setDirectory] = useState<DirectoryItem[]>([])

  useEffect(() => {
    const readRoles = () => {
      try {
        const raw = window.localStorage.getItem(LS_ROLES)
        const arr: RoleCard[] = raw ? JSON.parse(raw) : []
        arr.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        setRoles(arr)
      } catch {
        setRoles([])
      }
    }

    const fetchRoles = async () => {
      try {
        const res = await fetch('/api/roles', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad status')
        const { roles } = (await res.json()) as { roles?: RoleCard[] }
        const arr = Array.isArray(roles) ? roles : []
        arr.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        setRoles(arr)
        const s = JSON.stringify(arr)
        localStorage.setItem(LS_ROLES, s)
        window.dispatchEvent(new StorageEvent('storage', { key: LS_ROLES, newValue: s }))
      } catch {
        readRoles()
      }
    }

    fetchRoles()

    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_ROLES) readRoles()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // function initials(name?: string) {
  //   if (!name) return '—'
  //   const parts = name.trim().split(/\s+/).filter(Boolean)
  //   const a = parts[0]?.[0] ?? ''
  //   const b = parts[1]?.[0] ?? ''
  //   return (a + b || a).toUpperCase()
  // }

  function linkify(label: string, value: string) {
    const v = value.trim()
    if (!v) return value
    if (/^https?:\/\//i.test(v))
      return (
        <a href={v} target="_blank" rel="noopener noreferrer">
          {v}
        </a>
      )
    if (/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/i.test(v)) return <a href={`mailto:${v}`}>{v}</a>
    if (/^\+?\d[\d\s\-()]{6,}$/.test(v)) return <a href={`tel:${v.replace(/\s+/g, '')}`}>{v}</a>
    if (/^wa(\s|:)/i.test(label) || /whats/i.test(label)) {
      const num = v.replace(/[^\d+]/g, '')
      return (
        <a href={`https://wa.me/${num}`} target="_blank" rel="noopener noreferrer">
          {v}
        </a>
      )
    }
    return value
  }

  // function RolesSection() {
  //   if (!roles || roles.length === 0) return null
  //   return (
  //     <section className="card" id="roles-public" aria-label="בעלי תפקידים">
  //       <div className="h2">🤝 בעלי תפקידים</div>
  //       <div className="roles-grid">
  //         {roles.map((r) => (
  //           <article key={r.id} className="role-card role-card--v">
  //             <header className="role-header">
  //               <div className="role-title">{r.title || 'תפקיד'}</div>

  //               <div className="role-avatar-ring">
  //                 {r.avatarUrl || r.avatarDataUrl ? (
  //                   <Image src={(r.avatarUrl || r.avatarDataUrl)!} alt="" width={108} height={108} unoptimized className="role-avatar-img" />
  //                 ) : (
  //                   <div className="role-avatar-fallback">{initials(r.name)}</div>
  //                 )}
  //               </div>

  //               <div className="role-name">{r.name || '—'}</div>
  //             </header>

  //             {r.fields?.length ? (
  //               <ul className="role-fields role-fields--lite">
  //                 {r.fields.map((f) => (
  //                   <li key={f.id} className="role-field">
  //                     <span className="role-field__label">{f.label || '־'}</span>
  //                     <span className="role-field__dots" />
  //                     <span className="role-field__value">{linkify(f.label || '', f.value || '')}</span>
  //                   </li>
  //                 ))}
  //               </ul>
  //             ) : null}
  //           </article>
  //         ))}
  //       </div>
  //     </section>
  //   )
  // }
  function RolesSection() {
    if (!roles || roles.length === 0) return null

    return (
      <section className="card" id="roles-public" aria-label="בעלי תפקידים">
        <div className="h2">🤝 בעלי תפקידים</div>
        <ul className="roles-list">
          {roles.map((r) => (
            <li key={r.id} className="role-item">
              <div className="role-title">{r.title || 'תפקיד'}</div>
              <div className="role-name">{r.name || '—'}</div>

              {r.fields?.length ? (
                <ul className="role-fields">
                  {r.fields.map((f) => (
                    <li key={f.id} className="role-field-line">
                      <span className="role-field-label">{f.label || '־'}:</span>
                      <span className="role-field-value">{linkify(f.label || '', f.value || '')}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>

        <style jsx>{`
          .roles-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 16px;
          }

          .role-item {
            text-align: center;
            padding: 14px 8px;
            border-radius: 14px;
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.04));
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 4px 12px rgba(0, 0, 0, 0.3);
          }

          .role-title {
            color: #fff;
            font-weight: 700;
            font-size: 1.1rem;
            margin-bottom: 4px;
          }

          .role-name {
            color: #ffd700;
            font-weight: 800;
            font-size: 1.25rem;
            margin-bottom: 8px;
          }

          .role-fields {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            color: #ddd;
            font-size: 0.9rem;
          }

          .role-field-line {
            display: flex;
            gap: 6px;
          }

          .role-field-label {
            font-weight: 600;
          }

          .role-field-value {
            font-weight: 400;
          }
        `}</style>
      </section>
    )
  }

  useEffect(() => {
    async function load() {
      try {
        setZErr('')
        const lat = 31.748,
          lon = 34.988
        const tzid = 'Asia/Jerusalem'
        const todayISO = new Date().toISOString().split('T')[0]

        const url = `/api/zmanim?date=${todayISO}&lat=${lat}&lon=${lon}&tzid=${tzid}`
        const res = await fetch(url, { cache: 'no-store' })
        if (!res.ok) throw new Error('zmanim fetch failed')
        const data = await res.json()

        const z: Zmanim = {
          alotHashachar: data.times?.alotHaShachar || data.times?.dawn,
          sunrise: data.times?.sunrise,
          solarNoon: data.times?.chatzot || data.times?.solarNoon,
          sunset: data.times?.sunset,
          minchaGedola: data.times?.minchaGedola,
          sofShma: data.times?.sofZmanShmaMGA || data.times?.sofZmanShmaGRA,
          sofTfila: data.times?.sofZmanTfillaMGA || data.times?.sofZmanTfillaGRA,
          tzeit6: data.times?.tzeit7083deg || data.times?.beinHaShmashos
        }

        setZmanim(z)
      } catch (e) {
        console.error(e)
        setZErr('תקלה בטעינת זמני היום.')
        setZmanim(null)
      }
    }

    load()
    const timer = window.setInterval(load, 6 * 60 * 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const onStorageQuick = (e: StorageEvent) => {
      if (e.key === LS_QUICK) {
        try {
          setQuickLinks(e.newValue ? (JSON.parse(e.newValue) as QuickLink[]) : DEFAULT_QUICK)
        } catch {
          setQuickLinks(DEFAULT_QUICK)
        }
      }
    }

    ;(async () => {
      try {
        const raw = window.localStorage.getItem(LS_QUICK)
        setQuickLinks(raw ? (JSON.parse(raw) as QuickLink[]) : DEFAULT_QUICK)
      } catch {
        setQuickLinks(DEFAULT_QUICK)
      }
      if (typeof window !== 'undefined') {
        const onStorageQuick = (e: StorageEvent) => {
          if (e.key === LS_QUICK) {
            try {
              setQuickLinks(e.newValue ? (JSON.parse(e.newValue) as QuickLink[]) : DEFAULT_QUICK)
            } catch {
              setQuickLinks(DEFAULT_QUICK)
            }
          }
        }
        window.addEventListener('storage', onStorageQuick)
        window.removeEventListener('storage', onStorageQuick)
      }

      // הודעות
      try {
        ;(async () => {
          try {
            const res = await fetch('/api/announcements', { cache: 'no-store' })
            if (!res.ok) throw new Error('bad anns')
            setAnns(await res.json())
          } catch {
            setAnns([])
          }
        })()
      } catch {
        setAnns([])
      }

      // --- זמני תפילה + מטא מה-DB ---
      try {
        const res = await fetch('/api/prayers', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad')
        const data: {
          rows: PrayerRow[]
          displayNames?: DisplayNames
          shabbatExtras?: ShabbatExtras
          shabbatLayout?: ShabbatBlock[]
          weekdayNote?: string
        } = await res.json()

        const map: Partial<Record<DayType, PrayerRow>> = {}
        for (const r of data.rows) map[r.dayType] = r

        setPrayersMap(map)
        setDisplayNames(data.displayNames ?? {})
        setShabbatExtras(data.shabbatExtras)
        setShabbatLayout(data.shabbatLayout)
        setWeekdayNote(data.weekdayNote ?? '')
      } catch {
        const arrP: PrayerRow[] = JSON.parse(window.localStorage.getItem(LS_PRAYERS) ?? '[]')
        const mapP: Partial<Record<DayType, PrayerRow>> = {}
        for (const r of arrP) mapP[r.dayType] = r
        setPrayersMap(mapP)

        const rawM = window.localStorage.getItem(LS_META)
        if (rawM) {
          const parsed = JSON.parse(rawM) as MetaBag
          setDisplayNames(parsed.displayNames ?? {})
          setShabbatExtras(parsed.shabbatExtras)
          setShabbatLayout(parsed.shabbatLayout)
          setWeekdayNote(parsed.weekdayNote ?? '')
        } else {
          setDisplayNames({})
          setShabbatExtras(undefined)
          setShabbatLayout(undefined)
          setWeekdayNote('')
        }
      }

      // מצב ידני לשבת/חג
      try {
        const m = window.localStorage.getItem(LS_ACTIVE_DAY)
        setActiveDayManual(m === 'SHABBAT' || m === 'HOLIDAY' ? (m as DayType) : '')
      } catch {
        setActiveDayManual('')
      }

      // האזנה לכל השינויים
      const onStorage = (e: StorageEvent) => {
        if (e.key === LS_ANN) {
          try {
            setAnns(e.newValue ? (JSON.parse(e.newValue) as Announcement[]) : [])
          } catch {
            setAnns([])
          }
        }
        if (e.key === LS_PRAYERS) {
          try {
            const arr2: PrayerRow[] = e.newValue ? (JSON.parse(e.newValue) as PrayerRow[]) : []
            const map2: Partial<Record<DayType, PrayerRow>> = {}
            for (const r of arr2) map2[r.dayType] = r
            setPrayersMap(map2)
          } catch {
            setPrayersMap({})
          }
        }
        if (e.key === LS_META) {
          try {
            const parsed2 = e.newValue ? (JSON.parse(e.newValue) as MetaBag) : {}
            setDisplayNames(parsed2.displayNames ?? {})
            setShabbatExtras(parsed2.shabbatExtras)
            setShabbatLayout(parsed2.shabbatLayout)
            setWeekdayNote(parsed2.weekdayNote ?? '')
          } catch {
            setDisplayNames({})
            setShabbatExtras(undefined)
            setShabbatLayout(undefined)
            setWeekdayNote('')
          }
        }
        if (e.key === LS_CLASSES) {
          try {
            setClasses(e.newValue ? (JSON.parse(e.newValue) as ClassItem[]) : [])
          } catch {
            setClasses([])
          }
        }
        if (e.key === LS_ACTIVE_DAY) {
          const m2 = e.newValue
          setActiveDayManual(m2 === 'SHABBAT' || m2 === 'HOLIDAY' ? (m2 as DayType) : '')
        }
      }
      window.addEventListener('storage', onStorage)
      return () => {
        window.removeEventListener('storage', onStorage)
        window.removeEventListener('storage', onStorageQuick)
      }
    })()
  }, [])

  const LS_DIR_PING = 'directoryPing'

  useEffect(() => {
    const fetchDirectory = async () => {
      try {
        const res = await fetch('/api/directory', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad status')
        const data = (await res.json()) as { items?: DirectoryItem[] }
        const arr = (Array.isArray(data.items) ? data.items : []).map(normalizeDirectoryItem).sort(comparePeople)
        setDirectory(arr)
      } catch {
        setDirectory([])
      }
    }

    fetchDirectory()

    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_DIR_PING) fetchDirectory()
    }
    const onVis = () => {
      if (!document.hidden) fetchDirectory()
    }

    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return (
    <div className="public-root">
      <main style={{ maxWidth: 980, margin: '0 auto', padding: 16 }}>
        <Image src="/hero-banner.png" alt="תמונת רקע בית הכנסת" width={1200} height={400} className="hero-banner" priority />

        <section style={{ fontSize: '1.5rem', padding: '28px 20px', textAlign: 'center', borderRadius: 12, marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 8px' }}>ברוכים הבאים לבית הכנסת נתיבות ישראל</h2>
          <p style={{ margin: 0 }}>זמני תפילות ,הודעות ותרומות — במבט אחד</p>
        </section>

        <NavTabs />
        <TodayTimes />
        <PrayerBoard />
        <DonationStrip />
        <AnnouncementsSection />
        <QuickLinksSection />
        <CommunitySection />
        <RolesSection />
        <DirectorySection />
        <BusinessShowcase />

        <section className="card" id="coming-soon">
          <div className="h2">✨ בקרוב באתר ✨</div>
          <p style={{ marginTop: 0, marginBottom: 12, color: '#a1a0a0' }}>אנחנו ממשיכים לשדרג את אתר בית הכנסת, ובקרוב יתווספו אזורים חדשים שישדרגו את חוויית המשתמש והקהילה:</p>
          <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 8 }}>
            <li>ועוד חידושים בהמשך … </li>
          </ul>
          <p style={{ marginTop: 0, marginBottom: 12, color: '#a1a0a0', fontSize: 18 }}>להצעות שיפור והוספות שלחו ישירות לאבי ברודצקי 0545665166 BroTech660@gmail.com</p>
        </section>
        <Footer />
      </main>
    </div>
  )
}
