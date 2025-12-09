// File: src/app/admin/hooks/useAdminAuth.ts
'use client'
import { useEffect, useState } from 'react'
import { LS } from '../types'

export function useAdminAuth() {
  const [ready, setReady] = useState(false)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setOk(typeof window !== 'undefined' && localStorage.getItem(LS.ADMIN_AUTH) === '1')
    setReady(true)
  }, [])
  return { ready, ok }
}
