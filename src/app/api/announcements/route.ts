// src/app/api/announcements/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, ScanCommand, PutCommand, DeleteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
type Announcement = {
  id: string
  title: string
  body: string
  createdAt: string
}

type PostBody = {
  title: string
  content: string
}

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}))

// מקור יחיד לשם הטבלה — מה-ENV שהעברנו ב-SST
const TABLE = process.env.ANNOUNCEMENTS_TABLE as string

function toAnnouncement(item: Record<string, unknown>): Announcement {
  return {
    id: String(item.id ?? ''),
    title: String(item.title ?? ''),
    body: String(item.body ?? ''),
    createdAt: String(item.createdAt ?? '')
  }
}

export async function GET() {
  const out = await client.send(new ScanCommand({ TableName: TABLE, Limit: 50 }))
  const rawItems = (out.Items ?? []) as Array<Record<string, unknown>>
  const items = rawItems
    .map(toAnnouncement)
    .filter((x) => x.id && x.title && x.createdAt)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return NextResponse.json(items)
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')?.trim()
  if (!id) {
    return NextResponse.json({ error: 'id חובה כ-query param' }, { status: 400 })
  }

  try {
    await client.send(
      new DeleteCommand({
        TableName: process.env.ANNOUNCEMENTS_TABLE as string,
        Key: { id }
      })
    )
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: string; title?: string; content?: string } | null
  const id = String(body?.id ?? '').trim()
  const title = String(body?.title ?? '').trim()
  const content = String(body?.content ?? '').trim()

  if (!id || !title || !content) {
    return NextResponse.json({ error: 'id, title ו-content חובה' }, { status: 400 })
  }

  try {
    await client.send(
      new UpdateCommand({
        TableName: TABLE,
        Key: { id },
        UpdateExpression: 'SET title = :title, body = :body',
        ExpressionAttributeValues: {
          ':title': title,
          ':body': content
        },
        ReturnValues: 'ALL_NEW'
      })
    )

    return NextResponse.json({
      id,
      title,
      body: content,
      createdAt: new Date().toISOString()
    })
  } catch {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Partial<PostBody> | null
  const title = String(body?.title ?? '').trim()
  const content = String(body?.content ?? '').trim()

  if (!title || !content) {
    return NextResponse.json({ error: 'title ו-content חובה' }, { status: 400 })
  }

  const item: Announcement = {
    id: crypto.randomUUID(),
    title,
    body: content,
    createdAt: new Date().toISOString()
  }

  await client.send(new PutCommand({ TableName: TABLE, Item: item }))
  return NextResponse.json(item, { status: 201 })
}
