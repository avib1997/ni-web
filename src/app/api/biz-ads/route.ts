// file: src/app/api/biz-ads/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

const TABLE = process.env.CONFIG_TABLE!
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))

// נשמור ברשומה אחת בטבלה: pk='biz-ads', sk='list'
const PK = 'biz-ads'
const SK = 'list'

export async function GET() {
  try {
    const res = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
    const items = (res.Item?.items as unknown) || []
    return NextResponse.json({ ok: true, items })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}

interface BizAdItem {
  id?: string
  title?: string
  url?: string // כאן נשמרת כתובת התמונה עצמה
  order?: number
}

export async function PUT(req: NextRequest) {
  try {
    const { items } = (await req.json()) as { items: BizAdItem[] }
    // ולידציה בסיסית
    const clean = (items || [])
      .filter((x) => String(x.url || '').trim()) // לשמור רק פריטים עם תמונה
      .map((x, i) => ({
        id: x.id || crypto.randomUUID(),
        title: String(x.title || '').trim(),
        url: String(x.url || '').trim(), // כתובת התמונה (jpg/png/webp וכו׳)
        order: Number.isFinite(x.order) ? x.order : i + 1
      }))
    await ddb.send(
      new PutCommand({
        TableName: TABLE,
        Item: { pk: PK, sk: SK, items: clean, updatedAt: Date.now() }
      })
    )
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
