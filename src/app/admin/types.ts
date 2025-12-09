// File: src/app/admin/types.ts
export type Announcement = { id: string; title: string; body: string; createdAt: string }
export type DayType = 'WEEKDAY' | 'FRIDAY' | 'SHABBAT' | 'HOLIDAY'
export type PrayerRow = { dayType: DayType; shacharit: string; mincha: string; maariv: string; notes?: string }
export type DisplayNames = { shacharit?: string; mincha?: string; maariv?: string }
export type ShabbatExtras = {
  kiddushaNote1?: string
  kiddushaNote2?: string
  kiddushaRabba?: string
  avotBanin?: string
  motzashA?: string
  motzashB?: string
}
export type ShabbatBlockKind = 'HEADER' | 'PRAYER' | 'NOTE'
export type ShabbatBlock = {
  id: string
  kind: ShabbatBlockKind
  title?: string
  name?: string
  value?: string
  text?: string
}
export type MetaBag = {
  displayNames?: DisplayNames
  shabbatExtras?: ShabbatExtras
  shabbatLayout?: ShabbatBlock[]
  shabbatTitle?: string
  weekdayNote?: string
}

export type RoleField = { id: string; label: string; value: string }
export type RoleCard = {
  id: string
  title: string
  name: string
  fields: RoleField[]
  order?: number
  avatarDataUrl?: string
  avatarUrl?: string
}

// Local‑storage keys
export const LS = {
  ADMIN_AUTH: 'adminAuth',
  ANNS: 'anns',
  PRAYERS: 'prayers',
  META: 'prayerMeta',
  QUICK: 'quickLinks',
  ROLES: 'gabbaiRoles'
} as const

export const DEFAULT_QUICK = [
  { id: 'd1', title: 'להו״ק נדרים ונדבות דרך נדרים פלוס לחץ כאן!', href: 'https://www.matara.pro/nedarimplus/online/?S=WCKv' },
  { id: 'd2', title: 'מניידים, חוסכים, ותורמים, בחשבון החשמל', href: 'https://matara.pro/nedarimplus/Forms/2820.html?k=364' },
  { id: 'd3', title: 'לחץ כאן לחתימה על בקשת הקצאה', href: 'https://docs.google.com/forms/d/e/1FAIpQLScfYzCVjnkNokyTEHJw6fdIaopDB0euHAokUhuamv3p62p3Ew/viewform?usp=header' }
] satisfies { id: string; title: string; href: string }[]

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  const s = JSON.stringify(value)
  window.localStorage.setItem(key, s)
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: s }))
}

export const LABELS: Record<DayType, string> = {
  WEEKDAY: 'תפילות חול',
  FRIDAY: 'תפילות ערב שבת',
  SHABBAT: 'תפילות שבת / חג',
  HOLIDAY: 'תפילות חג'
}
export const dotBreak = (s: string) => (s || '').replace(/(?<!\d)\.(?!\d)/g, '.\n')
export const emptyRow = (dayType: DayType): PrayerRow => ({ dayType, shacharit: '', mincha: '', maariv: '', notes: '' })

export type CommunityCategory = 'GEMACH' | 'EZRAT_AHIM' | 'TRANSPORT' | 'LIBRARY' | 'OTHER'

export type CommunityItem = {
  id: string
  title: string
  category: CommunityCategory
  area: string
  description?: string
  hours?: string
  phone?: string
  whatsapp?: string
  email?: string
  address?: string
  tags?: string[]
  isActive: boolean
  updatedAt: string
}

export const COMMUNITY_CATEGORY_LABEL: Record<CommunityCategory, string> = {
  GEMACH: 'גמ״ח',
  EZRAT_AHIM: 'נציג עזרת אחים',
  TRANSPORT: 'תחבורה קהילתית',
  LIBRARY: 'השאלת ספרים',
  OTHER: 'אחר'
}
