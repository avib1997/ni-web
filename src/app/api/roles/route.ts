// src/app/api/roles/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'

type RoleField = { id: string; label: string; value: string }
type RoleCard = { id: string; title: string; name: string; fields: RoleField[]; order?: number; avatarUrl?: string }

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const TABLE = process.env.CONFIG_TABLE as string
const PK = 'roles'
const SK = 'v1'

export async function GET() {
  const out = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
  const roles = (out.Item?.roles as RoleCard[] | undefined) ?? []
  return NextResponse.json({ roles })
}

export async function PUT(req: Request) {
  const body = (await req.json().catch(() => null)) as { roles?: RoleCard[] } | null
  const roles = body?.roles
  if (!Array.isArray(roles)) return NextResponse.json({ error: 'bad payload' }, { status: 400 })
  await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: PK, sk: SK, roles, updatedAt: new Date().toISOString() } }))
  return NextResponse.json({ ok: true })
}
