// File: src/app/admin/page.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import DirectoryAdmin from '../admin/directory'
// import PrayersAdmin from './sections/prayers-admin'
import AnnouncementsAdmin from './sections/announcements-admin'
import QuickLinksAdmin from './sections/quicklinks-admin'
import RolesAdmin from './sections/roles-admin'
import { useAdminAuth } from './hooks/useAdminAuth'
import Collapsible from './components/Collapsible'
import ContactsImport from './sections/contacts-import'
import PrayersAdminView from './sections/prayers-admin-view'
import CommunityAdmin from './sections/community-admin'
import BizAdsAdmin from './sections/biz-ads-admin'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
  const router = useRouter()
  const { ready, ok } = useAdminAuth()
  const [openId, setOpenId] = useState<string | null>('prayers') // איזה סקשן פתוח כברירת־מחדל

  useEffect(() => {
    if (ready && !ok) router.replace('/')
  }, [ready, ok, router])

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id)) // פתיחה של חדש סוגרת את הקודם
  }

  if (!ready) return null
  if (!ok) {
    return (
      <section className="card" style={{ maxWidth: 680, margin: '16px auto' }}>
        <h2 className="h2">נדרש להתחבר</h2>
        <p style={{ color: '#555' }}>ההתחברות מתבצעת מהדף הציבורי.</p>
        <Link href="/" className="btn">
          חזרה לדף הבית
        </Link>
      </section>
    )
  }
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
      <header style={{ top: 0, borderBottom: '1px solid #e4e4e7', padding: '12px 0', marginBottom: 12, textAlign: 'center', fontWeight: 800, fontSize: 32 }}>ניהול מערכת — נתיבות ישראל</header>
      <nav aria-label="ניווט ניהול" style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 16 }}>
        <Link href="/">חזרה לדף הראשי</Link>
      </nav>

      {/* Sections */}
      {/* <Collapsible title="ניהול זמני תפילה">
        <PrayersAdmin />
      </Collapsible> */}
      <Collapsible id="prayers" title="ניהול תבנית תפילה" open={openId === 'prayers'} onToggle={handleToggle}>
        <PrayersAdminView />
      </Collapsible>

      <Collapsible id="ann" title="ניהול הודעות" open={openId === 'ann'} onToggle={handleToggle}>
        <AnnouncementsAdmin />
      </Collapsible>

      <Collapsible id="qlinks" title="ניהול קישורים מהירים" open={openId === 'qlinks'} onToggle={handleToggle}>
        <QuickLinksAdmin />
      </Collapsible>

      <Collapsible title="מידע קהילתי" id={'community'} open={openId === 'community'} onToggle={handleToggle}>
        <CommunityAdmin />
      </Collapsible>

      <Collapsible id="roles" title="ניהול תפקידים" open={openId === 'roles'} onToggle={handleToggle}>
        <RolesAdmin />
      </Collapsible>

      <Collapsible id="directory" title="ניהול ספר הטלפונים" open={openId === 'directory'} onToggle={handleToggle}>
        <ContactsImport />
        <DirectoryAdmin />
      </Collapsible>

      <Collapsible id="biz-ads" title="ניהול עסקים בקהילה" open={openId === 'biz-ads'} onToggle={handleToggle}>
        <BizAdsAdmin />
      </Collapsible>

      <nav aria-label="ניווט ניהול" style={{ display: 'flex', gap: 12, justifyContent: 'center', margin: '16px 0' }}>
        <Link href="/"> חזרה לדף הראשי</Link>
      </nav>
      <p style={{ fontSize: 13, color: '#666', textAlign: 'center', marginTop: 12 }}>הנתונים נשמרים ב־AWS (עם גיבוי מקומי במקרה של תקלה).</p>
    </main>
  )
}
