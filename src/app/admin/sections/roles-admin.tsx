// // File: src/app/admin/sections/roles-admin.tsx
// 'use client'
// import Image from 'next/image'
// import { useEffect, useState } from 'react'
// import { LS, RoleCard } from '../types'

// export default function RolesAdmin() {
//   const [roles, setRoles] = useState<RoleCard[]>([])
//   const [uploadingId, setUploadingId] = useState<string | null>(null)

//   useEffect(() => {
//     ;(async () => {
//       try {
//         const res = await fetch('/api/roles', { cache: 'no-store' })
//         if (!res.ok) throw new Error('bad')
//         const { roles: data } = (await res.json()) as { roles?: RoleCard[] }
//         setRoles(Array.isArray(data) ? data : [])
//       } catch {
//         try {
//           const rawRoles = window.localStorage.getItem(LS.ROLES)
//           setRoles(rawRoles ? (JSON.parse(rawRoles) as RoleCard[]) : [])
//         } catch {
//           setRoles([])
//         }
//       }
//     })()
//   }, [])

//   async function persistRoles(next: RoleCard[]) {
//     setRoles(next)
//     const s = JSON.stringify(next)
//     localStorage.setItem(LS.ROLES, s)
//     window.dispatchEvent(new StorageEvent('storage', { key: LS.ROLES, newValue: s }))
//     try {
//       const res = await fetch('/api/roles', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roles: next }), cache: 'no-store' })
//       if (!res.ok) throw new Error('bad')
//     } catch {}
//   }
//   async function addRole() {
//     const next: RoleCard[] = [...(roles ?? []), { id: crypto.randomUUID(), title: 'תפקיד', name: '', fields: [] }]
//     await persistRoles(next)
//   }
//   async function removeRole(id: string) {
//     await persistRoles((roles ?? []).filter((r) => r.id !== id))
//   }
//   async function moveRole(id: string, dir: -1 | 1) {
//     const arr = [...roles]
//     const i = arr.findIndex((r) => r.id === id)
//     if (i < 0) return
//     const j = i + dir
//     if (j < 0 || j >= arr.length) return
//     const [it] = arr.splice(i, 1)
//     arr.splice(j, 0, it)
//     await persistRoles(arr)
//   }
//   async function updateRole(id: string, patch: Partial<RoleCard>) {
//     const next = roles.map((r) => (r.id === id ? { ...r, ...patch } : r))
//     await persistRoles(next)
//   }
//   async function addField(roleId: string) {
//     const next = roles.map((r) => (r.id === roleId ? { ...r, fields: [...r.fields, { id: crypto.randomUUID(), label: '', value: '' }] } : r))
//     await persistRoles(next)
//   }
//   async function updateField(roleId: string, fieldId: string, patch: Partial<RoleCard['fields'][number]>) {
//     const next = roles.map((r) => (r.id === roleId ? { ...r, fields: r.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)) } : r))
//     await persistRoles(next)
//   }
//   async function removeField(roleId: string, fieldId: string) {
//     const next = roles.map((r) => (r.id === roleId ? { ...r, fields: r.fields.filter((f) => f.id !== fieldId) } : r))
//     await persistRoles(next)
//   }

//   async function handleAvatarFile(roleId: string, file?: File) {
//     if (!file) return
//     const localPreview = URL.createObjectURL(file)
//     await updateRole(roleId, { avatarDataUrl: localPreview })
//     setUploadingId(roleId)
//     try {
//       const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
//       const contentType = file.type || 'image/jpeg'
//       const r = await fetch('/api/upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType, ext, prefix: 'roles' }) })
//       if (!r.ok) throw new Error('upload-url failed')
//       const { putUrl, publicUrl } = await r.json()
//       const buf = await file.arrayBuffer()
//       const putRes = await fetch(putUrl, { method: 'PUT', headers: { 'Content-Type': contentType }, body: buf })
//       if (!putRes.ok) throw new Error('S3 PUT failed')
//       await updateRole(roleId, { avatarUrl: publicUrl, avatarDataUrl: publicUrl })
//     } catch {
//       alert('העלאת התמונה נכשלה. נשארת תצוגה מקדימה מקומית בלבד.')
//     } finally {
//       setUploadingId(null)
//     }
//   }

//   return (
//     <section className="card" id="roles" style={{ marginTop: 16 }}>
//       <div className="h2">🤝 אזור גבאים / בעלי תפקידים</div>
//       <div style={{ marginBottom: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
//         <button type="button" className="btn" onClick={addRole}>
//           הוסף כרטיס תפקיד
//         </button>
//       </div>
//       {roles.length === 0 ? (
//         <p style={{ margin: 0, color: '#666' }}>אין כרטיסים עדיין. הוסף כרטיס תפקיד והתחל למלא.</p>
//       ) : (
//         <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
//           {roles.map((r, index) => (
//             <li key={r.id} className="card" style={{ padding: 12 }}>
//               <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
//                 <span className="slot-pill" style={{ fontWeight: 800 }}>
//                   {index + 1}
//                 </span>
//                 <input value={r.title} onChange={(e) => updateRole(r.id, { title: e.target.value })} placeholder="כותרת התפקיד" style={{ fontWeight: 700, flex: 1 }} />
//                 <button type="button" className="btn" onClick={() => moveRole(r.id, -1)} aria-label="למעלה">
//                   ↑
//                 </button>
//                 <button type="button" className="btn" onClick={() => moveRole(r.id, +1)} aria-label="למטה">
//                   ↓
//                 </button>
//                 <button type="button" className="btn btn--danger" onClick={() => removeRole(r.id)}>
//                   מחיקה
//                 </button>
//               </div>
//               <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 8, alignItems: 'center' }}>
//                 <label>שם</label>
//                 <input value={r.name} onChange={(e) => updateRole(r.id, { name: e.target.value })} placeholder="שם מלא" />
//                 <label>תמונה</label>
//                 <div style={{ display: 'grid', gap: 8 }}>
//                   {r.avatarUrl || r.avatarDataUrl ? (
//                     <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//                       <Image
//                         src={(r.avatarUrl || r.avatarDataUrl)!}
//                         alt="avatar preview"
//                         width={56}
//                         height={56}
//                         unoptimized
//                         style={{ objectFit: 'cover', borderRadius: 8, border: '1px solid #e4e4e7' }}
//                       />
//                       <button type="button" className="btn btn--secondary" onClick={() => updateRole(r.id, { avatarUrl: undefined, avatarDataUrl: undefined })}>
//                         נקה תמונה
//                       </button>
//                     </div>
//                   ) : (
//                     <small style={{ color: '#777' }}>תמונה תוצג לאחר בחירה/העלאה</small>
//                   )}
//                   <input type="file" accept="image/*" onChange={(e) => handleAvatarFile(r.id, e.currentTarget.files?.[0])} disabled={uploadingId === r.id} />
//                   {uploadingId === r.id ? <small style={{ color: '#777' }}>מעלה…</small> : null}
//                 </div>
//               </div>
//               <div style={{ marginTop: 10 }}>
//                 <div className="h2" style={{ fontSize: 16, marginBottom: 8 }}>
//                   שדות חופשיים
//                 </div>
//                 {r.fields.length === 0 ? (
//                   <p style={{ margin: 0, color: '#777' }}>אין שדות. אפשר להוסיף לדוגמה: ״מייל״, ״טלפון״, ״וואטסאפ״.</p>
//                 ) : (
//                   <div style={{ display: 'grid', gap: 8 }}>
//                     {r.fields.map((f) => (
//                       <div key={f.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
//                         <input value={f.label} onChange={(e) => updateField(r.id, f.id, { label: e.target.value })} placeholder="שם שדה" />
//                         <input value={f.value} onChange={(e) => updateField(r.id, f.id, { value: e.target.value })} placeholder="התוכן" />
//                         <button type="button" className="btn btn--danger" onClick={() => removeField(r.id, f.id)}>
//                           מחק
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//                 <div style={{ marginTop: 8 }}>
//                   <button type="button" className="btn" onClick={() => addField(r.id)}>
//                     הוסף שורה
//                   </button>
//                 </div>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </section>
//   )
// }

// File: src/app/admin/sections/roles-admin.tsx
'use client'
import { useEffect, useState } from 'react'
import { LS, RoleCard } from '../types'

export default function RolesAdmin() {
  const [roles, setRoles] = useState<RoleCard[]>([])

  // ---- LOAD ----
  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/roles', { cache: 'no-store' })
        if (!res.ok) throw new Error('bad')
        const { roles: data } = (await res.json()) as { roles?: RoleCard[] }
        setRoles(Array.isArray(data) ? data : [])
      } catch {
        try {
          const raw = window.localStorage.getItem(LS.ROLES)
          setRoles(raw ? (JSON.parse(raw) as RoleCard[]) : [])
        } catch {
          setRoles([])
        }
      }
    })()
  }, [])

  // ---- SAVE ----
  async function persistRoles(next: RoleCard[]) {
    setRoles(next)
    const s = JSON.stringify(next)
    localStorage.setItem(LS.ROLES, s)
    window.dispatchEvent(new StorageEvent('storage', { key: LS.ROLES, newValue: s }))
    try {
      const res = await fetch('/api/roles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles: next }),
        cache: 'no-store'
      })
      if (!res.ok) throw new Error('bad')
    } catch {}
  }

  // ---- CRUD ----
  const addRole = async () => {
    const next: RoleCard[] = [...(roles ?? []), { id: crypto.randomUUID(), title: 'תפקיד', name: '', fields: [] }]
    await persistRoles(next)
  }
  const removeRole = async (id: string) => {
    await persistRoles((roles ?? []).filter((r) => r.id !== id))
  }
  const moveRole = async (id: string, dir: -1 | 1) => {
    const arr = [...roles]
    const i = arr.findIndex((r) => r.id === id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= arr.length) return
    const [it] = arr.splice(i, 1)
    arr.splice(j, 0, it)
    await persistRoles(arr)
  }
  const updateRole = async (id: string, patch: Partial<RoleCard>) => {
    const next = roles.map((r) => (r.id === id ? { ...r, ...patch } : r))
    await persistRoles(next)
  }
  const addField = async (roleId: string) => {
    const next = roles.map((r) => (r.id === roleId ? { ...r, fields: [...r.fields, { id: crypto.randomUUID(), label: '', value: '' }] } : r))
    await persistRoles(next)
  }
  const updateField = async (roleId: string, fieldId: string, patch: Partial<RoleCard['fields'][number]>) => {
    const next = roles.map((r) => (r.id === roleId ? { ...r, fields: r.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)) } : r))
    await persistRoles(next)
  }
  const removeField = async (roleId: string, fieldId: string) => {
    const next = roles.map((r) => (r.id === roleId ? { ...r, fields: r.fields.filter((f) => f.id !== fieldId) } : r))
    await persistRoles(next)
  }

  // ---- RENDER ----
  return (
    <section className="card" id="roles" style={{ marginTop: 16 }}>
      <div className="h2">🤝 אזור גבאים / בעלי תפקידים</div>

      <div style={{ marginBottom: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn" onClick={addRole}>
          הוסף כרטיס תפקיד
        </button>
      </div>

      {roles.length === 0 ? (
        <p style={{ margin: 0, color: '#666' }}>אין כרטיסים עדיין. הוסף כרטיס תפקיד והתחל למלא.</p>
      ) : (
        <ul className="admin-roles-list">
          {roles.map((r, index) => (
            <li key={r.id} className="admin-role-card card">
              {/* שורת שליטה */}
              <div className="admin-toolbar">
                <span className="slot-pill" style={{ fontWeight: 800 }}>
                  {index + 1}
                </span>
                <button type="button" className="btn" onClick={() => moveRole(r.id, -1)} aria-label="למעלה">
                  ↑
                </button>
                <button type="button" className="btn" onClick={() => moveRole(r.id, +1)} aria-label="למטה">
                  ↓
                </button>
                <button type="button" className="btn btn--danger" onClick={() => removeRole(r.id)}>
                  מחיקה
                </button>
              </div>

              {/* טופס עריכה — רק השדות הרלוונטיים */}
              <div className="admin-grid">
                <label>תפקיד</label>
                <input value={r.title} onChange={(e) => updateRole(r.id, { title: e.target.value })} placeholder="כותרת התפקיד (למשל: גבאי, גבאית, אחראי תפילה)" />

                <label>שם</label>
                <input value={r.name} onChange={(e) => updateRole(r.id, { name: e.target.value })} placeholder="שם מלא" />
              </div>

              <div style={{ marginTop: 10 }}>
                <div className="h2" style={{ fontSize: 16, marginBottom: 8 }}>
                  שדות חופשיים
                </div>
                {r.fields.length === 0 ? (
                  <p style={{ margin: 0, color: '#777' }}>אין שדות. אפשר להוסיף למשל: &quot;טלפון&quot;, &quot;אימייל&quot;, &quot;וואטסאפ&quot;.</p>
                ) : (
                  <div className="fields-grid">
                    {r.fields.map((f) => (
                      <div key={f.id} className="field-row">
                        <input value={f.label} onChange={(e) => updateField(r.id, f.id, { label: e.target.value })} placeholder="שם שדה (למשל: טלפון)" />
                        <input value={f.value} onChange={(e) => updateField(r.id, f.id, { value: e.target.value })} placeholder="תוכן (למשל: 050-1234567)" />
                        <button type="button" className="btn btn--danger" onClick={() => removeField(r.id, f.id)}>
                          מחק
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ marginTop: 8 }}>
                  <button type="button" className="btn" onClick={() => addField(r.id)}>
                    הוסף שורה
                  </button>
                </div>
              </div>

              {/* תצוגה מקדימה תואמת לתצוגה הציבורית */}
              <div className="public-preview">
                <div className="role-title"> {r.title || 'תפקיד'} </div>
                <div className="role-name"> {r.name || '—'} </div>
                {r.fields.length > 0 && (
                  <ul className="role-fields">
                    {r.fields.map((f) => (
                      <li key={f.id} className="role-field-line">
                        <span className="role-field-label">{(f.label || '—') + (f.value ? ':' : '')}</span>
                        {f.value ? <span className="role-field-value">{f.value}</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .admin-roles-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 12px;
        }
        .admin-role-card {
          padding: 12px;
        }
        .admin-toolbar {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 10px;
        }
        .admin-grid {
          display: grid;
          grid-template-columns: 140px 1fr;
          gap: 8px;
          align-items: center;
        }
        .fields-grid {
          display: grid;
          gap: 8px;
        }
        .field-row {
          display: grid;
          grid-template-columns: 1fr 2fr auto;
          gap: 8px;
          align-items: center;
        }

        /* --- תצוגת תצוגה-מקדימה (תואמת פובליק) --- */
        .public-preview {
          margin-top: 14px;
          text-align: center;
          padding: 14px 8px;
          border-radius: 14px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.04));
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 4px 12px rgba(0, 0, 0, 0.3);
        }
        .role-title {
          color: #fff; /* תפקיד בלבן */
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 4px;
        }
        .role-name {
          color: #ffd700; /* שם בזהב */
          font-weight: 800;
          font-size: 1.25rem;
          margin-bottom: 8px;
        }
        .role-fields {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          color: #ddd;
          font-size: 0.9rem;
        }
        .role-field-line {
          display: flex;
          gap: 6px;
        }
        .role-field-label {
          font-weight: 600;
        }
        .role-field-value {
          font-weight: 400;
        }
      `}</style>
    </section>
  )
}
