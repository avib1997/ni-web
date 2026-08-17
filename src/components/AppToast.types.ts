// src/components/AppToast.types.ts
export type AppToastTone = 'success' | 'error' | 'warning' | 'info'

export type AppToastOptions = {
  message: string
  tone?: AppToastTone
  duration?: number
}
