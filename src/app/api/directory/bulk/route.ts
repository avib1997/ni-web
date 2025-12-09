// src/app/api/directory/bulk/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

type DirectoryItem = {
  id: string
  /** תאימות לאחור */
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

export const dynamic = 'force-dynamic'

/* ---------- helpers ---------- */
function splitFullName(full?: string): { firstName: string; lastName: string } {
  const s = (full || '').trim().replace(/\s+/g, ' ')
  if (!s) return { firstName: '', lastName: '' }
  const parts = s.split(' ')
  if (parts.length === 1) return { firstName: parts[0], lastName: '' } // ← שינוי כאן
  const lastName = parts.pop() as string
  return { firstName: parts.join(' '), lastName }
}

function normalizeItem(p: DirectoryItem): DirectoryItem {
  // derive first/last from legacy name if needed
  let { firstName = '', lastName = '' } = p
  if (!firstName && !lastName && p.name) {
    const s = splitFullName(p.name)
    firstName = s.firstName
    lastName = s.lastName
  }
  // phone: digits only
  const phone = (p.phone || '').replace(/\D/g, '') || undefined
  const email = p.email?.trim() || undefined
  const address = p.address?.trim() || undefined
  const notes = p.notes?.trim() || undefined

  const name = [firstName, lastName].filter(Boolean).join(' ')
  return {
    ...p,
    firstName: firstName || undefined,
    lastName: lastName || undefined,
    name: name || undefined,
    phone,
    email,
    address,
    notes
  }
}

function keyOf(it: Partial<DirectoryItem>) {
  const fn = (it.firstName || '').trim().toLowerCase()
  const ln = (it.lastName || '').trim().toLowerCase()
  const ph = (it.phone || '').trim().toLowerCase()
  const em = (it.email || '').trim().toLowerCase()
  return `${fn}|${ln}|${ph}|${em}`
}

function comparePeople(a: DirectoryItem, b: DirectoryItem) {
  const coll = new Intl.Collator('he', { sensitivity: 'base' })
  const byLast = coll.compare(a.lastName || '', b.lastName || '')
  if (byLast) return byLast
  return coll.compare(a.firstName || '', b.firstName || '')
}

/* ---------- POST /api/directory/bulk ---------- */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as { items?: DirectoryItem[] } | null
    const incomingRaw = Array.isArray(body?.items) ? body!.items : null
    if (!incomingRaw) return NextResponse.json({ error: 'bad payload' }, { status: 400 })

    // 1) load current
    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const currentRaw = (got.Item?.items as DirectoryItem[] | undefined) ?? []

    // 2) normalize all
    const current = currentRaw.map(normalizeItem)
    const incoming = incomingRaw.map((x) =>
      normalizeItem({
        ...x,
        id: String(x.id || crypto.randomUUID())
      })
    )
    // drop rows with no lastName (הכללים החדשים)
    const incomingValid = incoming.filter((x) => (x.lastName || '').trim().length > 0)

    // 3) merge by key
    const byKey = new Map<string, DirectoryItem>()
    for (const it of current) byKey.set(keyOf(it), it)
    for (const it of incomingValid) {
      const k = keyOf(it)
      const prev = byKey.get(k)
      if (!prev) byKey.set(k, it)
      else {
        byKey.set(k, {
          ...prev,
          // incoming non-empty overrides empty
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

    // 4) sort and order
    const merged = Array.from(byKey.values()).sort(comparePeople)
    merged.forEach((it, i) => (it.order = i + 1))

    // 5) save
    await ddb.send(
      new PutCommand({
        TableName: TABLE,
        Item: { pk: PK, sk: SK, items: merged, updatedAt: new Date().toISOString() }
      })
    )

    return NextResponse.json({ ok: true, count: incomingValid.length })
  } catch (err: unknown) {
    console.error('POST /api/directory/bulk failed:', err)
    return NextResponse.json({ error: 'save failed', message: err instanceof Error ? err.message : String(err) }, { status: 500 })
  }
}
