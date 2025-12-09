// file: src/app/admin/sections/zmanim-calc.ts

// טיפוס בסיסי לחלק times של תשובת Hebcal /zmanim
export type HebcalTimes = {
  sunset?: string
  sofZmanTfilaGra?: string
  sofZmanTfillaGra?: string
  sofZmanTfilaGRA?: string
  [key: string]: string | undefined
}

// טיפוס כללי לתשובת Hebcal /zmanim
export type HebcalZmanim = {
  times?: HebcalTimes
  [key: string]: unknown
}

// זמני שבת אוטומטיים שנשתמש בהם במערכת
export type AutoShabbatTimes = {
  minchaErevShabbat: string // מנחה ערב שב"ק – 25 דקות לפני שקיעה
  maarivLeilShabbat: string // מעריב ליל שב"ק – 30 דקות אחרי שקיעה
  shacharitShabbat: string // שחרית שבת – 50 דק' לפני סוף זמן תפילה לגר"א
  minchaAShabbat: string // מנחה א בשבת – שעה לפני שקיעה
  minchaBShabbat: string // מנחה ב בשבת – 35 דק' לפני שקיעה
  maarivAMotzash: string // מעריב א במוצ"ש – 40 דקות אחרי שקיעה
  maarivBMotzash: string // מעריב ב במוצ"ש – 56 דקות אחרי שקיעה
}

// המרות בסיסיות לתאריך/שעה
function toDate(src?: string): Date | null {
  if (!src) return null
  const d = new Date(src)
  return Number.isNaN(d.getTime()) ? null : d
}

function addMinutes(base: Date | null, minutes: number): Date | null {
  if (!base) return null
  return new Date(base.getTime() + minutes * 60_000)
}

function formatHHmm(d: Date | null): string {
  if (!d) return ''
  const hh = d.getHours().toString().padStart(2, '0')
  const mm = d.getMinutes().toString().padStart(2, '0')
  return `${hh}:${mm}`
}

/**
 * חישוב זמני תפילות שבת על בסיס נתוני Hebcal
 *
 * מנחה ערב שבת: 25 דק' לפני שקיעה
 * מעריב ליל שבת: 30 דק' אחרי שקיעה
 * שחרית שבת: 50 דק' לפני סוף זמן תפילה לגר"א
 * מנחה א שבת: 60 דק' לפני שקיעה
 * מנחה ב שבת: 35 דק' לפני שקיעה
 * מעריב א מוצ"ש: 40 דק' אחרי שקיעה
 * מעריב ב מוצ"ש: 56 דק' אחרי שקיעה
 */
export function calcAutoShabbatTimes(src: HebcalZmanim): AutoShabbatTimes {
  const times = src.times ?? {}

  const sunset = toDate(times.sunset)

  const sofZmanTfilaGra = toDate(times.sofZmanTfilaGra || times.sofZmanTfillaGra || times.sofZmanTfilaGRA)

  const minchaErevShabbat = formatHHmm(addMinutes(sunset, -22))
  const maarivLeilShabbat = formatHHmm(addMinutes(sunset, 33))
  const shacharitShabbat = formatHHmm(addMinutes(sofZmanTfilaGra, -44))
  const minchaAShabbat = formatHHmm(addMinutes(sunset, -57))
  const minchaBShabbat = formatHHmm(addMinutes(sunset, -32))
  const maarivAMotzash = formatHHmm(addMinutes(sunset, 37))
  const maarivBMotzash = formatHHmm(addMinutes(sunset, 53))

  return {
    minchaErevShabbat,
    maarivLeilShabbat,
    shacharitShabbat,
    minchaAShabbat,
    minchaBShabbat,
    maarivAMotzash,
    maarivBMotzash
  }
}
