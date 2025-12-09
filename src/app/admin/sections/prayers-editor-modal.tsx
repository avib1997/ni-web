// file: src/app/admin/sections/prayers-editor-modal.tsx
'use client'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import PrayersAdmin, { type PrayersAdminHandle } from './prayers-admin'

export default function PrayersEditorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const adminRef = useRef<PrayersAdminHandle>(null)

  useEffect(() => {
    if (!open) return
    document.body.classList.add('admin-modal-open')
    return () => document.body.classList.remove('admin-modal-open')
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSaveAndClose = async () => {
    try {
      await adminRef.current?.save() // שמירה: ענן ואם אין—מקומי (ימומש בתוך PrayersAdmin)
      onClose()
    } catch {
      // אופציונלי: הודעת שגיאה והשארת המודאל פתוח
      // alert('שמירה נכשלה');
    }
  }

  return createPortal(
    <>
      <div className="admin-modal-backdrop" onClick={onClose} />
      <div className="admin-modal" role="dialog" aria-modal="true" aria-label="עריכת זמני תפילה">
        <div className="h2">עריכת זמני תפילה</div>

        <div className="admin-modal__scroll">
          <PrayersAdmin ref={adminRef} />
        </div>

        <div className="admin-modal__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            סגור
          </button>
          <button type="button" className="btn" onClick={handleSaveAndClose}>
            שמירה
          </button>
        </div>
      </div>
    </>,
    document.body
  )
}

// file: src/app/admin/sections/prayers-editor-modal.tsx
// 'use client'
// import { useCallback, useEffect, useRef } from 'react'
// import { createPortal } from 'react-dom'
// import PrayersAdmin, { type PrayersAdminHandle } from './prayers-admin'
// import './prayers-editor.css' // ← חדש

// type Props = { open: boolean; onClose: () => void }

// export default function PrayersEditorModal({ open, onClose }: Props) {
//   const adminRef = useRef<PrayersAdminHandle>(null)

//   useEffect(() => {
//     if (!open) return
//     document.body.classList.add('admin-modal-open')
//     return () => document.body.classList.remove('admin-modal-open')
//   }, [open])

//   useEffect(() => {
//     if (!open) return
//     const t = setTimeout(() => adminRef.current?.focusFirst?.(), 0)
//     return () => clearTimeout(t)
//   }, [open])

//   const handleCloseAttempt = useCallback(() => {
//     const dirty = adminRef.current?.isDirty?.() ?? false
//     if (dirty) {
//       const ok = window.confirm('יש שינויים שלא נשמרו. לסגור בלי לשמור?')
//       if (!ok) return
//     }
//     onClose()
//   }, [onClose])

//   useEffect(() => {
//     if (!open) return
//     const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleCloseAttempt() }
//     window.addEventListener('keydown', onKey)
//     return () => window.removeEventListener('keydown', onKey)
//   }, [open, handleCloseAttempt])

//   const handleSaveAndClose = useCallback(async () => {
//     try { await adminRef.current?.save(); onClose() } catch {}
//   }, [onClose])

//   if (!open) return null

//   return createPortal(
//     <div className="pe-root" onClick={handleCloseAttempt}>
//       <div className="pe-backdrop" />
//       <div className="pe-container" onClick={(e) => e.stopPropagation()}>
//         <div className="pe-modal" role="dialog" aria-modal="true" aria-label="עריכת זמני תפילה">
//           <header className="pe-topbar">
//             <div className="pe-title">עריכת זמני תפילה</div>
//             <div className="pe-topbar__right">
//               <span className="pe-status">● טיוטה</span>
//               <button className="btn btn--ghost" onClick={handleCloseAttempt}>סגור</button>
//               <button className="btn" onClick={handleSaveAndClose}>שמירה</button>
//             </div>
//           </header>

//           <div className="pe-body">
//             <aside className="pe-aside">
//               <div className="pe-card">
//                 <div className="pe-card__title">פעולות</div>
//                 <button className="btn btn--light" onClick={() => adminRef.current?.save()}>שמירה מהירה</button>
//               </div>
//             </aside>

//             <div className="pe-main">
//               <div className="pe-card" style={{ height: '100%', overflow: 'auto' }}>
//                 <PrayersAdmin ref={adminRef} />
//               </div>
//             </div>

//             <div className="pe-preview" />
//           </div>
//         </div>
//       </div>
//     </div>,
//     document.body
//   )
// }
