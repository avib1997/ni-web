import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')
  const name = (searchParams.get('name') || 'file').replace(/[^\w\d_-]+/g, '_')
  if (!url) return new Response('Missing url', { status: 400 })

  const r = await fetch(url)
  if (!r.ok || !r.body) return new Response('Upstream error', { status: 502 })

  const ct = r.headers.get('content-type') || 'application/octet-stream'
  return new Response(r.body, {
    headers: {
      'content-type': ct,
      'content-disposition': `attachment; filename="${name}"`
    }
  })
}
