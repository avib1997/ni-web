// app/admin/page.tsx

export const dynamic = 'force-dynamic'
export const revalidate = 0

import AdminApp from './AdminApp'

export default function AdminPage() {
  return <AdminApp />
}
