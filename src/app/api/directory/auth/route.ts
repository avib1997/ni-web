// file: src/app/api/directory/auth/route.ts
import { NextResponse } from 'next/server'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb'

export const dynamic = 'force-dynamic'

function getEnvCode(): string {
  return (process.env.DIR_CODE || process.env.DirCode || '').trim()
}

/** נירמול ספרות בלבד */
function digitsOnly(s: string) {
  return (s || '').replace(/\D/g, '')
}
/** וריאנטים שקולים לישראל: 05XXXXXXXX ↔ 9725XXXXXXXX */
function phoneVariants(raw: string): string[] {
  const d = digitsOnly(raw)
  if (!d) return []
  const out = new Set<string>([d])

  // אם מתחיל ב-9725… -> הוסף וריאנט 05…
  if (d.startsWith('9725')) out.add('0' + d.slice(2)) // 9725XXXXXXXX -> 05XXXXXXXX
  // אם מתחיל ב-05… -> הוסף וריאנט 9725…
  if (d.startsWith('05')) out.add('972' + d.slice(1)) // 05XXXXXXXX -> 9725XXXXXXXX

  return Array.from(out)
}

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true }
})
const TABLE = process.env.CONFIG_TABLE as string
const PK = 'directory'
const SK = 'v1'

export async function POST(req: Request) {
  const envCode = getEnvCode()
  if (!envCode) {
    return NextResponse.json({ error: 'missing-secret', hint: 'Set secret "DirCode" and redeploy' }, { status: 500 })
  }

  // שליפת הקוד מהבקשה (JSON או טקסט)
  let code = ''
  try {
    const body = (await req.json()) as { code?: string }
    code = (body?.code || '').trim()
  } catch {
    const t = (await req.text()).trim()
    if (t) {
      try {
        code = (JSON.parse(t)?.code || '').trim()
      } catch {
        code = t
      }
    }
  }

  // 1) אם הקוד שווה לסיסמת הקהילה — אשר
  const isEnvOk = !!code && code === envCode

  // 2) אחרת: בדיקה מול רשימת טלפונים באלפון (ב־DynamoDB)
  let isPhoneOk = false
  if (!isEnvOk && code) {
    try {
      const got = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: PK, sk: SK } }))
      const items = (got.Item?.items as Array<{ phone?: string }> | undefined) ?? []
      const cands = phoneVariants(code) // כל הווריאנטים האפשריים לקוד שהוזן
      // בניית סט של וריאנטים לכל מספר באלפון
      const phoneSet = new Set<string>()
      for (const it of items) {
        if (!it?.phone) continue
        for (const v of phoneVariants(it.phone)) phoneSet.add(v)
      }
      // תקין אם אחד הווריאנטים של הקלט נמצא בסט
      isPhoneOk = cands.some((v) => phoneSet.has(v))
    } catch {
      // במקרה של שגיאת DB – לא מאשרים, אבל לא מפילים שרת
      isPhoneOk = false
    }
  }

  if (!isEnvOk && !isPhoneOk) {
    return NextResponse.json({ ok: false, reason: 'bad-code' }, { status: 401 })
  }

  // הצלחה: מנפיקים cookie גישה ל-10 דקות
  const res = NextResponse.json({ ok: true, via: isEnvOk ? 'community-code' : 'phone' })
  res.cookies.set('dir_pass', '1', {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10 // 10 דקות
  })
  return res
}
