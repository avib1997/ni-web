// src/hooks/useAppToast.ts
'use client'

import { useCallback, useState } from 'react'
import type { AppToastTone } from '@/components/AppToast'

type ShowToastInput = {
  message: string
  tone?: AppToastTone
  duration?: number
}

export function useAppToast() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState<AppToastTone>('success')
  const [duration, setDuration] = useState(2600)

  const closeToast = useCallback(() => {
    setOpen(false)
  }, [])

  const showToast = useCallback(({ message, tone = 'success', duration = 2600 }: ShowToastInput) => {
    setMessage(message)
    setTone(tone)
    setDuration(duration)
    setOpen(false)

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setOpen(true)
      })
    })
  }, [])

  return {
    toast: {
      open,
      message,
      tone,
      duration
    },
    showToast,
    closeToast
  }
}
