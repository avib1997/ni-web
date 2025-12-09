// /src/app/api/upload-url/route.ts
import { NextResponse } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

type Body = {
  contentType?: string
  ext?: string
  prefix?: string
}

// טיפוסי תשובה
type Ok = { putUrl: string; key: string; publicUrl: string }
type Err = { error: string }

export async function OPTIONS() {
  // CORS preflight (אם תעלה מדומיין אחר)
  const res = NextResponse.json({})
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return res
}

export async function POST(req: Request) {
  try {
    const BUCKET = process.env.BUCKET_NAME
    if (!BUCKET) {
      return NextResponse.json<Err>({ error: 'Missing BUCKET_NAME env' }, { status: 500 })
    }

    const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1'

    const s3 = new S3Client({ region })

    const body = (await req.json()) as Body
    const contentType = body.contentType || 'application/octet-stream'
    const ext = (body.ext || '').replace(/^\./, '').toLowerCase() || 'bin'
    const prefix = (body.prefix || 'uploads').replace(/^\//, '').replace(/\/+$/, '')

    const y = new Date().getFullYear()
    const m = String(new Date().getMonth() + 1).padStart(2, '0')
    const key = `${prefix}/${y}/${m}/${randomUUID()}.${ext}`

    const putCmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType
      // לא שמים ACL public-read — נגיש דרך פרוקסי /api/file בשלב הבא
    })

    const putUrl = await getSignedUrl(s3, putCmd, { expiresIn: 60 * 5 }) // 5 דקות

    // נשתמש בפרוקסי פנימי כדי להגיש את הקובץ בלי ACL ציבורי
    const publicUrl = `/api/file?key=${encodeURIComponent(key)}`

    const res = NextResponse.json<Ok>({ putUrl, key, publicUrl }, { status: 200 })
    res.headers.set('Access-Control-Allow-Origin', '*')
    return res
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    return NextResponse.json<Err>({ error: msg }, { status: 500 })
  }
}
