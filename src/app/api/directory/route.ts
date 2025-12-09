// src/app/api/directory/route.ts
import { NextResponse } from 'next/server'
import { cookies, headers } from 'next/headers'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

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

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true }
})
const TABLE = process.env.CONFIG_TABLE as string
const PK = 'directory'
const SK = 'v1'

// --- helpers ---
function splitFullName(full?: string) {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const p = s.split(' ')
  if (p.length === 1) return { firstName: p[0], lastName: '' }
  const lastName = p.pop() as string
  return { firstName: p.join(' '), lastName }
}
function normalizeItem(p: DirectoryItem): DirectoryItem {
  let { firstName = '', lastName = '' } = p
  if (!firstName && !lastName && p.name) ({ firstName, lastName } = splitFullName(p.name))
  const name = [firstName, lastName].filter(Boolean).join(' ')
  return { ...p, firstName, lastName, name }
}
function comparePeople(a: DirectoryItem, b: DirectoryItem) {
  const coll = new Intl.Collator('he', { sensitivity: 'base' })
  const byLast = coll.compare(a.lastName || '', b.lastName || '')
  return byLast || coll.compare(a.firstName || '', b.firstName || '')
}

// קריאת קוקיז שעובדת גם בין גרסאות Next שונות (בלי any)
type CookieStore = { get(name: string): { value?: string } | undefined }
async function hasDirPass(): Promise<boolean> {
  const fn = cookies as unknown as () => CookieStore | Promise<CookieStore>
  const maybe = fn()
  const store = maybe instanceof Promise ? await maybe : maybe
  return store?.get('dir_pass')?.value === '1'
}

export const dynamic = 'force-dynamic'

async function getHeaders(): Promise<Headers> {
  const fn = headers as unknown as () => Headers | Promise<Headers>
  const maybe = fn()
  return maybe instanceof Promise ? await maybe : maybe
}

// --- GET: רק עם הקוקי ---
export async function GET() {
  const h = await getHeaders()
  const fromAdmin = h.get('x-ni-admin') === '1'

  if (!fromAdmin && !(await hasDirPass())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    const out = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK }, ConsistentRead: true }))
    const raw = (out.Item?.items as DirectoryItem[] | undefined) ?? []
    const items = raw.map(normalizeItem).sort(comparePeople)
    return NextResponse.json({ items }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ items: [] }, { headers: { 'Cache-Control': 'no-store' } })
  }
}

export async function PUT(req: Request) {
  const h = await getHeaders()
  const fromAdmin = h.get('x-ni-admin') === '1'
  if (!fromAdmin && !(await hasDirPass())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  try {
    // אם תרצה שמסך הניהול יוכל להחליף מלא (כולל מחיקות) – ישלח כותרת x-replace: 1
    const replaceMode = req.headers.get('x-replace') === '1'

    const body = (await req.json().catch(() => null)) as { items?: DirectoryItem[]; mode?: string } | null
    const incomingRaw = Array.isArray(body?.items) ? body!.items : null
    if (!incomingRaw) return NextResponse.json({ error: 'bad payload' }, { status: 400 })

    // 1) נטען את המצב הנוכחי
    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const currentRaw = (got.Item?.items as DirectoryItem[] | undefined) ?? []

    // 2) נרמל הכל (טלפון רק ספרות)
    const norm = (x: DirectoryItem): DirectoryItem => ({
      id: String(x.id || crypto.randomUUID()),
      firstName: x.firstName?.trim() || undefined,
      lastName: x.lastName?.trim() || undefined,
      name: x.name?.trim() || undefined,
      phone: (x.phone || '').replace(/\D/g, '') || undefined,
      email: x.email?.trim() || undefined,
      address: x.address?.trim() || undefined,
      notes: x.notes?.trim() || undefined
    })

    const current = currentRaw.map(norm)
    const incoming = incomingRaw.map(norm)

    if (replaceMode) {
      // מצב החלפה מלא – נועד רק למסך הניהול (כולל מחיקות/סדר)
      const replaced = incoming.slice().sort(comparePeople)
      replaced.forEach((it, i) => (it.order = i + 1))
      await ddb.send(
        new PutCommand({
          TableName: TABLE,
          Item: { pk: PK, sk: SK, items: replaced, updatedAt: new Date().toISOString() }
        })
      )
      return NextResponse.json({ ok: true, mode: 'replace' })
    }

    // 3) מצב append-only (ברירת מחדל) – לא מוחקים כלום, רק מוסיפים/משלימים שדות חסרים
    const byId = new Map(current.map((it) => [it.id, it]))
    const byPhone = new Map(current.filter((x) => x.phone).map((it) => [it.phone!, it]))
    const byEmail = new Map(current.filter((x) => x.email).map((it) => [it.email!, it]))

    const mergedArr: DirectoryItem[] = current.slice() // מתחילים מהקיים

    const fill = (prev: DirectoryItem, inc: DirectoryItem): DirectoryItem => ({
      ...prev,
      firstName: prev.firstName || inc.firstName,
      lastName: prev.lastName || inc.lastName,
      name: prev.name || inc.name,
      phone: prev.phone || inc.phone,
      email: prev.email || inc.email,
      address: prev.address || inc.address,
      notes: prev.notes || inc.notes
    })

    for (const it of incoming) {
      let target: DirectoryItem | undefined = undefined

      if (it.id && byId.has(it.id)) target = byId.get(it.id)
      else if (it.phone && byPhone.has(it.phone)) target = byPhone.get(it.phone)
      else if (it.email && byEmail.has(it.email)) target = byEmail.get(it.email)

      if (!target) {
        mergedArr.push(it) // רשומה חדשה
        byId.set(it.id, it)
        if (it.phone) byPhone.set(it.phone, it)
        if (it.email) byEmail.set(it.email, it)
      } else {
        const updated = fill(target, it) // משלים רק שדות חסרים
        // עדכון במקום
        const idx = mergedArr.findIndex((x) => x.id === target!.id)
        if (idx >= 0) mergedArr[idx] = updated
        byId.set(updated.id, updated)
        if (updated.phone) byPhone.set(updated.phone, updated)
        if (updated.email) byEmail.set(updated.email, updated)
      }
    }

    const merged = mergedArr.sort(comparePeople)
    merged.forEach((it, i) => (it.order = i + 1))

    await ddb.send(
      new PutCommand({
        TableName: TABLE,
        Item: { pk: PK, sk: SK, items: merged, updatedAt: new Date().toISOString() }
      })
    )

    return NextResponse.json({ ok: true, mode: 'append-only' })
  } catch (err) {
    console.error('PUT /api/directory failed:', err)
    return NextResponse.json({ error: 'save failed', message: String(err) }, { status: 500 })
  }
}
