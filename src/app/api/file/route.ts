// /src/app/api/file/route.ts
import { NextResponse } from 'next/server'
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'

function getRegion() {
  return process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1'
}

async function fetchFromS3(key: string) {
  const BUCKET = process.env.BUCKET_NAME
  if (!BUCKET) throw new Error('Missing BUCKET_NAME env')

  const s3 = new S3Client({ region: getRegion() })
  const res = await s3.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key
    })
  )
  return res
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const key = url.searchParams.get('key') || ''
    if (!key) return NextResponse.json({ error: 'missing key' }, { status: 400 })

    const s3res = await fetchFromS3(key)

    const body = s3res.Body as unknown as ReadableStream
    const headers = new Headers()
    headers.set('Content-Type', s3res.ContentType || 'application/octet-stream')
    if (s3res.ETag) headers.set('ETag', s3res.ETag.replace(/"/g, ''))
    headers.set('Cache-Control', 'public, max-age=3600')
    // אם רוצים הורדה כקובץ:
    // headers.set('Content-Disposition', `inline; filename="${key.split('/').pop()}"`)

    return new Response(body, { status: 200, headers })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown'
    const code = /NoSuchKey|NotFound/.test(msg) ? 404 : 500
    return NextResponse.json({ error: msg }, { status: code })
  }
}

export async function HEAD(req: Request) {
  // תשובה מינימלית ל-HEAD (שימושי ל-Image preload)
  const url = new URL(req.url)
  const key = url.searchParams.get('key') || ''
  if (!key) return new Response(null, { status: 400 })
  try {
    const s3res = await fetchFromS3(key)
    const headers = new Headers()
    headers.set('Content-Type', s3res.ContentType || 'application/octet-stream')
    if (s3res.ETag) headers.set('ETag', s3res.ETag.replace(/"/g, ''))
    headers.set('Cache-Control', 'public, max-age=3600')
    return new Response(null, { status: 200, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}
