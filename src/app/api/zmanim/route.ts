// src/app/api/zmanim/route.ts
import { NextRequest, NextResponse } from 'next/server'

export const revalidate = 21600

export async function GET(req: NextRequest) {
  try {
    const urlObj = new URL(req.url)
    const params = urlObj.searchParams

    const latitude = params.get('lat') ?? process.env.NEXT_PUBLIC_LAT ?? '31.748' // בית שמש
    const longitude = params.get('lon') ?? process.env.NEXT_PUBLIC_LON ?? '34.988'
    const tzid = params.get('tzid') ?? process.env.NEXT_PUBLIC_TZ ?? 'Asia/Jerusalem'

    // אם לא נתנו date – ניקח את היום הנוכחי
    const date = params.get('date') ?? new Date().toISOString().slice(0, 10)

    const hebcalUrl =
      `https://www.hebcal.com/zmanim?cfg=json` +
      `&latitude=${encodeURIComponent(latitude)}` +
      `&longitude=${encodeURIComponent(longitude)}` +
      `&tzid=${encodeURIComponent(tzid)}` +
      `&date=${encodeURIComponent(date)}`

    const res = await fetch(hebcalUrl, { next: { revalidate } })
    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json({ error: 'hebcal-failed', status: res.status, detail: text }, { status: 502 })
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: 'api-exception', detail: message }, { status: 500 })
  }
}
