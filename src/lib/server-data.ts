import 'server-only';
import { getServerSupabase } from './supabase';
import { OPERATING_HOURS, OPERATING_HOURS_NOTE } from '@/config/clinic-settings';
import type { Article, Promotion, WeeklyHours } from './types';
import { ARTICLES } from '@/content/articles';
import { activePromotions, getStaticPromotion, myToday } from '@/content/promotions';
import { PROMO_COLUMNS, mapDbPromotion, type DbPromotion } from './promo-map';

/**
 * Promosi aktif untuk SSR/ISR. Jika Supabase dikonfigurasi, pangkalan data ialah
 * sumber utama (diurus oleh pendaftar/admin di /admin). Fail statik hanya sandaran.
 */
export async function getPromotions(): Promise<Promotion[]> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const d = myToday();
      const { data, error } = await sb
        .from('promotions')
        .select(PROMO_COLUMNS)
        .eq('active', true)
        .or(`start_date.is.null,start_date.lte.${d}`)
        .or(`end_date.is.null,end_date.gte.${d}`)
        .order('sort', { ascending: true })
        .limit(60);
      if (!error && data) return (data as unknown as DbPromotion[]).map(mapDbPromotion);
    } catch {}
  }
  return activePromotions();
}

export async function getPromotionBySlug(slug: string): Promise<Promotion | null> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('promotions').select(PROMO_COLUMNS).eq('slug', slug).maybeSingle();
      if (!error) return data ? mapDbPromotion(data as unknown as DbPromotion) : null;
    } catch {}
  }
  return getStaticPromotion(slug);
}

/** Tetapan klinik untuk SSR/JSON-LD. Sandaran kepada fail konfigurasi. */
export async function getServerClinicSettings(): Promise<{ hours: WeeklyHours | null; note: string | null }> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data } = await sb.from('clinic_settings').select('operating_hours, hours_note').eq('id', 1).maybeSingle();
      if (data) return { hours: (data.operating_hours as WeeklyHours) || null, note: data.hours_note || null };
    } catch {}
  }
  return { hours: OPERATING_HOURS, note: OPERATING_HOURS_NOTE };
}

type DbArticle = {
  slug: string; title: string; title_en: string | null; category: Article['category']; summary: string; keywords: string[] | null;
  what: string; causes: string[] | null; symptoms: string[] | null; prevention: string[] | null; home_care: string[] | null;
  see_doctor: string[] | null; danger: string[] | null; references: Article['references'] | null; last_reviewed: string | null;
  reviewed_by: string | null; published_at: string | null;
};

const mapDb = (a: DbArticle): Article => ({
  slug: a.slug, title: a.title, titleEn: a.title_en || a.title, category: a.category, summary: a.summary,
  keywords: a.keywords || [], what: a.what, causes: a.causes || [], symptoms: a.symptoms || [], prevention: a.prevention || [],
  homeCare: a.home_care || [], seeDoctor: a.see_doctor || [], danger: a.danger || [], references: a.references || [],
  lastReviewed: a.last_reviewed || (a.published_at || '').slice(0, 10), reviewed: true, reviewedBy: a.reviewed_by || undefined,
  publishedAt: (a.published_at || '').slice(0, 10), source: 'db',
});

/** Semua artikel: statik (dalam repositori) + artikel diterbitkan melalui admin (Supabase). */
export async function getAllArticles(): Promise<Article[]> {
  const list: Article[] = ARTICLES.map((a) => ({ ...a, source: 'static' as const }));
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data } = await sb.from('articles').select('*').eq('status', 'published').limit(500);
      for (const row of (data || []) as DbArticle[]) {
        const art = mapDb(row);
        const i = list.findIndex((x) => x.slug === art.slug);
        if (i >= 0) list[i] = art; // versi admin menggantikan versi statik
        else list.push(art);
      }
    } catch {}
  }
  return list;
}

export async function getArticle(slug: string) {
  const all = await getAllArticles();
  return all.find((a) => a.slug === slug) || null;
}
