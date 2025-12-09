// file: src/app/sitemap.ts
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://netivot-israel.org'
  const now = new Date()

  return [
    // --- עמודים עיקריים ---
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/zmanim`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/community`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/directory`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/announcements`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/biz-ads`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/prayers`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/roles`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/uploads`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${base}/dl`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },

    // --- עמודים קבועים ועמודי מידע ---
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/accessibility`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/donate`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/committee`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },

    // --- אזור ניהול (לא אינדקס ע"י גוגל, אך כלול לסדר פנימי) ---
    { url: `${base}/admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/announcements-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/biz-ads-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/community-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/contacts-import`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/prayers-admin-view`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/prayers-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/prayers-editor-modal`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/quicklinks-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/roles-admin`, lastModified: now, changeFrequency: 'never', priority: 0.1 },
    { url: `${base}/admin/directory`, lastModified: now, changeFrequency: 'never', priority: 0.1 },

    // --- קומפוננטות ציבוריות (sections) ---
    { url: `${base}/sections/AnnouncementsSection`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/sections/BusinessShowcase`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/sections/DirectorySection`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/sections/DonationStrip`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/sections/Footer`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/sections/NavTabs`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/sections/PrayerBoard`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${base}/sections/QuickLinksSection`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/sections/TodayTimes`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },

    // --- נגישות ורכיבי עיצוב ---
    { url: `${base}/components/EqualWeb`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/components/ScrollTopLogo`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/components/ScrollLeftCredit`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },

    // --- קבצי מערכת חשובים ---
    { url: `${base}/robots.txt`, lastModified: now, changeFrequency: 'yearly', priority: 0.1 },
    { url: `${base}/sitemap.xml`, lastModified: now, changeFrequency: 'weekly', priority: 0.1 }
  ]
}
