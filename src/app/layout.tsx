// src/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { Heebo, Frank_Ruhl_Libre } from 'next/font/google'
import ScrollTopLogo from '@/components/ScrollTopLogo'
import ScrollLeftCredit from '@/components/ScrollLeftCredit'
import EqualWeb from '@/components/EqualWeb'

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '700', '800'],
  display: 'swap'
})

const frank = Frank_Ruhl_Libre({
  subsets: ['hebrew', 'latin'],
  weight: ['500', '700', '800', '900'],
  display: 'swap',
  variable: '--font-frank'
})

export const metadata: Metadata = {
  title: 'נתיבות ישראל',
  description: 'אתר הבית של בית הכנסת נתיבות ישראל רמה ד׳ בית שמש',
  keywords: ['בית כנסת', 'בית שמש', 'נתיבות ישראל', 'רמה ד׳', 'תפילה', 'קהילה', 'יהדות'],
  authors: [{ name: 'Avi Brodetsky', url: 'https://avi.dev' }],
  openGraph: {
    title: 'נתיבות ישראל',
    description: 'אתר הבית של בית הכנסת נתיבות ישראל רמה ד׳ בית שמש',
    url: 'https://netivot-israel.org/',
    siteName: 'נתיבות ישראל',

    locale: 'he_IL',
    type: 'website'
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://netivot-israel.org" />
        <meta name="description" content="בית הכנסת נתיבות ישראל בבית שמש: זמני תפילות, אירועים ותרומות." />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="נתיבות ישראל" />
        <meta property="og:title" content="נתיבות ישראל — בית שמש" />
        <meta property="og:description" content="זמני תפילות, הודעות הקהילה ותרומות." />
        <meta property="og:url" content="https://netivot-israel.org" />
        <meta property="og:image" content="https://netivot-israel.org/og-image.jpg" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="נתיבות ישראל — בית שמש" />
        <meta name="twitter:description" content="זמני תפילות, הודעות הקהילה ותרומות." />
        <meta name="twitter:image" content="https://netivot-israel.org/og-image.jpg" />

        {/* hreflang */}
        <link rel="alternate" hrefLang="he" href="https://netivot-israel.org" />
      </head>
      <body
        className={`${heebo.className} ${frank.variable}`}
        style={
          {
            ['--ni-bg']: '#ffffff',
            ['--ni-bg-soft']: '#faf7f2',
            ['--ni-ink']: '#0b2d52',
            ['--ni-muted']: '#555555',
            ['--ni-border']: '#e4e4e7',
            ['--ni-primary']: '#0b2d52',
            ['--ni-accent']: '#c9a646',
            ['--ni-accent-dark']: '#b48b3c',
            ['--ni-wood']: '#3e2c23'
          } as React.CSSProperties
        }
      >
        <ScrollTopLogo />
        <ScrollLeftCredit />
        <EqualWeb />

        <div className="main-layer">{children}</div>
      </body>
    </html>
  )
}
