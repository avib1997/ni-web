// src/app/admin/layout.tsx
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // העטיפה מסמנת שאנחנו באזור המנהל
  return <section className="admin-skin">{children}</section>
}
