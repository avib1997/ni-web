// file: src/app/api/quicklinks/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

type QuickLink = {
  id: string
  title: string
  href?: string
  url?: string
  order?: number
}

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const TABLE = process.env.CONFIG_TABLE as string
const PK = 'quicklinks'
const SK = 'v1'

export async function GET() {
  const out = await ddb.send(
    new GetCommand({
      TableName: TABLE,
      Key: { pk: PK, sk: SK }
    })
  )

  const items = (out.Item?.items as QuickLink[] | undefined) ?? []
  return NextResponse.json({ items })
}

export async function PUT(req: Request) {
  const body = (await req.json().catch(() => null)) as { items?: QuickLink[] } | null
  const items = body?.items

  if (!Array.isArray(items)) {
    return NextResponse.json({ error: 'bad payload' }, { status: 400 })
  }

  await ddb.send(
    new PutCommand({
      TableName: TABLE,
      Item: {
        pk: PK,
        sk: SK,
        items,
        updatedAt: new Date().toISOString()
      }
    })
  )

  return NextResponse.json({ ok: true })
}
