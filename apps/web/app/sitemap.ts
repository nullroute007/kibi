import type { MetadataRoute } from 'next';
import { ALL_PAGES, SITE_URL } from '../lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    ...ALL_PAGES.map((p) => ({ url: `${SITE_URL}/${p.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...['about', 'faq', 'privacy', 'terms', 'contact'].map((s) => ({ url: `${SITE_URL}/${s}`, lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
