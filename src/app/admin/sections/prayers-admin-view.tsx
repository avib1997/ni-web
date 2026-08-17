// file: src/app/admin/sections/prayers-admin-view.tsx
'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import PrayersEditorModal from './prayers-editor-modal'
import PrayersHelpDialog from './PrayersHelpDialog'
import { LS, load } from '../types'

type PrayersApiResponse = {
  rows: PrayerRow[]
  displayNames?: DisplayNames
  shabbatExtras?: ShabbatExtras
  shabbatLayout?: ShabbatBlock[]
  weekdayNote?: string
}

// —— טיפוסים כמו בדף הראשי ——
type DayType = 'WEEKDAY' | 'FRIDAY' | 'SHABBAT' | 'HOLIDAY'
type PrayerRow = { dayType: DayType; shacharit: string; mincha: string; maariv: string; notes?: string }
type DisplayNames = { shacharit?: string; mincha?: string; maariv?: string }
type ShabbatBlockKind = 'HEADER' | 'PRAYER' | 'NOTE'
type ShabbatBlock = { id: string; kind: ShabbatBlockKind; title?: string; name?: string; value?: string; text?: string }
type ShabbatExtras = { kiddushaNote1?: string; kiddushaNote2?: string; kiddushaRabba?: string; avotBanin?: string; motzashA?: string; motzashB?: string }

const dotBreak = (s?: string) => (s ?? '').replace(/(?<!\d)\.(?!\d)/g, '.\n')

const LAT = 31.748
const LON = 34.988
const TZID = 'Asia/Jerusalem'

/** yyyy-mm-dd מתוך Date */
const toISODate = (d: Date) => d.toISOString().split('T')[0]

/** להוסיף/להחסיר ימים מתאריך (לשימוש למציאת שבת הקרובה) */
const addDays = (d: Date, days: number) => {
  const nd = new Date(d)
  nd.setDate(nd.getDate() + days)
  return nd
}

/** מקבל זמן ISO מה־API + הסט בדקות ומחזיר "שעה:דקה" בעברית */
const offsetISOToHM = (iso?: string, offsetMinutes = 0): string => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  d.setMinutes(d.getMinutes() + offsetMinutes)
  return d.toLocaleTimeString('he-IL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

const DAY_ORDER: DayType[] = ['WEEKDAY', 'FRIDAY', 'SHABBAT', 'HOLIDAY']
const mapToRows = (map: Partial<Record<DayType, PrayerRow>>): PrayerRow[] => DAY_ORDER.map((d) => map[d]).filter(Boolean) as PrayerRow[]

export default function PrayersAdminView() {
  const [prayersMap, setPrayersMap] = useState<Partial<Record<DayType, PrayerRow>>>({})
  const [displayNames, setDisplayNames] = useState<DisplayNames>({})
  const [shabbatExtras, setShabbatExtras] = useState<ShabbatExtras | undefined>(undefined)
  const [shabbatLayout, setShabbatLayout] = useState<ShabbatBlock[] | undefined>(undefined)
  const [weekdayNote, setWeekdayNote] = useState<string>('')
  const [open, setOpen] = useState(false)
  const [parsha, setParsha] = useState<string>('')
  const [loadingData, setLoadingData] = useState(true)
  const [minDelay, setMinDelay] = useState(true)
  const loading = loadingData || minDelay

  const [helpOpen, setHelpOpen] = useState(false) // ← חדש

  // const weekdayRef = useRef<HTMLElement | null>(null)
  const shabbatRef = useRef<HTMLElement | null>(null)

  const fetchParsha = useCallback(async () => {
    try {
      const shabApiUrl = `https://www.hebcal.com/shabbat?cfg=json&geo=pos&latitude=${LAT}&longitude=${LON}&tzid=${encodeURIComponent(TZID)}&M=on&lg=he`

      const res = await fetch(shabApiUrl)
      if (!res.ok) return

      const data = await res.json()
      type HebcalItem = { category?: string; hebrew?: string; title?: string }
      const items: HebcalItem[] = data.items || []
      const parshaItem = items.find((it) => it.category === 'parashat')

      if (parshaItem) {
        setParsha(parshaItem.hebrew || parshaItem.title || '')
      }
    } catch (e) {
      console.error('Failed loading parsha in admin view', e)
    }
  }, [])
  // שמירה עננית מרכזית – תמיד כותב ל /api/prayers (DynamoDB)
  const saveToCloud = useCallback(
    async (override?: {
      prayersMap?: Partial<Record<DayType, PrayerRow>>
      shabbatExtras?: ShabbatExtras | undefined
      shabbatLayout?: ShabbatBlock[] | undefined
      displayNames?: DisplayNames
      weekdayNote?: string
    }) => {
      const map = override?.prayersMap ?? prayersMap
      const extras = override?.shabbatExtras ?? shabbatExtras ?? {}
      const layout = override?.shabbatLayout ?? shabbatLayout ?? []
      const dnames = override?.displayNames ?? displayNames
      const note = override?.weekdayNote ?? weekdayNote

      const payload = {
        rows: mapToRows(map),
        displayNames: dnames,
        shabbatExtras: extras,
        shabbatLayout: layout,
        shabbatTitle: 'תפילות שבת',
        weekdayNote: note
      }

      try {
        const res = await fetch('/api/prayers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        if (!res.ok) {
          console.error('Failed to save prayers to cloud, status =', res.status)
        }
      } catch (e) {
        console.error('Failed to save prayers to cloud', e)
      }
    },
    [prayersMap, shabbatExtras, shabbatLayout, displayNames, weekdayNote]
  )

  useEffect(() => {
    const t = setTimeout(() => setMinDelay(false), 1000)
    return () => clearTimeout(t)
  }, [])

  const normalizeDayType = (val: string): DayType | undefined => {
    switch (val.toUpperCase()) {
      case 'WEEKDAY':
        return 'WEEKDAY'
      case 'FRIDAY':
        return 'FRIDAY'
      case 'SHABBAT':
        return 'SHABBAT'
      case 'HOLIDAY':
        return 'HOLIDAY'
      default:
        return undefined
    }
  }

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/prayers', { cache: 'no-store' })
        console.log('GET /api/prayers status =', res.status)

        if (!res.ok) throw new Error('bad')

        const data: PrayersApiResponse = await res.json()
        console.log('GET /api/prayers data =', data)

        const map: Partial<Record<DayType, PrayerRow>> = {}
        for (const r of data.rows) {
          const key = normalizeDayType(r.dayType as string)
          if (!key) {
            console.warn('Unknown dayType from API:', r.dayType, 'row:', r)
            continue
          }
          map[key] = { ...r, dayType: key }
        }

        setPrayersMap(map)
        setDisplayNames(data.displayNames ?? {})
        setShabbatExtras(data.shabbatExtras)
        setShabbatLayout(data.shabbatLayout)
        setWeekdayNote(data.weekdayNote ?? '')
      } catch (e) {
        console.error('FAILED to load /api/prayers', e)

        const localRows = load(LS.PRAYERS, [] as PrayerRow[])
        const localMeta = load(
          LS.META,
          {} as {
            displayNames?: DisplayNames
            shabbatExtras?: ShabbatExtras
            shabbatLayout?: ShabbatBlock[]
            weekdayNote?: string
          }
        )

        console.log('[prayers-admin-view] local rows raw =', localRows)
        console.log('[prayers-admin-view] local meta raw =', localMeta)

        const localMap: Partial<Record<DayType, PrayerRow>> = {}
        for (const r of localRows) {
          const key = normalizeDayType(r.dayType as string)
          if (!key) continue
          localMap[key] = { ...r, dayType: key }
        }

        console.log('[prayers-admin-view] local map normalized =', localMap)
        console.log('[prayers-admin-view] local shabbat layout =', localMeta.shabbatLayout)

        setPrayersMap(localMap)
        setDisplayNames(localMeta.displayNames ?? {})
        setShabbatExtras(localMeta.shabbatExtras)
        setShabbatLayout(localMeta.shabbatLayout)
        setWeekdayNote(localMeta.weekdayNote ?? '')
      } finally {
        setLoadingData(false)
      }
    })()
  }, [])

  type ZmanimApi = { times?: Record<string, string> }

  const updateShabbatByZmanimAndParsha = useCallback(async () => {
    try {
      const today = new Date()
      const day = today.getDay() // 0 = ראשון ... 6 = שבת

      // שבת הקרובה
      const daysUntilShabbat = (6 - day + 7) % 7
      const shabbatDate = addDays(today, daysUntilShabbat)
      const fridayDate = addDays(shabbatDate, -1)

      const fridayISO = toISODate(fridayDate)
      const shabbatISO = toISODate(shabbatDate)

      // זמנים לשישי ולשבת מתוך /api/zmanim
      const [friRes, shabRes] = await Promise.all([
        fetch(`/api/zmanim?date=${fridayISO}&lat=${LAT}&lon=${LON}&tzid=${TZID}`, { cache: 'no-store' }),
        fetch(`/api/zmanim?date=${shabbatISO}&lat=${LAT}&lon=${LON}&tzid=${TZID}`, { cache: 'no-store' })
      ])

      if (friRes.ok && shabRes.ok) {
        const fri: ZmanimApi = (await friRes.json()) as ZmanimApi
        const shab: ZmanimApi = (await shabRes.json()) as ZmanimApi

        const friSunsetISO = fri.times?.sunset
        const shabSunsetISO = shab.times?.sunset
        const shabSofShmaISO = shab.times?.sofZmanShmaGRA ?? shab.times?.sofZmanShma ?? shab.times?.sofZmanShmaMGA

        console.log('[zmanim] raw:', {
          fridayISO,
          shabbatISO,
          friSunsetISO,
          shabSunsetISO,
          shabSofShmaISO
        })

        if (!friSunsetISO || !shabSunsetISO || !shabSofShmaISO) {
          console.warn('[zmanim] חסרים זמנים בסיסיים (שקיעה/סוף קריאת שמע) – לא מרענן')
        } else {
          // חישוב זמנים אוטומטי בלבד – בלי להסתמך על מה שהיה ב-DB
          const shacharitTime = offsetISOToHM(shabSofShmaISO, -48) // 50 דק' לפני סוף קר״ש הגר״א
          const minchaA = offsetISOToHM(shabSunsetISO, -57) // מנחה א׳: שעה לפני שקיעה
          const minchaB = offsetISOToHM(shabSunsetISO, -32) // מנחה ב׳: 35 דק׳ לפני שקיעה
          const motzashA = offsetISOToHM(shabSunsetISO, +43) // מעריב מוצ״ש א׳: 40 דק׳ אחרי שקיעה
          const motzashB = offsetISOToHM(shabSunsetISO, +59) // מעריב מוצ״ש ב׳: 56 דק׳ אחרי שקיעה

          console.log('[zmanim] computed:', {
            shacharitTime,
            minchaA,
            minchaB,
            motzashA,
            motzashB
          })

          let nextMapLocal: Partial<Record<DayType, PrayerRow>> = {}
          let nextExtrasLocal: ShabbatExtras = shabbatExtras ?? {}

          setPrayersMap((prev) => {
            const next: Partial<Record<DayType, PrayerRow>> = { ...prev }

            // -------- שישי --------
            next.FRIDAY = {
              dayType: 'FRIDAY',
              // שחרית של יום שישי נשארת כמו שהגבת – כל השאר מחושב
              shacharit: prev.FRIDAY?.shacharit ?? '',
              mincha: offsetISOToHM(friSunsetISO, -22), // מנחה ערב שב״ק: 25 דק׳ לפני שקיעה
              maariv: offsetISOToHM(friSunsetISO, +33), // מעריב ליל שב״ק: 30 דק׳ אחרי שקיעה
              notes: prev.FRIDAY?.notes
            }

            // -------- שבת --------
            const minchaParts = [minchaA, minchaB].filter(Boolean)
            const maarivParts = [motzashA, motzashB].filter(Boolean)

            next.SHABBAT = {
              dayType: 'SHABBAT',
              shacharit: shacharitTime, // 50 דק׳ לפני סוף זמן קר״ש
              mincha: minchaParts.join(' | '),
              maariv: maarivParts.join(' | '),
              notes: prev.SHABBAT?.notes
            }

            // תוספות שבת – מעדכן מוצ״ש א/ב לפי החישוב
            nextExtrasLocal = {
              ...(shabbatExtras ?? {}),
              motzashA,
              motzashB
            }
            setShabbatExtras(nextExtrasLocal)

            nextMapLocal = next
            return next
          })

          // שמירה לענן אחרי שה־state עודכן
          await saveToCloud({
            prayersMap: nextMapLocal,
            shabbatExtras: nextExtrasLocal
          })
        }
      }

      await fetchParsha()
    } catch (e) {
      console.error('Failed to auto-calc Shabbat times in admin view', e)
    }
  }, [shabbatExtras, saveToCloud, fetchParsha])

  useEffect(() => {
    void fetchParsha()
  }, [fetchParsha])

  // אחרי שנטענו את הנתונים מהענן – מחשבים תמיד שבת קרובה ושומרים לענן
  // useEffect(() => {
  //   if (loadingData) return
  //   void updateShabbatByZmanimAndParsha()
  // }, [loadingData, updateShabbatByZmanimAndParsha])

  // const label = (n: 'shacharit' | 'mincha' | 'maariv') =>
  //   displayNames[n]?.trim() ||
  //   (n === 'shacharit' ? 'שחרית'
  //   : n === 'mincha' ? 'מנחה'
  //   : 'מעריב')
  const splitAB = (s?: string) =>
    (s ?? '')
      .split(/[|,/]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10)
  const firstTime = (s?: string) => splitAB(s)[0] || ''
  const timesFrom = (v?: string) => splitAB(v)
  // const hasAnyTimes = (row?: PrayerRow) => !!row && (row.shacharit?.trim() || row.mincha?.trim() || row.maariv?.trim())
  const hasAnyShabbatContent = ({ fri, shab, extras, layout }: { fri?: PrayerRow; shab?: PrayerRow; extras?: ShabbatExtras; layout?: ShabbatBlock[] }) => {
    if (layout?.length) return layout.some((b) => (b.kind === 'PRAYER' && !!b.value?.trim()) || (b.kind === 'NOTE' && !!b.text?.trim()))
    return Boolean(
      firstTime(fri?.mincha) ||
      firstTime(fri?.maariv) ||
      shab?.shacharit?.trim() ||
      shab?.mincha?.trim() ||
      extras?.kiddushaNote1?.trim() ||
      extras?.kiddushaNote2?.trim() ||
      extras?.kiddushaRabba?.trim() ||
      extras?.avotBanin?.trim() ||
      extras?.motzashA?.trim() ||
      extras?.motzashB?.trim()
    )
  }

  // function BoardList({ row }: { row?: PrayerRow }) {
  //   const times = (k: 'shacharit' | 'mincha' | 'maariv') => splitAB(row?.[k])
  //   const items = [
  //     { title: label('shacharit'), vals: times('shacharit') },
  //     { title: label('mincha'), vals: times('mincha') },
  //     { title: label('maariv'), vals: times('maariv') }
  //   ]
  //   return (
  //     <ul className="board-list">
  //       {items.map(({ title, vals }) => (
  //         <li key={title}>
  //           <div className="board-row">
  //             <div className="board-row__label">{title}</div>
  //             <div className="board-dots" />
  //             <div className="board-row__times">
  //               {vals.length === 0 ?
  //                 <span>—</span>
  //               : vals.length === 1 ?
  //                 <span className="slot-pill">{vals[0]}</span>
  //               : <>
  //                   <span className="first-time">
  //                     <b>מנין א׳&nbsp;:</b> {vals[0]}
  //                   </span>
  //                   <div className="more-times">
  //                     {vals.slice(1).map((t, i) => (
  //                       <div key={`${title}-more-${i}`}>
  //                         <b>מנין {['ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳'][i] || i + 2}&nbsp;:</b> {t}
  //                       </div>
  //                     ))}
  //                   </div>
  //                 </>
  //               }
  //             </div>
  //           </div>
  //         </li>
  //       ))}
  //     </ul>
  //   )
  // }

  function ShabbatTemplate({ fri, shab, extras, layout }: { fri?: PrayerRow; shab?: PrayerRow; extras?: ShabbatExtras; layout?: ShabbatBlock[] }) {
    if (layout?.length) {
      return (
        <div className="shab-board">
          {layout.map((b) => {
            if (b.kind === 'HEADER')
              return (
                <div key={b.id} className="board-subtitle">
                  {b.title}
                </div>
              )
            if (b.kind === 'NOTE')
              return (
                <div key={b.id} className="shab-note">
                  <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{dotBreak(b.text)}</pre>
                </div>
              )
            const vals = timesFrom(b.value)
            const rowClass = vals.length > 1 ? 'shab-row has-multi' : 'shab-row'
            return (
              <div key={b.id} className={rowClass}>
                <div className="shab-label">{b.name ?? ''}</div>
                <div className="shab-dots" />
                <div className="shab-time">
                  {vals.length === 0 ?
                    '—'
                  : vals.length === 1 ?
                    vals[0]
                  : <>
                      <span className="first-time">
                        <b>מנין א׳&nbsp;:</b> {vals[0]}
                      </span>
                      <div className="more-times">
                        {vals.slice(1).map((t, i) => (
                          <div key={`${b.id}-m${i + 1}`}>
                            <b>מנין {['ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳'][i] || i + 2}&nbsp;:</b> {t}
                          </div>
                        ))}
                      </div>
                    </>
                  }
                </div>
              </div>
            )
          })}
        </div>
      )
    }

    // תאימות ישנה
    const shacharit = splitAB(shab?.shacharit)
    const minchaShab = splitAB(shab?.mincha)
    const top = [
      { label: 'מנחה ערב שב״ק', time: firstTime(fri?.mincha) },
      { label: 'מעריב ליל שב״ק', time: firstTime(fri?.maariv) },
      { label: 'שחרית שב״ק', time: shacharit[0] || '' }
    ]

    const notes: string[] = []
    if (extras?.kiddushaNote1?.trim()) notes.push(extras.kiddushaNote1.trim())
    if (extras?.kiddushaNote2?.trim()) notes.push(extras.kiddushaNote2.trim())
    if (notes.length === 0 && extras?.kiddushaRabba)
      notes.push(
        ...extras.kiddushaRabba
          .split(/\||\n/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10)
      )

    const hasAvot = !!extras?.avotBanin?.trim()
    const bottom: { label: string; times: string[] }[] = []

    if (minchaShab.length > 0) {
      bottom.push({ label: 'מנחה שב״ק', times: minchaShab })
    }

    const motzashTimes: string[] = []
    if (extras?.motzashA?.trim()) motzashTimes.push(extras.motzashA.trim())
    if (extras?.motzashB?.trim()) motzashTimes.push(extras.motzashB.trim())

    if (motzashTimes.length > 0) {
      bottom.push({ label: 'מעריב מוצאי שב״ק', times: motzashTimes })
    }

    return (
      <div className="shab-board">
        {top.map((r, i) => (
          <div key={`t-${i}`} className="shab-row">
            <div className="shab-label">{r.label}</div>
            <div className="shab-dots" />
            <div className="shab-time">{r.time || '—'}</div>
          </div>
        ))}
        {notes.map((t, i) => (
          <div key={`n-${i}`} className="shab-note">
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{dotBreak(t)}</pre>
          </div>
        ))}
        {hasAvot && (
          <div className="shab-row">
            <div className="shab-label">אבות ובנים</div>
            <div className="shab-dots" />
            <div className="shab-time">{extras!.avotBanin}</div>
          </div>
        )}
        {bottom.map((r, i) => {
          const vals = r.times
          const rowClass = vals.length > 1 ? 'shab-row has-multi' : 'shab-row'
          return (
            <div key={`b-${i}`} className={rowClass}>
              <div className="shab-label">{r.label}</div>
              <div className="shab-dots" />
              <div className="shab-time">
                {vals.length === 0 ?
                  '—'
                : vals.length === 1 ?
                  vals[0]
                : <>
                    <span className="first-time">
                      <b>מנין א׳&nbsp;:</b> {vals[0]}
                    </span>
                    <div className="more-times">
                      {vals.slice(1).map((t, idx) => (
                        <div key={`b-${i}-m${idx + 1}`}>
                          <b>מנין {['ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳'][idx] || idx + 2}&nbsp;:</b> {t}
                        </div>
                      ))}
                    </div>
                  </>
                }
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // const openWeekday = (mode: 'preview' | 'print') => {
  //   const card = weekdayRef.current
  //   if (!card) return

  //   const listHTML = card.querySelector('.board-list')?.outerHTML ?? ''
  //   const noteHTML = weekdayNote.trim() ? `<div class="note"><pre>${dotBreak(weekdayNote)}</pre></div>` : ''
  //   const heroSrc = `${location.origin}/hero-banner.png`
  //   const today = new Date().toLocaleDateString('he-IL', { day: '2-digit', month: 'long', year: 'numeric' })

  //   const html = buildWeekdayHTML({ listHTML, noteHTML, heroSrc, today, preview: mode === 'preview' })

  //   const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
  //   window.open(url, '_blank', 'noopener,noreferrer,width=900,height=1000')
  // }

  // const printWeekday = () => openWeekday('print')

//   function buildWeekdayHTML({ listHTML, noteHTML, heroSrc, today, preview }: { listHTML: string; noteHTML: string; heroSrc: string; today: string; preview: boolean }) {
//     return `<!doctype html><html lang="he" dir="rtl"><head>
// <meta charset="utf-8"><title>זמני תפילה – ימי חול</title>
// <style>
// :root{ --fs:30px; --fs-note:22px; }
// @page { size: A4; margin: 0; }  /* בלי מרווחי מדפסת */
// *{ box-sizing:border-box; -webkit-print-color-adjust:exact; print-color-adjust:exact; font-family:auto; }
// body, html, div, span, h1, h2, h3, h4, h5, h6, p, pre, ul, li, button { font-family:auto !important; }
// html,body{ margin:0; height:100%; background:#f7f7f7; color:#111; }
// img{ max-width:100%; display:block }
// .page{
//   width:210mm; height:297mm; margin:0 auto; padding:10mm; border-radius:25px;
//   background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#b5b5b5,#3a3a3a) border-box;
//   border:6px solid transparent; box-shadow:0 0 0 1px #9a9a9a inset;
//   overflow:hidden; display:flex; flex-direction:column; gap:6mm; page-break-inside:avoid; break-inside:avoid-page;
// }
// .header{ text-align:center; margin-top:2mm }
// .logo{ width:100%; max-height:40mm; object-fit:contain; margin:0 auto 4mm }

// /* כותרת פנימית */
// .inner-header{ text-align:center; justify-content:center; margin:0 0 8px }
// .inner-title{ font-weight:900; font-size:var(--fs); letter-spacing:.2px ;justify-self: center;}
// .inner-subtitle{ font-weight:600; font-size:13px; opacity:.8; margin-top:2px }
// .inner-rule{ height:1px; background:#e2e2e2; margin:6px 0 10px }

// /* רשימה ויישור בייסליין */
// .card{ border:2px solid #c9c9c9; border-radius:25px; background:#fff; padding:10px 12px; }
// .board-list{ list-style:none; padding:20px; margin:20px; display:grid; gap:10px }
// .board-row{ display:grid; grid-template-columns:auto 1fr auto; align-items:baseline; gap:0; padding:3px 0; }
// .board-row__label{ font-weight:800; font-size:var(--fs); padding-inline-end:10px; white-space:nowrap; align-self:baseline; }
// .board-dots{ height:0; align-self:baseline; border-bottom:1.6px dotted currentColor; opacity:.95; position:relative; top:.22em; margin:0; }
// .board-row__times{ font-weight:900; font-size:var(--fs); padding-inline-start:10px; align-self:baseline; }
// .board-row__times .first-time{ display:inline; }
// .board-row__times .more-times{ display:grid; gap:4px; margin-top:4px; }

// .slot-pill{ display:inline-block; vertical-align:baseline; line-height:1.15; font-size:inherit; padding:1px 6px; border:1px solid #777; border-radius:6px; }

// .note{ margin-top:8px; text-align:center; font-weight:800; font-size:25px }
// .note pre{ margin:0; white-space:pre-wrap; font:inherit }

// .footer{ margin-top:auto; padding-top:6mm; border-top:1px solid #9a9a9a; text-align:center }
// .ft-title{ margin:0 0 3px; font-weight:900; font-size:15px }
// .footer .row{ display:flex; flex-wrap:wrap; justify-content:center; gap:4px 8px; font-size:12.5px; line-height:1.4 }
// .footer .sep{ opacity:.5; margin:0 4px }

// @media print{
//   html, body{ margin:0; width:210mm; height:297mm; }
//   .page{ height:268mm; box-shadow:none; page-break-inside:avoid; page-break-after:avoid; }
//   .topbar{ display:none !important; }
// }
// .topbar{ position:sticky; top:0; text-align:center; margin:-6mm -8mm 6mm; padding:6px 0;
//   background:#f1f1f1; border-bottom:1px solid #ddd; font-size:12px; ${preview ? '' : 'display:none;'} }
// .btn{ display:inline-block; padding:6px 10px; border:1px solid #888; border-radius:6px; cursor:pointer }
// </style>
// </head>
// <body>
//   <div class="page">
//     <div class="topbar">${preview ? 'תצוגה מוקדמת — ' : ''}${preview ? '<button class="btn" onclick="window.print()">הדפס / הורד PDF</button>' : ''}</div>
//     <div class="header"><img src="${heroSrc}" alt="לוגו" class="logo" /></div>

//     <div class="card">
//       <div class="inner-title">זמני התפילה – ימי חול</div>
//       ${listHTML}
//       <div class="inner-rule"></div>
//       ${noteHTML}
//     </div>

//     <div class="inner-header">
//       <div class="inner-subtitle">עודכן ב־${today}</div>
//       <div class="inner-rule"></div>
//     </div>

//     <div class="footer" aria-label="מידע תרומות">
//       <h2 class="ft-title">מידע תרומות</h2>
//       <div class="row">רחוב רב חנינא 17<span class="sep">|</span>רמת נתיבות ישראל<span class="sep">|</span>רמה ד׳ 4<span class="sep">|</span>בית שמש</div>
//       <div class="row">ע״ר: 580796092<span class="sep">|</span>בנק: מרכנתיל [17]<span class="sep">|</span>סניף: 725<span class="sep">|</span>חשבון: 0150025655<span class="sep">|</span>מספר קופה בנדרים: 4078</div>
//     </div>
//   </div>

//   <script>
//   (function normalizeWeekdayTimes(){
//     document.querySelectorAll('.board-row').forEach(row=>{
//       const times = row.querySelector('.board-row__times');
//       if(!times) return;
//       const multi = times.querySelector(':scope > .board-multi, :scope > .more-times'); // תמיכה דו-כיוונית
//       if(!multi) return;
//       const first = multi.firstElementChild;
//       if(!first) return;
//       const span = document.createElement('span');
//       span.className = 'first-time';
//       span.innerHTML = first.innerHTML;
//       times.insertBefore(span, multi);
//       first.remove();
//       multi.classList.add('more-times');
//       (multi as HTMLElement).style.display = 'grid';
//       (multi as HTMLElement).style.gap = '4px';
//     });
//   })();
//   </script>

//   <script>
//   (function autoFit(){
//     const page = document.querySelector('.page');
//     const root = document.documentElement;
//     let fs = 30, MIN=12, MAX=34;
//     const set = v => { root.style.setProperty('--fs', v+'px'); root.style.setProperty('--fs-note',(v*0.73)+'px'); };
//     set(fs);
//     let guard=0;
//     while(page.scrollHeight > page.clientHeight && fs>MIN && guard++<200){ set(--fs); }
//     guard=0;
//     while(page.scrollHeight <= page.clientHeight-12 && fs<MAX && guard++<200){ set(++fs); }
//     if (!${preview ? 'true' : 'false'}) { window.print(); setTimeout(()=>window.close(),600); }
//   })();
//   </script>

// </body></html>`
//   }

  const openShabbat = (mode: 'preview' | 'print') => {
    const card = shabbatRef.current
    if (!card) return

    const shabHTML = card.querySelector('.shab-board')?.outerHTML
    if (!shabHTML) {
      alert('לא נמצאה תכולת שבת/חג להצגה')
      return
    }

    const heroSrc = `${location.origin}/hero-banner.png`
    const today = new Date().toLocaleDateString('he-IL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })

    const html = buildShabbatHTML({
      shabHTML,
      heroSrc,
      today,
      preview: mode === 'preview'
    })

    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    // חלון חדש עם ההדפסה/תצוגה
    window.open(url, '_blank', 'noopener,noreferrer,width=900,height=1000')
  }

  // const printShabbat = () => openShabbat('print')

  function buildShabbatHTML({ shabHTML, heroSrc, today, preview }: { shabHTML: string; heroSrc: string; today: string; preview: boolean }) {
    return `<!doctype html><html lang="he" dir="rtl"><head>
<meta charset="utf-8"><title>זמני תפילה – שבת / חג</title>
<style>
:root{ --fs:30px; --fs-note:20px; }
@page { size: A4; margin: 0; }
*{ box-sizing:border-box; -webkit-print-color-adjust:exact; print-color-adjust:exact; font-family:auto; }
html,body{ margin:0; height:100%; background:#f7f7f7; color:#111; }
img{ max-width:100%; display:block }

.page{
  width:210mm; height:297mm; margin:0 auto; padding:9mm; border-radius:25px;
  background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#b5b5b5,#3a3a3a) border-box;
  border:6px solid transparent; box-shadow:0 0 0 1px #9a9a9a inset;
  overflow:hidden; display:flex; flex-direction:column; gap:6mm;
}
.header{ text-align:center; margin-top:2mm }
.logo{ width:100%; max-height:45mm; object-fit:contain; margin:0 auto 0mm }
.card{ border:2px solid #c9c9c9; border-radius:25px; background:#fff; padding:8px 12px; }

.inner-header{ text-align:center; margin:0 0 6px }
.inner-title{ font-weight:900; font-size:calc(var(--fs)*0.9); letter-spacing:.2px ;justify-self: center;}
.inner-subtitle{ font-weight:600; font-size:13px; opacity:.8; margin-top:2px }
.inner-rule{ height:1px; background:#e2e2e2; margin:4px 0 8px }

/* שבת/חג */
.shab-board{ list-style:none; padding:20px; margin:20px; display:grid; gap:10px }
.board-subtitle{ grid-column:1 / -1; text-align:center; font-weight:900; font-size:calc(var(--fs)*1.2); margin:8px 0 4px; text-decoration:underline; underline-offset:6px; justify-self: center;}

.shab-row{ display:grid; grid-template-columns:auto 1fr auto; align-items:baseline; gap:0; padding:2px 0; }
.shab-label{ font-weight:800; font-size:var(--fs); padding-inline-end:8px; white-space:nowrap; align-self:baseline; }
.shab-dots{ height:0; align-self:baseline; border-bottom:1.6px dotted currentColor; opacity:.95; position:relative; top:.22em; margin:0; }
.shab-time{ font-weight:900; font-size:var(--fs); padding-inline-start:8px; align-self:baseline; }

.shab-time .first-time{ display:inline; }
.shab-time .more-times{ display:grid; gap:4px; margin-top:4px; }
.shab-note{ grid-column:1 / -1; justify-self:center; width:100%; }
.shab-note pre{ margin:0; white-space:pre-wrap; font:inherit; font-size:var(--fs-note); text-align:center; }

.footer{ margin-top:auto; padding-top:5mm; border-top:1px solid #9a9a9a; text-align:center }
.ft-title{ margin:0 0 3px; font-weight:900; font-size:15px }
.footer .row{ display:flex; flex-wrap:wrap; justify-content:center; gap:4px 8px; font-size:12.5px; line-height:1.4 }
.footer .sep{ opacity:.5; margin:0 4px }

@media print{ html, body{ margin:0; width:210mm; height:297mm; } .page{ box-shadow:none; page-break-inside:avoid; page-break-after:avoid; } .topbar{ display:none !important; } }
.topbar{ position:sticky; top:0; text-align:center; margin:-10mm -10mm 6mm; padding:6px 0; background:#f1f1f1; border-bottom:1px solid #ddd; font-size:12px; ${preview ? '' : 'display:none;'} }
.btn{ display:inline-block; padding:6px 10px; border:1px solid #888; border-radius:6px; cursor:pointer }
</style>
</head>
<body>
  <div class="page">
    <div class="topbar">${preview ? 'תצוגה מוקדמת — ' : ''}${preview ? '<button class="btn" onclick="window.print()">הדפס / הורד PDF</button>' : ''}</div>
    <div class="header"><img src="${heroSrc}" alt="לוגו" class="logo" /></div>
    <div class="card">${shabHTML}</div>

    <div class="inner-header">
      <div class="inner-subtitle">עודכן ב־${today}</div>
      <div class="inner-rule"></div>
    </div>

    <div class="footer" aria-label="מידע תרומות">
      <h2 class="ft-title">מידע תרומות</h2>
      <div class="row">רחוב רב חנינא 17<span class="sep">|</span>רמת נתיבות ישראל<span class="sep">|</span>רמה ד׳ 4<span class="sep">|</span>בית שמש</div>
      <div class="row">ע״ר: 580796092<span class="sep">|</span>בנק: מרכנתיל [17]<span class="sep">|</span>סניף: 725<span class="sep">|</span>חשבון: 0150025655<span class="sep">|</span>מספר קופה בנדרים: 4078</div>
    </div>
  </div>

  <script>
  (function normalizeTimes(){
    document.querySelectorAll('.shab-row .shab-time').forEach(el=>{
      const grid = el.querySelector(':scope > div');
      if(!grid) return;
      const first = grid.firstElementChild;
      if(!first) return;
      const span = document.createElement('span');
      span.className = 'first-time';
      span.innerHTML = first.innerHTML;
      el.insertBefore(span, grid);
      first.remove();
      grid.classList.add('more-times');
      (grid as HTMLElement).style.display = 'grid';
      (grid as HTMLElement).style.gap = '4px';
    });
  })();
  </script>

  <script>
  (function autoFit(){
    const page = document.querySelector('.page');
    const docEl = document.documentElement;
    const MAX_FS = 34, MIN_FS = 12;
    let fs = 30;
    const set = v => { docEl.style.setProperty('--fs', v+'px'); docEl.style.setProperty('--fs-note',(v*0.7)+'px'); };
    set(fs);
    let guard=0;
    while (page.scrollHeight > page.clientHeight && fs > MIN_FS && guard++ < 200) { set(--fs); }
    guard=0;
    while (page.scrollHeight <= page.clientHeight - 12 && fs < MAX_FS && guard++ < 200) { set(++fs); }
    if (!${preview ? 'true' : 'false'}) { window.print(); setTimeout(()=>window.close(),600); }
  })();
  </script>

</body></html>`
  }

  return (
    <section id="board-admin">
      <div
        className="prayers-admin-header"
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingInline: '60px',
          minHeight: 40,
          width: '100%',
          justifySelf: 'stretch'
        }}
      >
        <button
          type="button"
          className="icon-btn icon-btn--edit"
          onClick={() => setOpen(true)}
          aria-label="עריכה"
          title="עריכת זמני תפילה"
          style={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)'
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </svg>
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => setHelpOpen(true)}
          style={{
            position: 'absolute',
            left: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            minWidth: 110,
            padding: '6px 12px',
            fontSize: '0.9rem',
            borderRadius: 999,
            border: '1px solid rgba(255, 215, 0, 0.9)',
            background:
              'radial-gradient(circle at 25% 20%, rgba(120, 20, 50, 0.25), transparent 70%), ' +
              'radial-gradient(circle at 70% 80%, rgba(90, 0, 40, 0.25), transparent 80%), ' +
              'linear-gradient(135deg, #20000e, #2b0016, #4a0f2f, #20000e)',
            color: '#ffd700',
            WebkitTextFillColor: '#ffd700',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontWeight: 700
          }}
        >
          הסבר לגבאי
        </button>
      </div>
      <div className="h2 board-main-title">זמני התפילות שב&quot;ק פרשת {parsha || '—'}</div>
      <div className="board-grid prayers-admin-grid">
        {/* Weekday hidden for now */}
        {/*
        <article className="board-card" ref={weekdayRef}>
          <header className="board-title">תפילות חול</header>
          <div style={{ gap: 12, display: 'flex' }}>
            <button type="button" className="btn print-btn" onClick={() => openWeekday('print')}>
              להדפסה ימי חול
            </button>
          </div>
          {loading ?
            <div className="pb-loading">
              <div className="pb-spin" aria-label="טוען ימי חול" />
            </div>
          : <>
              {hasAnyTimes(prayersMap.WEEKDAY) ?
                <BoardList row={prayersMap.WEEKDAY} />
              : <p style={{ margin: 0, color: '#666' }}>לא הוזנו זמני תפילה לימות החול.</p>}
              {weekdayNote.trim() ?
                <div className="time-pill" style={{ marginTop: 10, width: '100%' }}>
                  <div className="time-value" style={{ textAlign: 'center' }}>
                    <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{dotBreak(weekdayNote)}</pre>
                  </div>
                </div>
              : null}
            </>
          }
        </article>
        */}
        {/* שבת/חג */}
        <article ref={shabbatRef}>
          {loading ?
            <div className="pb-loading">
              <div className="pb-spin" aria-label="טוען שבת/חג" />
            </div>
          : hasAnyShabbatContent({ fri: prayersMap.FRIDAY, shab: prayersMap.SHABBAT, extras: shabbatExtras, layout: shabbatLayout }) ?
            <ShabbatTemplate fri={prayersMap.FRIDAY} shab={prayersMap.SHABBAT} extras={shabbatExtras} layout={shabbatLayout} />
          : <p style={{ margin: 0, color: '#666' }}>לא הוזנו זמני/הודעות לשבת או חג.</p>}

          {!loading && (
            <div className="board-actions">
              <button type="button" className="btn print-btn" onClick={() => openShabbat('print')}>
                להדפסה שבת/חג
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => void updateShabbatByZmanimAndParsha()}>
                רענון זמנים
              </button>
            </div>
          )}
        </article>
      </div>
      <PrayersEditorModal
        open={open}
        onClose={() => {
          setOpen(false)
          setTimeout(() => location.reload(), 200)
        }}
      />
      <PrayersHelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <style jsx>{`
        .edit-fab {
          position: sticky;
          inset-inline-start: 0;
          bottom: -8px;
          margin-inline-start: -8px;
          transform: translateY(-12px);
          z-index: 5;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          font-weight: 800;
          background: #0b63ff;
          color: #fff;
          border: 0;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);
          cursor: pointer;
        }
        .edit-fab:hover {
          filter: brightness(1.05);
        }

        .pb-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 0;
        }
        .pb-spin {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.25);
          border-top-color: #ffd700;
          animation: pb-rot 0.9s linear infinite;
        }
        @keyframes pb-rot {
          to {
            transform: rotate(360deg);
          }
        }

        .board-list {
          list-style: none;
          padding: 20px;
          margin: 20px;
          display: grid;
          gap: 10px;
        }
        .board-row {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: baseline;
          gap: 0;
          padding: 3px 0;
        }
        .board-row__label {
          font-weight: 800;
          font-size: 30px;
          padding-inline-end: 10px;
          white-space: nowrap;
          align-self: baseline;
        }
        .board-dots {
          height: 0;
          align-self: baseline;
          border-bottom: 1.6px dotted currentColor;
          opacity: 0.95;
          position: relative;
          top: 0.22em;
          margin: 0;
        }
        .board-row__times {
          font-weight: 900;
          font-size: 30px;
          padding-inline-start: 10px;
          align-self: baseline;
        }
        .slot-pill {
          font-size: inherit;
          padding: 1px 6px;
          border: 1px solid #777;
          border-radius: 6px;
          line-height: 1.15;
        }
        .more-times {
          display: grid;
          gap: 4px;
          margin-top: 4px;
        }

        .shab-board {
          display: grid;
          margin: 0.9375rem;
          padding: 0.9375rem;
          gap: 0.9375rem;
          list-style: none;
        }

        .board-main-title {
          font-size: clamp(1.35rem, 3.2vw, 2.9rem);
          line-height: 1.05;
          font-weight: 900;
          background: linear-gradient(90deg, #ffd700, #fff6c3, #d4a017);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          text-shadow:
            0 1px 0 rgba(255, 255, 255, 0.18),
            0 2px 0 rgba(15, 28, 48, 0.16),
            0 0 4px rgba(255, 215, 0, 0.35);
        }

        :global(#board-admin) {
          margin: 1.5rem 0;
          padding: 0;
          border: 0;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          overflow: visible;
        }

        :global(#board-admin::before),
        :global(#board-admin::after) {
          content: none !important;
          display: none !important;
        }

        .prayers-admin-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .board-actions {
          display: flex;
          gap: 12px;
          justify-self: center;
          margin-top: 1rem;
          flex-wrap: wrap;
        }

        .board-subtitle {
          grid-column: 1 / -1;
          text-align: center;
          font-weight: 700;
          color: #2c4466;
          -webkit-text-fill-color: #2c4466;
          margin: clamp(0.4rem, 0.9vw, 0.5625rem) 0;
          justify-self: center;
          font-size: clamp(0.95rem, 1.05vw, 1.05rem);
        }

        .shab-board {
          display: grid;
          margin: clamp(0.65rem, 1.25vw, 0.9375rem);
          padding: clamp(0.65rem, 1.25vw, 0.9375rem);
        }

        .shab-row {
          --shab-scale-size: calc(clamp(1.35rem, 3.2vw, 2.9rem) * 0.6);
          font-size: var(--shab-scale-size);
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: baseline;
          gap: clamp(0.65rem, 1.25vw, 0.9375rem);
          padding: clamp(0.75rem, 1.3vw, 0.9375rem) clamp(1.1rem, 2.6vw, 1.875rem);
        }

        .shab-label {
          font-weight: 700;
          font-size: var(--shab-scale-size);
          white-space: nowrap;
        }

        .shab-time {
          font-weight: 800;
          font-size: var(--shab-scale-size);
        }

        .shab-dots {
          height: 0;
          border-bottom: max(0.96px, calc(var(--shab-scale-size) * 0.055)) dotted currentColor;
          opacity: 0.5;
          align-self: baseline;
          position: relative;
          top: 0.22em;
          margin: 0;
          background: none;
        }

        .shab-time .first-time {
          display: inline;
        }

        .shab-time .more-times {
          display: grid;
          gap: clamp(0.2rem, 0.55vw, 4px);
          margin-top: clamp(0.2rem, 0.55vw, 4px);
        }

        .shab-note {
          margin: clamp(0.4rem, 0.9vw, 0.5625rem) clamp(0.95rem, 2vw, 1.3125rem) 0;
          padding: clamp(0.75rem, 1.4vw, 0.9375rem) clamp(0.9rem, 1.8vw, 1.125rem);
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.05);
          font-weight: 600;
          text-align: center;
          grid-column: 1 / -1;
        }

        .shab-note pre {
          white-space: pre-wrap;
          margin: 0;
          font-family: inherit;
          font-size: clamp(0.95rem, 1.15vw, 1.05rem);
          line-height: 1.6;
          text-align: center;
        }

        .prayers-admin-title {
          background: linear-gradient(90deg, #ffd700, #fff1b8, #d4a017);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 10px rgba(255, 215, 0, 0.22);
          font-size: clamp(1.5rem, 2.8vw, 2.7rem);
          line-height: 1.08;
          font-weight: 900;
        }

        @media (min-width: 1100px) {
          .prayers-admin-grid {
            grid-template-columns: minmax(0, 1fr);
            align-items: start;
          }

          .prayers-admin-header {
            min-height: 64px;
            padding-inline: 96px;
            margin-bottom: 8px;
          }
        }
      `}</style>
    </section>
  )
}
