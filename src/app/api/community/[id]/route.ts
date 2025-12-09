// src/app/api/community/[id]/route.ts
import { NextResponse, type NextRequest } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

type CommunityCategory = 'GEMACH' | 'EZRAT_AHIM' | 'TRANSPORT' | 'LIBRARY' | 'OTHER'
type CommunityItem = {
  id: string
  title: string
  category: CommunityCategory
  area: string
  description?: string
  hours?: string
  phone?: string
  whatsapp?: string
  email?: string
  address?: string
  tags?: string[]
  isActive: boolean
  updatedAt: string
}

export const dynamic = 'force-dynamic'

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } })
const TABLE = process.env.CONFIG_TABLE as string
const PK = 'community'
const SK = 'v1'

function merge(base: CommunityItem, patch: Partial<CommunityItem>): CommunityItem {
  const clean = (s?: string) => s?.toString().trim() || undefined
  return {
    ...base,
    title: clean(patch.title) ?? base.title,
    category: (patch.category as CommunityCategory) ?? base.category,
    area: clean(patch.area) ?? base.area,
    description: clean(patch.description) ?? base.description,
    hours: clean(patch.hours) ?? base.hours,
    phone: clean(patch.phone) ?? base.phone,
    whatsapp: clean(patch.whatsapp) ?? base.whatsapp,
    email: clean(patch.email) ?? base.email,
    address: clean(patch.address) ?? base.address,
    tags: Array.isArray(patch.tags)
      ? patch.tags
          .map(String)
          .map((s) => s.trim())
          .filter(Boolean)
      : base.tags,
    isActive: typeof patch.isActive === 'boolean' ? patch.isActive : base.isActive,
    updatedAt: new Date().toISOString()
  }
}

function getIdFromUrl(req: NextRequest): string {
  // בטוח כי הנתיב הוא .../community/[id]
  const p = req.nextUrl.pathname.replace(/\/+$/, '')
  const id = p.split('/').pop() || ''
  return id
}

export async function PUT(req: NextRequest) {
  const id = getIdFromUrl(req)
  try {
    const body = await req.json()
    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const curr: CommunityItem[] = (got.Item?.items as CommunityItem[] | undefined) ?? []
    const i = curr.findIndex((x) => x.id === id)
    if (i < 0) return NextResponse.json({ error: 'not found' }, { status: 404 })

    const next = merge(curr[i], body)
    const items = curr.slice()
    items[i] = next
    await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: PK, sk: SK, items, updatedAt: new Date().toISOString() } }))
    return NextResponse.json(next)
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: 'update failed', message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = getIdFromUrl(req)
  try {
    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const curr: CommunityItem[] = (got.Item?.items as CommunityItem[] | undefined) ?? []
    const items = curr.filter((x) => x.id !== id)
    await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: PK, sk: SK, items, updatedAt: new Date().toISOString() } }))
    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: 'delete failed', message }, { status: 500 })
  }
}
