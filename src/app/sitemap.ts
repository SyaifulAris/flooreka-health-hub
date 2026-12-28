import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/clinic';
import { getAllArticles, getPromotions } from '@/lib/server-data';
import { GAMES } from '@/content/games';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const statics: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
    ['', 1, 'daily'], ['/info-kesihatan', 0.9, 'weekly'], ['/hubungi', 0.9, 'monthly'], ['/perkhidmatan', 0.8, 'monthly'],
    ['/permainan', 0.8, 'monthly'], ['/kuiz', 0.7, 'monthly'], ['/kalkulator', 0.7, 'monthly'], ['/formulari', 0.7, 'monthly'], ['/promosi', 0.7, 'weekly'],
    ['/hebahan', 0.7, 'weekly'], ['/tip-harian', 0.6, 'daily'], ['/soalan-lazim', 0.6, 'monthly'], ['/ruang-menunggu', 0.4, 'monthly'],
    ['/pasang-aplikasi', 0.4, 'yearly'], ['/privasi', 0.2, 'yearly'], ['/penafian', 0.2, 'yearly'],
  ];
  const [articles, promos] = await Promise.all([getAllArticles(), getPromotions()]);
  return [
    ...statics.map(([p, priority, changeFrequency]) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency, priority })),
    ...promos.filter((p) => p.slug).map((p) => ({ url: `${SITE_URL}/promosi/${p.slug}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...GAMES.map((g) => ({ url: `${SITE_URL}/permainan/${g.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...articles.map((a) => ({ url: `${SITE_URL}/info-kesihatan/${a.slug}`, lastModified: new Date(a.lastReviewed), changeFrequency: 'monthly' as const, priority: 0.8 })),
  ];
}
