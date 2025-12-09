// file: src/components/EqualWeb.tsx
'use client'

import { useEffect } from 'react'

type InterdealConfig = {
  sitekey: string
  domains: { js: string; acc: string }
  Position: 'left' | 'right' | (string & {}) // שומר גמישות
  Menulang: string
  draggable: boolean
  btnStyle: {
    vPosition: [string, string]
    margin: [string, string]
    scale: [string, string]
    color: { main: string; second: string }
    icon: { outline: boolean; outlineColor: string; type: number; shape: 'circle' | 'square' | (string & {}) }
  }
}

declare global {
  interface Window {
    interdeal?: InterdealConfig
    __EW_LOADED__?: boolean
  }
}


export default function EqualWeb() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (location.pathname.startsWith('/admin')) return
    if (window.__EW_LOADED__ || document.getElementById('equalweb-core')) return
    window.__EW_LOADED__ = true

    // קונפיג בדיוק לפי ההנחיות, עם ה-sitekey מה-ENV
    window.interdeal = {
      sitekey: process.env.NEXT_PUBLIC_EQUALWEB_SITEKEY || 'adb47dd686a38608661076b23526940d',
      domains: { js: 'https://cdn.equalweb.com/', acc: 'https://access.equalweb.com/' },
      Position: 'left',
      Menulang: 'HE',
      draggable: true,
      btnStyle: {
        vPosition: ['80%', '80%'],
        margin: ['0', '0'],
        scale: ['0.5', '0.5'],
        color: { main: '#1876c9', second: '#ffffff' },
        icon: { outline: false, outlineColor: '#ffffff', type: 4, shape: 'circle' }
      }
    }

    const s = document.createElement('script')
    s.id = 'equalweb-core'
    s.src = 'https://cdn.equalweb.com/core/5.2.0/accessibility.js'
    s.defer = true
    s.integrity = 'sha512-fHF4rKIzByr1XeM6stpnVdiHrJUOZsKN2/Pm0jikdTQ9uZddgq15F92kUptMnyYmjIVNKeMIa67HRFnBNTOXsQ=='
    s.crossOrigin = 'anonymous'
    s.setAttribute('data-cfasync', 'true')
    ;(document.body || document.head).appendChild(s)
  }, [])

  return null
}
