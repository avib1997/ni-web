// file: src/app/api/admin-login/route.ts

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { pin } = await req.json()

    // שליפת הפינים מהענן (משתני סביבה מאוחסנים ב-.env)
    const validPins = [process.env.ADMIN_PIN_1, process.env.ADMIN_PIN_2, process.env.ADMIN_PIN_3].filter(Boolean)

    if (validPins.includes(pin)) {
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ ok: false, message: 'סיסמה שגויה' }, { status: 401 })
  } catch {
    return NextResponse.json({ ok: false, message: 'שגיאת שרת' }, { status: 500 })
  }
}
