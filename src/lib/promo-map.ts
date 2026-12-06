import type { Promotion, PromoPriceGroup } from './types';

/** Lajur promosi yang dibaca daripada Supabase. */
export const PROMO_COLUMNS =
  'id,title,description,type,poster_url,poster2_url,poster_alt,start_date,end_date,whatsapp_message,active,sort,slug,summary,prices,excludes_consultation,includes,about,emergency,related,keywords,kkliu';

export type DbPromotion = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  poster_url: string | null;
  poster2_url?: string | null;
  poster_alt?: string | null;
  start_date: string | null;
  end_date: string | null;
  whatsapp_message: string | null;
  active: boolean;
  sort?: number | null;
  slug?: string | null;
  summary?: string | null;
  prices?: string | null;
  excludes_consultation?: boolean | null;
  includes?: string | null;
  about?: string[] | null;
  emergency?: boolean | null;
  related?: string[] | null;
  keywords?: string[] | null;
  kkliu?: string | null;
};

const lines = (t?: string | null) => (t || '').split('\n').map((l) => l.trim()).filter(Boolean);
const num = (s?: string) => {
  const n = Number(String(s || '').replace(/rm/i, '').replace(/,/g, '').trim());
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/**
 * Format harga (satu baris setiap item):
 *   # Tajuk kumpulan (pilihan)
 *   Nama item | harga | harga asal (pilihan)
 */
export function parsePrices(text?: string | null): PromoPriceGroup[] {
  const groups: PromoPriceGroup[] = [];
  let cur: PromoPriceGroup | null = null;
  for (const l of lines(text)) {
    if (l.startsWith('#')) {
      cur = { title: l.replace(/^#+/, '').trim() || undefined, items: [] };
      groups.push(cur);
      continue;
    }
    const [label, price, was] = l.split('|').map((x) => x.trim());
    const p = num(price);
    if (!label || p === null) continue;
    if (!cur) {
      cur = { items: [] };
      groups.push(cur);
    }
    const w = num(was);
    cur.items.push({ label, price: p, ...(w !== null && w > p ? { was: w } : {}) });
  }
  return groups.filter((g) => g.items.length);
}

/** Baris harga yang tidak sah (untuk pengesahan borang admin). */
export function invalidPriceLines(text?: string | null) {
  return lines(text).filter((l) => !l.startsWith('#') && !/^[^|]+\|\s*(rm\s*)?[\d,]+(\.\d+)?\s*(\|\s*(rm\s*)?[\d,]+(\.\d+)?\s*)?$/i.test(l));
}

/** Format kumpulan: "# Tajuk" diikuti satu item setiap baris. */
export function parseGroups(text?: string | null) {
  const groups: { title: string; items: string[] }[] = [];
  for (const l of lines(text)) {
    if (l.startsWith('#')) groups.push({ title: l.replace(/^#+/, '').trim(), items: [] });
    else {
      if (!groups.length) groups.push({ title: 'Termasuk', items: [] });
      groups[groups.length - 1].items.push(l.replace(/^[-•*]\s*/, ''));
    }
  }
  return groups.filter((g) => g.items.length);
}

/** "Label | /pautan" → pautan dalaman sahaja (keselamatan). */
export function parseRelated(list?: string[] | null) {
  return (list || [])
    .map((l) => l.split('|').map((x) => x.trim()))
    .filter(([label, href]) => label && href && /^\/[a-z0-9\-/]*$/i.test(href))
    .map(([label, href]) => ({ label, href }));
}

/** Poster di laman sendiri (/promosi/x.webp) mempunyai salinan .jpg untuk media sosial. */
function jpgFor(src: string) {
  return /\/promosi\/[a-z0-9-]+\.webp$/i.test(src) ? src.replace(/\.webp$/i, '.jpg') : src;
}

export function mapDbPromotion(r: DbPromotion): Promotion {
  const alt = r.poster_alt?.trim() || `Poster: ${r.title}`;
  const posters = [r.poster_url, r.poster2_url].filter((x): x is string => !!x).map((src, i) => ({ src, jpg: jpgFor(src), alt: i === 0 ? alt : `${alt} – poster kedua` }));
  const groups = parseGroups(r.includes);
  return {
    id: r.id,
    title: r.title,
    description: r.description || '',
    type: r.type,
    poster_url: r.poster_url,
    start_date: r.start_date,
    end_date: r.end_date,
    whatsapp_message: r.whatsapp_message,
    active: r.active,
    sort: r.sort ?? 0,
    slug: r.slug || undefined,
    summary: r.summary || undefined,
    priceGroups: parsePrices(r.prices),
    excludesConsultation: !!r.excludes_consultation,
    includes: groups.length ? groups : undefined,
    about: r.about?.length ? r.about : undefined,
    emergency: !!r.emergency,
    posters,
    related: parseRelated(r.related),
    keywords: r.keywords || [],
    kkliu: r.kkliu || undefined,
  };
}

/* ---------- Penukaran sebaliknya (untuk menjana data awal / seed) ---------- */
export function pricesToText(groups?: PromoPriceGroup[]) {
  return (groups || [])
    .flatMap((g) => [...(g.title ? [`# ${g.title}`] : []), ...g.items.map((i) => [i.label, i.price, ...(i.was ? [i.was] : [])].join(' | '))])
    .join('\n');
}
export function groupsToText(groups?: { title: string; items: string[] }[]) {
  return (groups || []).flatMap((g) => [`# ${g.title}`, ...g.items]).join('\n');
}
