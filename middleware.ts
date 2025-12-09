// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname

  // 1) לכל /admin קבע cookie נוח (לא קריטי לפתרון אבל נשאר)
  if (p.startsWith('/admin')) {
    const res = NextResponse.next()
    const isProd = process.env.NODE_ENV === 'production'
    res.cookies.set('dir_pass', '1', {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12
    })
    return res
  }

  // 2) לכל /api/directory הזרק כותרת פנימית שה-API יזהה כמגיע מעמוד ניהול
  if (p.startsWith('/api/directory')) {
    const headers = new Headers(req.headers)
    headers.set('x-ni-admin', '1')
    return NextResponse.next({ request: { headers } })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/directory/:path*']
}
