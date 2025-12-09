// src/app/api/prayers/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb'

type DayType = 'WEEKDAY' | 'FRIDAY' | 'SHABBAT' | 'HOLIDAY'
type PrayerRow = { dayType: DayType; shacharit: string; mincha: string; maariv: string; notes?: string }
type DisplayNames = { shacharit?: string; mincha?: string; maariv?: string }
type ShabbatExtras = { kiddushaNote1?: string; kiddushaNote2?: string; kiddushaRabba?: string; avotBanin?: string; motzashA?: string; motzashB?: string }
type ShabbatBlockKind = 'HEADER' | 'PRAYER' | 'NOTE'
type ShabbatBlock = { id: string; kind: ShabbatBlockKind; title?: string; name?: string; value?: string; text?: string }

type PutPayload = {
  rows: PrayerRow[]
  displayNames: DisplayNames
  shabbatExtras: ShabbatExtras
  shabbatLayout: ShabbatBlock[]
  shabbatTitle: string
  weekdayNote?: string
}

const TABLE = process.env.PRAYERS_TABLE as string
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))

const DEFAULT_CONFIG: PutPayload = {
  rows: [],
  displayNames: {},
  shabbatExtras: {},
  shabbatLayout: [],
  shabbatTitle: 'תפילות שבת',
  weekdayNote: ''
}

export async function GET() {
  const out = await ddb.send(
    new GetCommand({
      TableName: TABLE,
      Key: { id: 'config' }
    })
  )
  const item = (out.Item ?? null) as (PutPayload & { pk: string; updatedAt?: string }) | null
  return NextResponse.json(
    item
      ? {
          rows: item.rows ?? [],
          displayNames: item.displayNames ?? {},
          shabbatExtras: item.shabbatExtras ?? {},
          shabbatLayout: item.shabbatLayout ?? [],
          shabbatTitle: item.shabbatTitle ?? 'תפילות שבת',
          weekdayNote: item.weekdayNote ?? ''
        }
      : DEFAULT_CONFIG
  )
}

// --- PUT: שמירה ל-DB ---
export async function PUT(req: Request) {
  const body = (await req.json().catch(() => null)) as PutPayload | null
  if (!body || !Array.isArray(body.rows)) {
    return NextResponse.json({ error: 'bad payload' }, { status: 400 })
  }

  const item = {
    id: 'config',
    updatedAt: new Date().toISOString(),
    ...body
  }

  await ddb.send(new PutCommand({ TableName: TABLE, Item: item }))
  return NextResponse.json({ ok: true })
}


export async function DELETE() {
  try {
    await ddb.send(
      new DeleteCommand({
        TableName: TABLE,
        Key: { id: 'config' }
      })
    )
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
