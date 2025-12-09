// file: src/app/api/uploads/presign/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

const BUCKET = process.env.BUCKET_NAME!
const REGION = process.env.AWS_REGION || 'eu-west-1'
const PUBLIC_BASE = process.env.ASSETS_PUBLIC_BASE! // מגיע מ-sst.config.ts

const s3 = new S3Client({ region: REGION })

export async function POST(req: NextRequest) {
  try {
    const { ext, contentType, prefix = 'biz-ads' } = await req.json()
    const id = randomUUID()
    const cleanExt = String(ext || '').replace(/^\./, '') || 'bin'
    const key = `${prefix}/${id}.${cleanExt}`

    // Presigned PUT להעלאה
    const cmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType || 'application/octet-stream'
      // אין צורך ב-ACL כש-bucket public + BOE
    })
    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn: 60 })

    // URL ציבורי לצפייה
    const publicUrl = `${PUBLIC_BASE.replace(/\/$/, '')}/${key}`

    return NextResponse.json({ ok: true, uploadUrl, key, publicUrl })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
