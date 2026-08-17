// file: src/app/sections/PrayerBoard.tsx
'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import ArtDecoButton from '@/components/ArtDecoButton' // Import custom button
import { useAppToast } from '@/hooks/useAppToast'

type DayType = 'WEEKDAY' | 'FRIDAY' | 'SHABBAT' | 'HOLIDAY'
type PrayerRow = { dayType: DayType; shacharit: string; mincha: string; maariv: string; notes?: string }
type DisplayNames = { shacharit?: string; mincha?: string; maariv?: string }

type PrayersApiResponse = {
  rows: PrayerRow[]
  displayNames?: DisplayNames
  shabbatExtras?: ShabbatExtras
  shabbatLayout?: ShabbatBlock[]
  weekdayNote?: string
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
type ShabbatBlock = { id: string; kind: ShabbatBlockKind; title?: string; name?: string; value?: string; text?: string }

const dotBreak = (s?: string) => (s ?? '').replace(/(?<!\d)\.(?!\d)/g, '.\n')
const HEB_MINYAN = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳']

const LAT = 31.748
const LON = 34.988
const TZID = 'Asia/Jerusalem'

export default function PrayerBoard() {
  const { showToast } = useAppToast()
  const [prayersMap, setPrayersMap] = useState<Partial<Record<DayType, PrayerRow>>>({})
  const [, setDisplayNames] = useState<DisplayNames>({})
  const [, setWeekdayNote] = useState('')
  const [shabbatExtras, setShabbatExtras] = useState<ShabbatExtras | undefined>()
  const [shabbatLayout, setShabbatLayout] = useState<ShabbatBlock[] | undefined>()
  const [parsha, setParsha] = useState<string>('')
  const [loadingData, setLoadingData] = useState(true)
  const [minDelay, setMinDelay] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loading = loadingData || minDelay

  useEffect(() => {
    const t = setTimeout(() => setMinDelay(false), 1000)
    return () => clearTimeout(t)
  }, [])

  // const weekdayRef = useRef<HTMLElement | null>(null)
  const shabbatRef = useRef<HTMLElement | null>(null)

  // --- טעינת נתונים מה־DB דרך /api/prayers ---
  const loadPrayersFromCloud = useCallback(async () => {
    try {
      setError(null)
      setLoadingData(true)

      const res = await fetch('/api/prayers', { cache: 'no-store' })
      if (!res.ok) {
        console.error('Failed /api/prayers, status =', res.status)
        setError('לא ניתן לטעון את זמני התפילה כעת.')
        showToast({
          message: 'לא ניתן לטעון כרגע את זמני התפילה.'
        })
        return
      }

      const data: PrayersApiResponse = await res.json()
      console.log('prayers api data:', data)

      const rows: PrayerRow[] = Array.isArray(data.rows) ? data.rows : []
      const map: Partial<Record<DayType, PrayerRow>> = {}

      for (const r of rows) {
        if (!r || !r.dayType) continue
        const key = r.dayType as DayType

        map[key] = {
          dayType: key,
          shacharit: (r.shacharit ?? '').toString(),
          mincha: (r.mincha ?? '').toString(),
          maariv: (r.maariv ?? '').toString(),
          notes: (r.notes ?? '').toString()
        }
      }

      setPrayersMap(map)
      setDisplayNames((data.displayNames ?? {}) as DisplayNames)
      setShabbatExtras((data.shabbatExtras ?? {}) as ShabbatExtras | undefined)
      setShabbatLayout((data.shabbatLayout ?? []) as ShabbatBlock[] | undefined)
      setWeekdayNote((data.weekdayNote as string) ?? '')
    } catch (err) {
      console.error('Failed to load /api/prayers', err)
      setError('אירעה תקלה בעת טעינת זמני התפילה.')
      showToast({
        message: 'אירעה תקלה בעת טעינת זמני התפילה.'
      })
    } finally {
      setLoadingData(false)
    }
  }, [showToast])

  // טעינה אוטומטית בכל רענון דף
  useEffect(() => {
    void loadPrayersFromCloud()
  }, [loadPrayersFromCloud])

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null

    const loadParsha = async () => {
      try {
        const shabApiUrl = `https://www.hebcal.com/shabbat?cfg=json&geo=pos&latitude=${LAT}&longitude=${LON}&tzid=${encodeURIComponent(TZID)}&M=on&lg=he`
        const hRes = await fetch(shabApiUrl, { cache: 'no-store' })
        if (hRes.ok) {
          const hData = await hRes.json()
          type HebcalItem = { category?: string; hebrew?: string; title?: string }
          const items: HebcalItem[] = hData.items || []
          const parshaItem = items.find((it) => it.category === 'parashat')
          setParsha(parshaItem?.hebrew || parshaItem?.title || '')
        }
      } catch (e) {
        console.error('Failed to load parsha from Hebcal', e)
      }
    }

    const scheduleNextRefresh = () => {
      const now = new Date()
      const next = new Date(now)
      next.setHours(24, 0, 5, 0)
      timeoutId = setTimeout(async () => {
        await loadParsha()
        scheduleNextRefresh()
      }, next.getTime() - now.getTime())
    }

    void loadParsha()
    scheduleNextRefresh()

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [])

  // ---- תצוגה מוקדמת / הדפסה לחול ----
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
  // @page { size: A4; margin: 0; }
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
  // .inner-header{ text-align:center; justify-content:center; margin:0 0 8px }
  // .inner-title{ font-weight:900; font-size:var(--fs); letter-spacing:.2px;justify-self: center;}
  // .inner-subtitle{ font-weight:600; font-size:13px; opacity:.8; margin-top:2px }
  // .inner-rule{ height:1px; background:#e2e2e2; margin:6px 0 10px }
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
  //       const multi = times.querySelector(':scope > .board-multi, :scope > .more-times');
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

  // --- שבת/חג: תצוגה מוקדמת / יצוא PDF ---
  const openShabbat = (mode: 'preview' | 'print') => {
    const card = shabbatRef.current
    if (!card) return

    const shabHTML = card.querySelector('.shab-board')?.outerHTML
    if (!shabHTML) {
      showToast({
        message: 'לא נמצאה תכולת שבת או חג להצגה.'
      })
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
    window.open(url, '_blank', 'noopener,noreferrer,width=900,height=1000')
  }

  const printShabbat = () => openShabbat('print')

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
.shab-board{ list-style:none; padding:20px; margin:20px; display:grid; gap:10px }
.board-subtitle{ grid-column:1 / -1; text-align:center; font-weight:900; font-size:calc(var(--fs)*1.2); margin:8px 0 4px; text-decoration:underline; underline-offset:6px;justify-self: center; }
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

  // const hasAnyTimes = (row?: PrayerRow) => !!(row && (row.shacharit?.trim() || row.mincha?.trim() || row.maariv?.trim()))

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
  //                     <b>מנין {HEB_MINYAN[0] || 1}&nbsp;:</b> {vals[0]}
  //                   </span>
  //                   <div className="more-times">
  //                     {vals.slice(1).map((t, i) => (
  //                       <div key={`${title}-more-${i}`}>
  //                         <b>מנין {HEB_MINYAN[i + 1] || i + 2}&nbsp;:</b> {t}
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
                  <pre className="shab-note__pre">{dotBreak(b.text)}</pre>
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
                        <b>מנין {HEB_MINYAN[0] || 1}&nbsp;:</b> {vals[0]}
                      </span>
                      <div className="more-times">
                        {vals.slice(1).map((t, i) => (
                          <div key={`${b.id}-m${i + 1}`}>
                            <b>מנין {HEB_MINYAN[i + 1] || i + 2}&nbsp;:</b> {t}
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
    const bottom: { label: string; time?: string }[] = []
    if (minchaShab[0]) bottom.push({ label: 'מנחה שב״ק א׳', time: minchaShab[0] })
    if (minchaShab[1]) bottom.push({ label: 'מנחה שב״ק ב׳', time: minchaShab[1] })
    if (extras?.motzashA) bottom.push({ label: 'מעריב מוצאי שב״ק א׳', time: extras.motzashA })
    if (extras?.motzashB) bottom.push({ label: 'מעריב מוצאי שב״ק ב׳', time: extras.motzashB })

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
            <pre className="shab-note__pre">{dotBreak(t)}</pre>
          </div>
        ))}
        {hasAvot && (
          <div className="shab-row">
            <div className="shab-label">אבות ובנים</div>
            <div className="shab-dots" />
            <div className="shab-time">{extras!.avotBanin}</div>
          </div>
        )}
        {bottom.map((r, i) => (
          <div key={`b-${i}`} className="shab-row">
            <div className="shab-label">{r.label}</div>
            <div className="shab-dots" />
            <div className="shab-time">{r.time || '—'}</div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <section className="card" id="board">
      <div className="h2 board-main-title">זמני התפילות שב&quot;ק פרשת {parsha || '—'}</div>{' '}
      {error && (
        <p className="pb-msg pb-msg--error" role="alert" aria-live="polite">
          {error}
        </p>
      )}
      <div className="board-grid board-grid--single">
        {/* <article className="board-card" ref={weekdayRef}>
          <header className="board-title">
            <span className="board-title__main">תפילות חול</span>
          </header>
          <div className="board-actions">
            <button type="button" className="btn print-btn" onClick={printWeekday}>
              להדפסה ימי חול
            </button>
            <button type="button" className="btn print-btn" onClick={() => openWeekday('preview')}>
              תצוגה מוקדמת
            </button>
          </div>
          {loading ?
            <div className="pb-loading">
              <div className="pb-spin" aria-label="טוען ימי חול" />
            </div>
          : <>
              {hasAnyTimes(prayersMap.WEEKDAY) ?
                <BoardList row={prayersMap.WEEKDAY} />
              : <p className="board-empty">לא הוזנו זמני תפילה לימות החול.</p>}
              {weekdayNote.trim() ?
                <div className="time-pill board-note">
                  <div className="time-value board-note__value">
                    <pre className="board-note__pre">{dotBreak(weekdayNote)}</pre>
                  </div>
                </div>
              : null}
            </>
          }
        </article> */}

        <article ref={shabbatRef}>
          {/* <header className="board-title">
            <span className="board-title__main">תפילות שבת / חג</span>
            {parsha ?
              <span className="board-title__sub">{parsha}</span>
            : null}
          </header> */}
          {loading ?
            <div className="pb-loading">
              <div className="pb-spin" aria-label="טוען שבת/חג" />
            </div>
          : (
            hasAnyShabbatContent({
              fri: prayersMap.FRIDAY,
              shab: prayersMap.SHABBAT,
              extras: shabbatExtras,
              layout: shabbatLayout
            })
          ) ?
            <ShabbatTemplate fri={prayersMap.FRIDAY} shab={prayersMap.SHABBAT} extras={shabbatExtras} layout={shabbatLayout} />
          : <p className="board-empty">לא הוזנו זמני/הודעות לשבת או חג.</p>}

          {!loading && (
            <div className="board-actions">
              <ArtDecoButton type="button" onClick={printShabbat}>
                להדפסה
              </ArtDecoButton>

              {/* <button type="button" className="btn print-btn" onClick={() => openShabbat('preview')}>
                תצוגה מוקדמת
              </button> */}
            </div>
          )}
        </article>
      </div>
      <style jsx>{`
        .board-main-title {
          font-size: clamp(1.35rem, 3.2vw, 2.9rem);
          line-height: 1.05;
          font-weight: 900;
          color: #2c4466;
          -webkit-text-fill-color: #2c4466;
          background: none;
          text-shadow:
            0 1px 0 rgba(255, 255, 255, 0.18),
            0 2px 0 rgba(15, 28, 48, 0.16);
        }

        .board-grid--single {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .board-title {
          display: grid;
          justify-items: center;
          gap: 0.2rem;
        }

        .board-title__main {
          display: block;
        }

        .board-title__sub {
          display: block;
          font-size: 0.72em;
          line-height: 1.2;
          opacity: 0.92;
        }

        .board-actions {
          display: flex;
          gap: 12px;
          justify-self: center;
          margin-top: 1rem;
          flex-wrap: wrap;
        }
        .board-empty {
          margin: 0;
          color: #666;
          font-size: calc(clamp(1rem, 1.15vw, 1.1rem) * 1.5);
          justify-self: center;
          text-align: center;
        }

        .board-note {
          margin-top: 10px;
          width: 100%;
        }

        .board-note__value {
          text-align: center;
        }

        .board-note__pre {
          white-space: pre-wrap;
          margin: 0;
          font-family: inherit;
        }

        .shab-note__pre {
          white-space: pre-wrap;
          margin: 0;
          font-family: inherit;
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

        @media (max-width: 640px) {
          :global(#board) {
            margin: 0.85rem 0;
            padding: 0.95rem 0.55rem 1rem;
            border-radius: 18px;
          }

          :global(#board > .h2) {
            font-size: 1.02rem;
            line-height: 1.24;
            margin-bottom: 0.72rem;
            text-align: center;
          }

          :global(#board .pb-msg) {
            width: 100%;
            max-width: fit-content;
            line-height: 1.35;
            padding: 0.62rem 0.72rem;
            margin: 0 0 0.72rem;
          }

          .board-actions {
            width: 100%;
            justify-content: center;
            align-items: center;
            margin-top: 0.42rem;
            margin-bottom: 0.42rem;
            gap: 0.42rem;
          }

          .board-empty {
            font-size: 0.82rem;
            line-height: 1.45;
          }

          .board-note {
            margin-top: 0.45rem;
          }

          .board-note__pre,
          .shab-note__pre {
            font-size: 0.8rem;
            line-height: 1.5;
          }

          :global(#board .board-grid) {
            gap: 0.85rem !important;
          }

          :global(#board .board-card) {
            width: 100%;
            padding: 0.82rem 0.7rem;
            border-radius: 12px;
          }

          :global(#board .board-title) {
            font-size: 0.96rem;
            line-height: 1.18;
            margin-bottom: 0.28rem;
          }

          :global(#board .print-btn) {
            width: 100%;
            max-width: 9rem;
            padding: 0.48rem 0.65rem;
            font-size: 1.1rem;
          }

          :global(#board .board-list),
          :global(#board .shab-board) {
            margin: 0.22rem 30px 0;
            /* padding: 0; */
            /* gap: 0.48rem; */
          }

          :global(#board .board-row),
          :global(#board .shab-row) {
            padding: 0.52rem 0.48rem;
            border-radius: 10px;
          }

          :global(#board .board-row) {
            grid-template-columns: auto minmax(1.8rem, 1fr) auto;
            column-gap: 0.28rem;
            align-items: baseline;
          }

          :global(#board .shab-row) {
            grid-template-columns: auto minmax(1.8rem, 1fr) auto;
            column-gap: 0.28rem;
            align-items: baseline;
          }

          :global(#board .board-row__label),
          :global(#board .board-row__times),
          :global(#board .shab-label),
          :global(#board .shab-time),
          :global(#board .board-subtitle) {
            font-size: 1.1rem;
          }

          :global(#board .board-row__label),
          :global(#board .shab-label) {
            white-space: nowrap;
          }

          :global(#board .board-row__times),
          :global(#board .shab-time) {
            min-width: 0;
            text-align: left;
          }

          :global(#board .board-dots),
          :global(#board .shab-dots) {
            top: 0.18em;
            opacity: 0.56;
          }

          :global(#board .board-row__times .more-times),
          :global(#board .shab-time .more-times) {
            gap: 0.18rem;
            margin-top: 0.18rem;
          }

          :global(#board .board-subtitle) {
            margin: 0.12rem 0 0.04rem;
          }
        }

        @keyframes pb-rot {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </section>
  )
}
