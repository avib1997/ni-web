// File: src/app/admin/sections/prayers-admin.tsx
'use client'
import { useCallback, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { useAppToast } from '@/hooks/useAppToast'
import { DayType, DisplayNames, MetaBag, PrayerRow, ShabbatBlock, ShabbatBlockKind, ShabbatExtras, dotBreak, emptyRow, LABELS, LS, save, load } from '../types'

// ה־handle שהמודאל משתמש בו
export type PrayersAdminHandle = {
  save: () => Promise<void>
  isDirty?: () => boolean
  focusFirst?: () => void
}

type PrayersAdminProps = object

// --------- קבועים ועזרי זמנים (כמו ב־view) ---------
const LAT = 31.748
const LON = 34.988
const TZID = 'Asia/Jerusalem'

type ZmanimApi = { times?: Record<string, string> }

/** yyyy-mm-dd מתוך Date */
function toISODate(d: Date): string {
  return d.toISOString().split('T')[0]!
}

/** להוסיף/להחסיר ימים מתאריך (למציאת שבת הקרובה) */
function addDays(d: Date, days: number): Date {
  const nd = new Date(d)
  nd.setDate(nd.getDate() + days)
  return nd
}

/** מקבל זמן ISO מה־API + הסט בדקות ומחזיר "שעה:דקה" בעברית */
function offsetISOToHM(iso?: string, offsetMinutes = 0): string {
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

// helper: בניית לייאאוט ראשוני משורות קיימות (אוטומטיות)
function buildInitialShabbatLayout(opts: { title: string; fridayRow?: PrayerRow; shabbatRow?: PrayerRow; extras?: ShabbatExtras }): ShabbatBlock[] {
  const blocks: ShabbatBlock[] = []
  const { title, fridayRow, shabbatRow, extras } = opts

  // כותרת ראשית
  blocks.push({
    id: crypto.randomUUID(),
    kind: 'HEADER',
    title: title || 'תפילות שבת / חג'
  })

  // ---- ערב שבת (שישי) ----
  if (fridayRow?.mincha?.trim()) {
    blocks.push({
      id: crypto.randomUUID(),
      kind: 'PRAYER',
      name: 'מנחה ערב שב״ק',
      value: fridayRow.mincha.trim()
    })
  }

  if (fridayRow?.maariv?.trim()) {
    blocks.push({
      id: crypto.randomUUID(),
      kind: 'PRAYER',
      name: 'מעריב ליל שב״ק',
      value: fridayRow.maariv.trim()
    })
  }

  // ---- שבת עצמה ----
  if (shabbatRow?.shacharit?.trim()) {
    blocks.push({
      id: crypto.randomUUID(),
      kind: 'PRAYER',
      name: 'שחרית שב״ק',
      value: shabbatRow.shacharit.trim()
    })
  }

  if (shabbatRow?.mincha?.trim()) {
    blocks.push({
      id: crypto.randomUUID(),
      kind: 'PRAYER',
      name: 'מנחה שב״ק',
      value: shabbatRow.mincha.trim()
    })
  }

  // ---- מעריב מוצאי שבת – בלוק אחד עם כמה מינינים ----
  const motzashTimes: string[] = []
  if (extras?.motzashA?.trim()) motzashTimes.push(extras.motzashA.trim())
  if (extras?.motzashB?.trim()) motzashTimes.push(extras.motzashB.trim())

  if (motzashTimes.length > 0) {
    blocks.push({
      id: crypto.randomUUID(),
      kind: 'PRAYER',
      name: 'מעריב מוצ״ש',
      value: motzashTimes.join(' | ') // למשל "17:17 | 17:33"
    })
  }

  return blocks
}

const PrayersAdmin = forwardRef<PrayersAdminHandle, PrayersAdminProps>(function PrayersAdmin(_props, ref) {
  const [rows, setRows] = useState<PrayerRow[]>([])
  const [displayNames, setDisplayNames] = useState<DisplayNames>({})
  const [shabbatExtras, setShabbatExtras] = useState<ShabbatExtras>({})
  const [weekdayNote, setWeekdayNote] = useState('')
  const [shabbatLayout, setShabbatLayout] = useState<ShabbatBlock[]>([])
  const [shabbatTitle, setShabbatTitle] = useState('תפילות שבת / חג')

    const [ok, setOk] = useState(false)
    const [ready, setReady] = useState(false)
    const firstPrayersLoadRef = useRef(true)

  const dirtyRef = useRef(false)
  useEffect(() => {
    dirtyRef.current = true
  }, [rows, displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote])

  const firstInputRef = useRef<HTMLInputElement | null>(null)

  const putPrayersSilent = useCallback(async () => {
    const payload = { rows, displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote }
    try {
      if (!ready || !ok) return
      const res = await fetch('/api/prayers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('bad')
    } catch {
      // שקט
    }
  }, [rows, displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote, ready, ok])

  useEffect(() => {
    setOk(typeof window !== 'undefined' && localStorage.getItem(LS.ADMIN_AUTH) === '1')
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready || !ok) return
    if (firstPrayersLoadRef.current) {
      firstPrayersLoadRef.current = false
      return
    }
    const t = setTimeout(() => void putPrayersSilent(), 800)
    return () => clearTimeout(t)
  }, [rows, displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote, ready, ok, putPrayersSilent])

  useEffect(() => {
    if (!ready || !ok) return
    ;(async () => {
      try {
        const res = await fetch('/api/prayers', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad status')
        const data = (await res.json()) as {
          rows: PrayerRow[]
          displayNames?: DisplayNames
          shabbatExtras?: ShabbatExtras
          shabbatLayout?: ShabbatBlock[]
          shabbatTitle?: string
          weekdayNote?: string
        }

        const ensureAll: PrayerRow[] = (['WEEKDAY', 'FRIDAY', 'SHABBAT'] as DayType[]).map((t) => data.rows.find((r) => r.dayType === t) ?? emptyRow(t))

        const fridayRow = ensureAll.find((r) => r.dayType === 'FRIDAY')
        const shabbatRow = ensureAll.find((r) => r.dayType === 'SHABBAT')
        const extras = data.shabbatExtras ?? {}
        const title = data.shabbatTitle ?? 'תפילות שבת / חג'

        const layoutFromServer = data.shabbatLayout ?? []
        const finalLayout = layoutFromServer && layoutFromServer.length > 0 ? layoutFromServer : buildInitialShabbatLayout({ title, fridayRow, shabbatRow, extras })

        setRows(ensureAll)
        setDisplayNames(data.displayNames ?? {})
        setShabbatExtras(extras)
        setShabbatTitle(title)
        setShabbatLayout(finalLayout)
        setWeekdayNote(data.weekdayNote ?? '')
        dirtyRef.current = false
      } catch {
        const fromLs = load(LS.PRAYERS, [] as PrayerRow[])
        const ensureAll: PrayerRow[] = (['WEEKDAY', 'FRIDAY', 'SHABBAT'] as DayType[]).map((t) => fromLs.find((r) => r.dayType === t) ?? emptyRow(t))

        const meta = load(LS.META, {} as MetaBag)
        const fridayRow = ensureAll.find((r) => r.dayType === 'FRIDAY')
        const shabbatRow = ensureAll.find((r) => r.dayType === 'SHABBAT')
        const extras = meta.shabbatExtras ?? {}
        const title = meta.shabbatTitle ?? 'תפילות שבת / חג'

        const layoutFromMeta = meta.shabbatLayout ?? []
        const finalLayout = layoutFromMeta && layoutFromMeta.length > 0 ? layoutFromMeta : buildInitialShabbatLayout({ title, fridayRow, shabbatRow, extras })

        setRows(ensureAll)
        setDisplayNames(meta.displayNames ?? {})
        setShabbatExtras(extras)
        setShabbatLayout(finalLayout)
        setShabbatTitle(title)
        setWeekdayNote(meta.weekdayNote ?? '')
        dirtyRef.current = false
      }
    })()
  }, [ready, ok])

  // function setCell(t: DayType, field: keyof PrayerRow, val: string) {
  //   setRows((prev) => prev.map((r) => (r.dayType === t ? { ...r, [field]: val } : r)))
  // }

  async function saveAllPrayers() {
    const payload = { rows, displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote }
    try {
      const res = await fetch('/api/prayers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('bad')
      alert('נשמר ל־AWS ✅')
      dirtyRef.current = false
    } catch {
      // Local fallback save
      console.log('[prayers-admin] saving local rows =', rows)
      console.log('[prayers-admin] saving local meta =', {
        displayNames,
        shabbatExtras,
        shabbatLayout,
        shabbatTitle,
        weekdayNote
      })

      save(LS.PRAYERS, rows)
      save(LS.META, { displayNames, shabbatExtras, shabbatLayout, shabbatTitle, weekdayNote })

      console.log('[prayers-admin] local save keys =', {
        prayersKey: LS.PRAYERS,
        metaKey: LS.META
      })
      console.log('[prayers-admin] local saved prayers check =', load(LS.PRAYERS, [] as PrayerRow[]))
      console.log(
        '[prayers-admin] local saved meta check =',
        load(
          LS.META,
          {} as {
            displayNames?: DisplayNames
            shabbatExtras?: ShabbatExtras
            shabbatLayout?: ShabbatBlock[]
            shabbatTitle?: string
            weekdayNote?: string
          }
        )
      )

      alert('נשמר מקומית (fallback) ✅')
    }
  }

  useImperativeHandle(ref, () => ({
    save: async () => {
      await saveAllPrayers()
      dirtyRef.current = false
    },
    isDirty: () => dirtyRef.current,
    focusFirst: () => {
      firstInputRef.current?.focus()
    }
  }))

  function addBlock(kind: ShabbatBlockKind) {
    const base: ShabbatBlock = { id: crypto.randomUUID(), kind }
    if (kind === 'HEADER') base.title = 'כותרת'
    if (kind === 'PRAYER') {
      base.name = 'שם תפילה'
      base.value = ''
    }
    if (kind === 'NOTE') base.text = ''
    setShabbatLayout((prev) => [...prev, base])
  }
  function updateBlock(id: string, patch: Partial<ShabbatBlock>) {
    setShabbatLayout((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }
  function removeBlock(id: string) {
    setShabbatLayout((prev) => prev.filter((b) => b.id !== id))
  }
  function moveBlock(id: string, dir: -1 | 1) {
    setShabbatLayout((prev) => {
      const i = prev.findIndex((b) => b.id === id)
      if (i < 0) return prev
      const j = i + dir
      if (j < 0 || j >= prev.length) return prev
      const next = prev.slice()
      const [it] = next.splice(i, 1)
      next.splice(j, 0, it)
      return next
    })
  }

  // ---- כפתור אדום: איפוס לזמנים אוטומטיים בלבד ----
  const handleHardResetToAuto = useCallback(async () => {
    const confirmed = window.confirm(
      'האם אתה בטוח? פעולה זו תאפס את כל השינויים הידניים, ההוספות וההערות בתפילות שבת/חג, ותחשב מחדש רק את הזמנים האוטומטיים.\n\nלביטול לחץ "ביטול". כדי לאפס לחץ "אישור".'
    )
    if (!confirmed) return

    try {
      const today = new Date()
      const day = today.getDay() // 0=ראשון ... 6=שבת
      const daysUntilShabbat = (6 - day + 7) % 7
      const shabbatDate = addDays(today, daysUntilShabbat)
      const fridayDate = addDays(shabbatDate, -1)

      const fridayISO = toISODate(fridayDate)
      const shabbatISO = toISODate(shabbatDate)

      const [friRes, shabRes] = await Promise.all([
        fetch(`/api/zmanim?date=${fridayISO}&lat=${LAT}&lon=${LON}&tzid=${encodeURIComponent(TZID)}`, { cache: 'no-store' }),
        fetch(`/api/zmanim?date=${shabbatISO}&lat=${LAT}&lon=${LON}&tzid=${encodeURIComponent(TZID)}`, { cache: 'no-store' })
      ])

      if (!friRes.ok || !shabRes.ok) throw new Error('zmanim failed')

      const fri: ZmanimApi = (await friRes.json()) as ZmanimApi
      const shab: ZmanimApi = (await shabRes.json()) as ZmanimApi

      const friSunsetISO = fri.times?.sunset
      const shabSunsetISO = shab.times?.sunset
      const shabSofShmaISO = shab.times?.sofZmanShmaGRA ?? shab.times?.sofZmanShma ?? shab.times?.sofZmanShmaMGA

      if (!friSunsetISO || !shabSunsetISO || !shabSofShmaISO) {
        throw new Error('missing basic zmanim')
      }

      // חישוב זמנים אוטומטיים
      const shacharitTime = offsetISOToHM(shabSofShmaISO, -48) // 50 דקות לפני סוף זמן קר"ש לגר"א
      const minchaA = offsetISOToHM(shabSunsetISO, -57) // מנחה א׳: שעה לפני שקיעה
      const minchaB = offsetISOToHM(shabSunsetISO, -32) // מנחה ב׳: 35 דק׳ לפני שקיעה
      const motzashA = offsetISOToHM(shabSunsetISO, +43) // מוצ״ש א׳: 40 דק׳ אחרי שקיעה
      const motzashB = offsetISOToHM(shabSunsetISO, +59) // מוצ״ש ב׳: 56 דק׳ אחרי שקיעה
      // שורה לימות החול – נשארת כמו שהיא
      const weekdayRow = rows.find((r) => r.dayType === 'WEEKDAY') ?? emptyRow('WEEKDAY')

      // שורה חדשה לשישי – שחרית כמו שהיה, שאר הזמנים אוטומטי
      const oldFriday = rows.find((r) => r.dayType === 'FRIDAY')
      const newFriday: PrayerRow = {
        dayType: 'FRIDAY',
        shacharit: oldFriday?.shacharit ?? '',
        mincha: offsetISOToHM(friSunsetISO, -22), // 22 דקות לפני שקיעה
        maariv: offsetISOToHM(friSunsetISO, +33), // 33 דקות אחרי שקיעה
        notes: undefined
      }

      // שורה חדשה לשבת – כולה מחושבת
      const minchaParts = [minchaA, minchaB].filter(Boolean)
      const maarivParts = [motzashA, motzashB].filter(Boolean)
      const newShabbat: PrayerRow = {
        dayType: 'SHABBAT',
        shacharit: shacharitTime,
        mincha: minchaParts.join(' | '),
        maariv: maarivParts.join(' | '),
        notes: undefined
      }

      const newRows: PrayerRow[] = [weekdayRow, newFriday, newShabbat]

      // תוספות שבת – רק מוצ״ש א/ב, בלי הערות ואבות/בנים מתוך הקיים
      const newExtras: ShabbatExtras = {
        motzashA,
        motzashB
      }

      const newTitle = shabbatTitle || 'תפילות שבת / חג'
      const newLayout = buildInitialShabbatLayout({
        title: newTitle,
        fridayRow: newFriday,
        shabbatRow: newShabbat,
        extras: newExtras
      })

      // עדכון state בדף העריכה
      setRows(newRows)
      setShabbatExtras(newExtras)
      setShabbatLayout(newLayout)
      setShabbatTitle(newTitle)
      // weekdayNote + displayNames נשארים כמו שהם

      // שמירה מיידית לענן
      const payload = {
        rows: newRows,
        displayNames,
        shabbatExtras: newExtras,
        shabbatLayout: newLayout,
        shabbatTitle: newTitle,
        weekdayNote
      }

      try {
        const res = await fetch('/api/prayers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        if (!res.ok) throw new Error('bad status')
        dirtyRef.current = false
        alert('האיפוס בוצע ונשמר ל־AWS ✅\n\nשגיאת ידניים והוספות שבת/חג הוחלפו בזמנים אוטומטיים בלבד.')
      } catch {
        // fallback מקומי במקרה ואין ענן
        save(LS.PRAYERS, newRows)
        save(LS.META, { displayNames, shabbatExtras: newExtras, shabbatLayout: newLayout, shabbatTitle: newTitle, weekdayNote })
        dirtyRef.current = false
        alert('האיפוס בוצע ונשמר מקומית בלבד (לא הצליח לשמור לענן).')
      }
    } catch (e) {
      console.error('hard reset failed', e)
      alert('האיפוס לזמנים אוטומטיים נכשל. נסה שוב מאוחר יותר.')
    }
  }, [rows, displayNames, shabbatTitle, weekdayNote])

  // נשלוף שורות נוחות לשימוש
  // const weekdayRow = rows.find((r) => r.dayType === 'WEEKDAY') ?? emptyRow('WEEKDAY')

  return (
    <section id="prayers">
      {/* --- קטע 1: ימי חול --- */}
      {/* Weekday editor hidden for now */}
      {/*
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="h2">{LABELS['WEEKDAY']}</div>

        <div className="wk-grid">
          <div className="wk-pair">
            <label>שחרית:</label>
            <input ref={firstInputRef} value={weekdayRow.shacharit} onChange={(e) => setCell('WEEKDAY', 'shacharit', e.target.value)} placeholder="06:30 | 08:00" />
          </div>

          <div className="wk-pair">
            <label>מנחה:</label>
            <input value={weekdayRow.mincha} onChange={(e) => setCell('WEEKDAY', 'mincha', e.target.value)} placeholder="20 דקות לפני שקיעה" />
          </div>

          <div className="wk-pair">
            <label>מעריב:</label>
            <input value={weekdayRow.maariv} onChange={(e) => setCell('WEEKDAY', 'maariv', e.target.value)} placeholder="22:00" />
          </div>

          <div className="wk-pair">
            <label>הודעה:</label>
            <textarea className="wk-note" value={weekdayNote} onChange={(e) => setWeekdayNote(e.target.value)} placeholder="טקסט חופשי" />
            <small className="wk-hint">{weekdayNote.trim() ? dotBreak(weekdayNote) : 'לא הוזנה הודעה'}</small>
          </div>
        </div>
      </section>
      */}

      {/* --- קטע 2: שבת / חג – הכל כבלוקים אחידים לעריכה --- */}
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="h2">{shabbatTitle || LABELS['SHABBAT']}</div>

        <div className="shab-editor-top">
          <div className="shab-editor-titleRow">
            <label className="adm-label-main">כותרת ראשית</label>
            <input className="adm-input" value={shabbatTitle} onChange={(e) => setShabbatTitle(e.target.value)} placeholder="שבת / חג / פרשת שבוע" />
          </div>

          <div className="shab-editor-actions">
            <button type="button" className="btn" onClick={() => addBlock('HEADER')}>
              הוסף כותרת
            </button>
            <button type="button" className="btn" onClick={() => addBlock('PRAYER')}>
              הוסף תפילה
            </button>
            <button type="button" className="btn" onClick={() => addBlock('NOTE')}>
              הוסף הודעה
            </button>
          </div>
        </div>

        {shabbatLayout.length === 0 ?
          <p style={{ margin: 0, color: '#777' }}>אין בלוקים עדיין.</p>
        : <ol
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'grid',
              gap: 10
            }}
          >
            {shabbatLayout.map((b, idx) => (
              <li key={b.id} className="card shab-block-card" style={{ padding: 12 }}>
                {' '}
                {b.kind === 'HEADER' && (
                  <div className="adm-row adm-row--header">
                    <span className="adm-num">{idx + 1}</span>
                    <span className="adm-label">כותרת:</span>
                    <input className="adm-input" value={b.title ?? ''} onChange={(e) => updateBlock(b.id, { title: e.target.value })} placeholder="למשל: תפילות שבת" />
                    <div className="adm-actions">
                      <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, -1)} aria-label="למעלה" title="למעלה">
                        <svg viewBox="0 0 24 24">
                          <path d="M7 14l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                      <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, +1)} aria-label="למטה" title="למטה">
                        <svg viewBox="0 0 24 24">
                          <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                      <button type="button" className="icon-btn icon-btn--delete" onClick={() => removeBlock(b.id)} aria-label="מחיקה" title="מחיקה">
                        <svg viewBox="0 0 24 24">
                          <path d="M3 6h18M9 6V4h6v2m-8 0l1 14h8l1-14" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
                {b.kind === 'PRAYER' && (
                  <div className="adm-row adm-row--prayer">
                    <span className="adm-num">{idx + 1}</span>
                    <span className="adm-label">תפילה:</span>
                    <input className="adm-input-pre" value={b.name ?? ''} onChange={(e) => updateBlock(b.id, { name: e.target.value })} placeholder="שחרית / מנחה שב״ק / מעריב מוצ״ש א׳" />
                    <span className="adm-label">זמנים:</span>
                    <input className="adm-input-pre" value={b.value ?? ''} onChange={(e) => updateBlock(b.id, { value: e.target.value })} placeholder="08:30 | 10:00" />
                    <div className="adm-actions">
                      <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, -1)} aria-label="למעלה" title="למעלה">
                        <svg viewBox="0 0 24 24">
                          <path d="M7 14l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                      <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, +1)} aria-label="למטה" title="למטה">
                        <svg viewBox="0 0 24 24">
                          <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                      <button type="button" className="icon-btn icon-btn--delete" onClick={() => removeBlock(b.id)} aria-label="מחיקה" title="מחיקה">
                        <svg viewBox="0 0 24 24">
                          <path d="M3 6h18M9 6V4h6v2m-8 0l1 14h8l1-14" fill="none" stroke="currentColor" strokeWidth="2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
                {b.kind === 'NOTE' && (
                  <>
                    <div className="adm-row adm-row--note">
                      <span className="adm-num">{idx + 1}</span>
                      <span className="adm-label">הודעה:</span>
                      <input className="adm-input" value={b.text ?? ''} onChange={(e) => updateBlock(b.id, { text: e.target.value })} placeholder="טקסט חופשי (קידושא, הערות וכו׳)" />
                      <div className="adm-actions">
                        <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, -1)} aria-label="למעלה" title="למעלה">
                          <svg viewBox="0 0 24 24">
                            <path d="M7 14l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </button>
                        <button type="button" className="icon-btn" onClick={() => moveBlock(b.id, +1)} aria-label="למטה" title="למטה">
                          <svg viewBox="0 0 24 24">
                            <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </button>
                        <button type="button" className="icon-btn icon-btn--delete" onClick={() => removeBlock(b.id)} aria-label="מחיקה" title="מחיקה">
                          <svg viewBox="0 0 24 24">
                            <path d="M3 6h18M9 6V4h6v2m-8 0l1 14h8l1-14" fill="none" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <small className="wk-hint" style={{ display: 'block', marginTop: 4 }}>
                      {(b.text ?? '').trim() ? dotBreak(b.text!) : 'לא הוזנה הודעה'}
                    </small>
                  </>
                )}
              </li>
            ))}
          </ol>
        }
      </section>

      {/* --- כפתור איפוס מסוכן בתחתית דף העריכה --- */}
      <div className="editor-footer__danger">
        <div className="editor-footer__danger-title">איפוס לזמנים אוטומטיים</div>
        <p className="editor-footer__danger-text">פעולה זו תמחק את כל השינויים הידניים, ההערות והבלוקים המותאמים לשבת/חג, ותשמור לענן רק את זמני התפילות המחושבים אוטומטית לפי זמני היום.</p>
        <button type="button" className="btn btn--danger" onClick={handleHardResetToAuto}>
          איפוס כל תפילות שבת/חג לזמנים אוטומטיים בלבד
        </button>
      </div>

      <style jsx>{`
        .adm-row--header {
          grid-template-columns: 14px 90px 1fr auto;
        }
        .adm-row {
          display: grid;
          align-items: center;
          gap: 8px;
        }
        .adm-row--prayer {
          grid-template-columns: 14px 90px minmax(160px, 1fr) 60px minmax(160px, 1fr) auto;
        }
        .adm-row--note {
          grid-template-columns: 14px 90px 1fr auto;
        }
        .adm-num {
          justify-self: end;
          font-weight: 800;
          color: #ffd700;
          font-size: large;
        }
        .adm-label {
          justify-self: end;
          font-weight: 800;
          color: #e9e2d0;
        }
        .adm-label-main {
          justify-self: end;
          font-weight: 800;
          color: #e9e2d0;
          font-size: 1.1rem;
          margin-left: 10px;
        }
        .adm-input {
          height: 48px;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cfc3a8;
          background: #fff7e8;
          font-size: 1rem;
          box-sizing: border-box;
          width: 100%;
        }
        .adm-input-pre {
          height: 48px;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cfc3a8;
          background: #fff7e8;
          font-size: 1rem;
          box-sizing: border-box;
          width: 96%;
        }
        .adm-actions {
          display: flex;
          gap: 8px;
          white-space: nowrap;
          align-items: center;
          justify-content: flex-end;
        }
        .icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .shab-block-card {
          border: 1px solid rgba(255, 215, 0, 0.14);
          box-shadow:
            0 10px 22px rgba(0, 0, 0, 0.18),
            inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }
        .icon-btn svg {
          width: 18px;
          height: 18px;
        }
        .icon-btn--delete {
          background: #a00;
          border-color: transparent;
        }
        .wk-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px 18px;
          align-items: start;
        }
        .wk-pair {
          display: grid;
          grid-template-columns: 70px 1fr;
          align-items: center;
          gap: 8px;
        }
        .wk-pair > label {
          justify-self: end;
          font-weight: 800;
          color: #e9e2d0;
        }
        .wk-pair input,
        .wk-note {
          width: 100%;
          height: 48px;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cfc3a8;
          background: #fff7e8;
          font-size: 1rem;
          line-height: 1.2;
          box-sizing: border-box;
        }
        .wk-note {
          resize: vertical;
          overflow: hidden;
        }
        .wk-hint {
          grid-column: 2;
          color: #777;
          font-size: 12px;
          justify-self: center;
        }

        /* פוטר איפוס מסוכן בתחתית דף העריכה */
        .editor-footer__danger {
          margin-top: 24px;
          padding: 16px 12px 4px;
          border-top: 1px dashed rgba(255, 255, 255, 0.35);
          background: radial-gradient(circle at top, rgba(255, 0, 0, 0.09), transparent 55%);
        }
        .editor-footer__danger-title {
          font-weight: 900;
          font-size: 1.05rem;
          margin-bottom: 4px;
          color: #ffcccc;
        }
        .editor-footer__danger-text {
          margin: 0 0 10px;
          font-size: 0.9rem;
          color: #f0e0e0;
        }
        .btn--danger {
          background: #b00020;
          border-color: #b00020;
          color: #ffffff;
          font-weight: 800;
        }
        .btn--danger:hover {
          filter: brightness(1.08);
        }

        .shab-editor-top {
          display: grid;
          gap: 14px;
          margin-bottom: 14px;
          padding: 14px;
          border: 1px solid rgba(255, 215, 0, 0.18);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.04);
        }
        .shab-editor-titleRow {
          display: grid;
          grid-template-columns: 170px 1fr;
          gap: 10px;
          align-items: center;
        }
        .shab-editor-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
        }

        @media (max-width: 640px) {
          .wk-grid {
            grid-template-columns: 1fr;
          }

          .shab-editor-titleRow {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  )
})

export default PrayersAdmin
