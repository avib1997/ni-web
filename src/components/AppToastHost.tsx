// src/components/AppToastHost.tsx
'use client'

import AppToast, { type AppToastTone } from '@/components/AppToast'

type AppToastHostProps = {
  open: boolean
  message: string
  tone: AppToastTone
  duration: number
  onClose: () => void
}

export default function AppToastHost({ open, message, tone, duration, onClose }: AppToastHostProps) {
  return <AppToast open={open} message={message} tone={tone} duration={duration} onClose={onClose} />
}
