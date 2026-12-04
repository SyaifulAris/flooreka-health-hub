import type { Article, ArticleCategory } from '@/lib/types';
import { COMMON } from './articles-1';
import { NCD, INFECTIOUS } from './articles-2';
import { FAMILY } from './articles-3';

export const ARTICLES: Article[] = [...COMMON, ...NCD, ...INFECTIOUS, ...FAMILY];

export const CATEGORIES: { id: ArticleCategory; name: string; nameEn: string; icon: string; color: string }[] = [
  { id: 'penyakit-lazim', name: 'Penyakit Lazim', nameEn: 'Common Illnesses', icon: 'Thermometer', color: 'from-sky-100 to-cyan-100 text-sky-700 dark:from-sky-950 dark:to-cyan-950 dark:text-sky-300' },
  { id: 'penyakit-tidak-berjangkit', name: 'Penyakit Tidak Berjangkit', nameEn: 'Non-communicable Diseases', icon: 'HeartPulse', color: 'from-rose-100 to-orange-100 text-rose-700 dark:from-rose-950 dark:to-orange-950 dark:text-rose-300' },
  { id: 'penyakit-berjangkit', name: 'Penyakit Berjangkit', nameEn: 'Infectious Diseases', icon: 'Bug', color: 'from-amber-100 to-yellow-100 text-amber-700 dark:from-amber-950 dark:to-yellow-950 dark:text-amber-300' },
  { id: 'kesihatan-keluarga', name: 'Kesihatan Keluarga', nameEn: 'Family Health', icon: 'HandHeart', color: 'from-emerald-100 to-lime-100 text-emerald-700 dark:from-emerald-950 dark:to-lime-950 dark:text-emerald-300' },
];

/** Label bahagian artikel. Topik kesihatan keluarga menggunakan label yang disesuaikan. */
export function sectionLabels(cat: ArticleCategory) {
  if (cat === 'kesihatan-keluarga') {
    return {
      what: 'Apakah ini?', causes: 'Mengapa ia penting?', symptoms: 'Perkara yang perlu diperhatikan',
      prevention: 'Amalan yang disyorkan', homeCare: 'Panduan di rumah', seeDoctor: 'Bilakah anda perlu berjumpa doktor?',
      danger: 'Tanda bahaya yang memerlukan rawatan segera',
    };
  }
  return {
    what: 'Apakah penyakit ini?', causes: 'Apakah puncanya?', symptoms: 'Apakah simptom lazim?',
    prevention: 'Bagaimana ia boleh dicegah?', homeCare: 'Penjagaan asas di rumah', seeDoctor: 'Bilakah anda perlu berjumpa doktor?',
    danger: 'Tanda bahaya yang memerlukan rawatan segera',
  };
}

/** Normalisasi teks untuk carian pintar (huruf kecil, buang tanda baca). */
export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Kamus bahasa harian → istilah perubatan (tambahan kepada kata kunci artikel). */
export const SYNONYMS: Record<string, string[]> = {
  'kencing manis': ['diabetes-mellitus'],
  'darah tinggi': ['hipertensi'],
  'sakit tekak': ['sakit-tekak'],
  semput: ['asma', 'batuk-dan-selesema'],
  lelah: ['asma'],
  'sesak nafas': ['asma', 'penyakit-jantung', 'covid-19'],
  'cirit birit': ['cirit-birit', 'keracunan-makanan'],
  'demam panas': ['demam', 'denggi'],
  'angin ahmar': ['strok'],
  'batuk kering': ['tuberkulosis'],
  'kencing tikus': ['leptospirosis'],
  'kudis buta': ['skabies'],
  gastrik: ['gastritis', 'gerd'],
  gemuk: ['obesiti'],
  'lemak darah': ['kolesterol-tinggi'],
  nyamuk: ['denggi'],
  hamil: ['kesihatan-ibu-mengandung'],
  vaksin: ['imunisasi-kanak-kanak', 'influenza'],
  rokok: ['berhenti-merokok'],
  stres: ['kesihatan-mental'],
  murung: ['kesihatan-mental'],
  'sakit kepala': ['migrain'],
  gatal: ['ekzema', 'alahan', 'skabies', 'cacar-air'],
  ruam: ['ekzema', 'alahan', 'hfmd', 'cacar-air'],
  'sakit perut': ['gastritis', 'cirit-birit', 'keracunan-makanan'],
};

export function searchArticles(list: Article[], q: string): Article[] {
  const nq = norm(q);
  if (!nq) return list;
  const words = nq.split(' ');
  const synSlugs = new Set<string>();
  for (const [term, slugs] of Object.entries(SYNONYMS)) if (nq.includes(norm(term)) || norm(term).includes(nq)) slugs.forEach((s) => synSlugs.add(s));
  const scored = list.map((a) => {
    const title = norm(`${a.title} ${a.titleEn}`);
    const kw = norm(a.keywords.join(' '));
    const body = norm(`${a.summary} ${a.what} ${a.symptoms.join(' ')}`);
    let s = 0;
    if (synSlugs.has(a.slug)) s += 8;
    if (title.includes(nq)) s += 10;
    if (kw.includes(nq)) s += 7;
    for (const w of words) {
      if (w.length < 3) continue;
      if (title.includes(w)) s += 3;
      if (kw.includes(w)) s += 2;
      if (body.includes(w)) s += 1;
    }
    return { a, s };
  });
  return scored.filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.a);
}
