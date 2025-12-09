'use client'
import { useState } from 'react'

type DirectoryItem = {
  id: string
  name?: string
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  address?: string
  notes?: string
  order?: number
}

async function loadXLSX() {
  const m: typeof import('xlsx') = await import('xlsx')
  return m
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function splitFullName(full?: string) {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const parts = s.split(' ')
  if (parts.length === 1) return { firstName: '', lastName: parts[0] }
  const lastName = parts.pop() as string
  return { firstName: parts.join(' '), lastName }
}

function normPhone(x?: string) {
  if (!x) return ''
  const s = x.replace(/[^\d+]/g, '')
  if (!s) return ''
  const digits = s[0] === '+' ? s.slice(1) : s
  if (digits.length < 7 || digits.length > 15) return ''
  return s[0] === '+' ? `+${digits}` : digits
}

function keyOf(it: Partial<DirectoryItem>) {
  const fn = (it.firstName || '').trim().toLowerCase()
  const ln = (it.lastName || '').trim().toLowerCase()
  const ph = (it.phone || '').trim().toLowerCase()
  const em = (it.email || '').trim().toLowerCase()
  return `${fn}|${ln}|${ph}|${em}`
}

export default function ContactsImport() {
  const [rows, setRows] = useState<DirectoryItem[]>([])
  const [err, setErr] = useState<string>('')
  const [picked, setPicked] = useState<string>('לא נבחר קובץ')

  function onPick(f?: File) {
    setPicked(f ? f.name : 'לא נבחר קובץ')
    if (f) handleFile(f)
  }

  async function handleFile(file?: File) {
    if (!file) return
    setErr('')
    try {
      const ab = await file.arrayBuffer()
      const XLSX = await loadXLSX()
      const wb = XLSX.read(ab, { type: 'array' })
      const ws = wb.Sheets['Contacts'] || wb.Sheets[wb.SheetNames[0]]
      if (!ws) throw new Error('לא נמצא גיליון')
      const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: '' })

      const pick = (row: Record<string, unknown>, keys: string[]) => {
        const map = new Map<string, unknown>()
        for (const [k, v] of Object.entries(row)) map.set(String(k).trim().toLowerCase(), v)
        for (const k of keys) {
          const v = map.get(k)
          if (v != null && String(v).trim() !== '') return String(v)
        }
        return ''
      }

      const mapped: DirectoryItem[] = raw.map((r) => {
        const lastName = pick(r, ['lastname', 'last name', 'שם משפחה']).trim()
        const firstName = pick(r, ['firstname', 'first name', 'שם פרטי']).trim()
        const name = pick(r, ['name', 'שם']).trim()
        let fn = firstName
        let ln = lastName

        if (!ln && name) {
          const sp = splitFullName(name) // אם חסר, נפצל מ-Name
          fn = fn || sp.firstName
          ln = ln || sp.lastName
        }
        if (!ln && !fn && name) {
          const sp = splitFullName(name)
          fn = sp.firstName
          ln = sp.lastName
        }

        const phone = normPhone(pick(r, ['phone', 'טלפון']))
        const email = pick(r, ['email', 'אימייל', 'דוא״ל']).trim()
        const address = pick(r, ['address', 'כתובת']).trim()
        const notes = pick(r, ['notes', 'הערות']).trim()

        return {
          id: crypto.randomUUID(),
          firstName: fn || undefined,
          lastName: ln || undefined,
          name: [fn, ln].filter(Boolean).join(' ') || undefined,
          phone: phone || undefined,
          email: email && emailRe.test(email) ? email : undefined,
          address: address || undefined,
          notes: notes || undefined
        }
      })
      // סינון: חובה LastName בסוף
      const valid = mapped.filter((x) => (x.lastName || '').trim().length > 0)

      // איחוד כפילויות
      const byKey = new Map<string, DirectoryItem>()
      for (const it of valid) {
        const k = keyOf(it)
        const prev = byKey.get(k)
        if (!prev) byKey.set(k, it)
        else {
          byKey.set(k, {
            ...prev,
            firstName: prev.firstName || it.firstName,
            lastName: prev.lastName || it.lastName,
            name: prev.name || it.name,
            phone: prev.phone || it.phone,
            email: prev.email || it.email,
            address: prev.address || it.address,
            notes: prev.notes || it.notes
          })
        }
      }

      const out = Array.from(byKey.values())
      setRows(out)
      if (!out.length) setErr('לא נמצאו שורות תקינות. ודא שיש עמודות: LastName/שם משפחה או Name/שם, ועוד לפחות שורה אחת עם נתונים.')
    } catch (e: unknown) {
      setRows([])
      if (e instanceof Error) {
        setErr(e.message)
      } else {
        setErr(String(e))
      }
    }
  }

  async function commit() {
    const payload = rows.map((x, i) => ({ ...x, order: i + 1, phone: (x.phone || '').replace(/\D/g, '') || undefined }))
    const r = await fetch('/api/directory/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: payload })
    })
    if (!r.ok) throw new Error('שמירה נכשלה')

    // ⬇️ שורת ה"פינג" לרענון בדפים אחרים
    const PING_KEY = 'directoryPing'
    const pingVal = String(Date.now())
    localStorage.setItem(PING_KEY, pingVal)
    window.dispatchEvent(new StorageEvent('storage', { key: PING_KEY, newValue: pingVal }))

    alert('ייבוא הושלם')
    setRows([])
  }

  return (
    <section className="card" style={{ marginTop: 12 }}>
      <div className="h2">ייבוא אנשי קשר מקובץ Excel</div>
      <div className="filebox" dir="rtl">
        <input id="excelFile" type="file" accept=".xlsx,.xls,.csv" onChange={(e) => onPick(e.currentTarget.files?.[0])} />
        <label htmlFor="excelFile" className="btn">
          בחר קובץ אקסל
        </label>
        <span className="filebox__name">{picked}</span>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => {
            setPicked('לא נבחר קובץ')
            setRows([])
            const el = document.getElementById('excelFile') as HTMLInputElement | null
            if (el) el.value = ''
          }}
        >
          ביטול בחירת הקובץ
        </button>
      </div>
      {err ? <p style={{ color: '#b00', marginTop: 8 }}>{err}</p> : null}
      {rows.length ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ color: '#666', marginBottom: 8 }}>נמצאו {rows.length} רשומות תקינות לתצוגה מקדימה.</div>
          {/* תצוגה מקדימה קצרה */}
          <div style={{ maxHeight: 260, overflow: 'auto', border: '1px solid #eee', borderRadius: 8, padding: 8, marginBottom: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th>שם</th>
                  <th>טלפון</th>
                  <th>אימייל</th>
                  <th>כתובת</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{[r.firstName, r.lastName].filter(Boolean).join(' ') || r.name}</td>
                    <td>{r.phone}</td>
                    <td>{r.email}</td>
                    <td>{r.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="btn btn--accent" onClick={commit}>
            יבוא לשרת
          </button>
        </div>
      ) : null}
    </section>
  )
}
