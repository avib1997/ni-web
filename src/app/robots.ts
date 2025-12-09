import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://netivot-israel.org/sitemap.xml',
    host: 'https://netivot-israel.org'
  }
}
