// src/app/api/community/route.ts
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

function norm(x: Partial<CommunityItem>): CommunityItem {
  const title = String(x.title || '').trim()
  const area = String(x.area || '').trim()
  if (!title || !area) throw new Error('title/area required')

  return {
    id: String(x.id || crypto.randomUUID()),
    title,
    category: (x.category as CommunityCategory) || 'OTHER',
    area,
    description: x.description?.toString().trim() || undefined,
    hours: x.hours?.toString().trim() || undefined,
    phone: x.phone?.toString().trim() || undefined,
    whatsapp: x.whatsapp?.toString().trim() || undefined,
    email: x.email?.toString().trim() || undefined,
    address: x.address?.toString().trim() || undefined,
    tags: Array.isArray(x.tags) ? x.tags.map((s) => String(s).trim()).filter(Boolean) : undefined,
    isActive: x.isActive !== false,
    updatedAt: new Date().toISOString()
  }
}

export async function GET() {
  try {
    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const items = ((got.Item?.items as CommunityItem[] | undefined) ?? []).slice()
    return NextResponse.json({ items }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ items: [] }, { headers: { 'Cache-Control': 'no-store' } })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const toAdd = norm(body)

    const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const curr: CommunityItem[] = (got.Item?.items as CommunityItem[] | undefined) ?? []

    const items = [...curr, toAdd]
    await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: PK, sk: SK, items, updatedAt: new Date().toISOString() } }))
    return NextResponse.json(toAdd, { status: 201 })
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: 'save failed', message }, { status: 500 })
  }
}
