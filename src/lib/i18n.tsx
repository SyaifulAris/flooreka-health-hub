'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'ms' | 'en';

const dict = {
  'nav.home': ['Utama', 'Home'],
  'nav.info': ['Info Kesihatan', 'Health Info'],
  'nav.games': ['Main & Belajar', 'Play & Learn'],
  'nav.quiz': ['Kuiz', 'Quiz'],
  'nav.tools': ['Kalkulator', 'Calculators'],
  'nav.formulary': ['Formulari Ubat', 'Drug Formulary'],
  'nav.services': ['Perkhidmatan', 'Services'],
  'nav.promos': ['Promosi', 'Promotions'],
  'nav.news': ['Hebahan', 'Health Updates'],
  'nav.tips': ['Tip Harian', 'Daily Tips'],
  'nav.faq': ['Soalan Lazim', 'FAQ'],
  'nav.contact': ['Hubungi Kami', 'Contact Us'],
  'nav.waiting': ['Mod Ruang Menunggu', 'Waiting Room Mode'],
  'nav.install': ['Pasang Aplikasi', 'Install App'],
  'nav.more': ['Lagi', 'More'],
  'common.whatsapp': ['WhatsApp Klinik', 'WhatsApp Clinic'],
  'common.call': ['Telefon', 'Call'],
  'common.directions': ['Dapatkan Arah', 'Get Directions'],
  'common.waze': ['Navigasi Waze', 'Navigate with Waze'],
  'common.readMore': ['Baca lanjut', 'Read more'],
  'common.viewAll': ['Lihat semua', 'View all'],
  'common.menu': ['Menu', 'Menu'],
  'common.close': ['Tutup', 'Close'],
  'common.share': ['Kongsi', 'Share'],
  'common.play': ['Main', 'Play'],
  'common.start': ['Mula', 'Start'],
  'common.restart': ['Main semula', 'Restart'],
  'common.search': ['Cari', 'Search'],
  'common.source': ['Sumber', 'Source'],
  'common.published': ['Diterbitkan', 'Published'],
  'common.updated': ['Dikemas kini', 'Updated'],
  'common.settings': ['Tetapan paparan', 'Display settings'],
  'common.skip': ['Langkau ke kandungan utama', 'Skip to main content'],
  'home.welcome': ['Selamat Datang ke', 'Welcome to'],
  'home.heroSub': [
    'Ketahui maklumat kesihatan, terokai perkhidmatan klinik dan pelajari cara menjaga kesihatan anda bersama keluarga.',
    'Discover health information, explore our clinic services and learn how to care for your health together with your family.',
  ],
  'home.btnExplore': ['Terokai Info Kesihatan', 'Explore Health Info'],
  'home.btnPlay': ['Mari Bermain', "Let's Play"],
  'home.quick': ['Akses Pantas', 'Quick Access'],
  'home.quickSub': ['Semua yang anda perlukan, dalam satu sentuhan.', 'Everything you need, one tap away.'],
  'home.news': ['Hebahan & Nasihat Kesihatan', 'Health Updates & Advice'],
  'home.promos': ['Promosi & Pengumuman Klinik', 'Clinic Promotions & Announcements'],
  'home.tip': ['Tip Kesihatan Hari Ini', "Today's Health Tip"],
  'home.play': ['Flooreka Play & Learn', 'Flooreka Play & Learn'],
  'home.playSub': ['Belajar tentang kesihatan sambil bermain — sesuai untuk kanak-kanak dan keluarga semasa menunggu giliran.', 'Learn about health through play — perfect for kids and families while waiting.'],
  'home.topics': ['Topik Kesihatan Pilihan', 'Featured Health Topics'],
  'home.visit': ['Kunjungi Kami', 'Visit Us'],
  'time.malaysia': ['Waktu Malaysia', 'Malaysia Time'],
  'a11y.title': ['Tetapan Paparan & Kebolehcapaian', 'Display & Accessibility'],
  'a11y.font': ['Saiz tulisan', 'Text size'],
  'a11y.theme': ['Tema', 'Theme'],
  'a11y.light': ['Cerah', 'Light'],
  'a11y.dark': ['Gelap', 'Dark'],
  'a11y.system': ['Ikut peranti', 'System'],
  'a11y.contrast': ['Kontras tinggi', 'High contrast'],
  'a11y.motion': ['Kurangkan animasi', 'Reduce motion'],
  'a11y.reset': ['Tetap semula', 'Reset'],
  'emergency.title': ['Kecemasan perubatan?', 'Medical emergency?'],
  'emergency.text': [
    'Hubungi 999 atau terus ke Jabatan Kecemasan hospital terdekat. Jangan tunggu balasan WhatsApp klinik.',
    'Call 999 or go directly to the nearest hospital Emergency Department. Do not wait for a WhatsApp reply.',
  ],
  'disclaimer': [
    'Maklumat yang disediakan adalah untuk tujuan pendidikan kesihatan sahaja dan tidak menggantikan pemeriksaan, diagnosis atau nasihat daripada doktor.',
    'The information provided is for health education purposes only and does not replace examination, diagnosis or advice from a doctor.',
  ],
  'wa.title': ['Hubungi kami melalui WhatsApp', 'Contact us on WhatsApp'],
  'wa.sub': ['Pilih jenis pertanyaan. Mesej akan disediakan secara automatik.', 'Choose a topic. Your message will be prepared automatically.'],
  'wa.privacy': ['Jangan hantar nombor kad pengenalan atau keputusan ujian perubatan melalui WhatsApp.', 'Please do not send IC numbers or medical results via WhatsApp.'],
} as const;

export type DictKey = keyof typeof dict;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey) => string };
const LangContext = createContext<Ctx>({ lang: 'ms', setLang: () => {}, t: (k) => dict[k][0] });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ms');
  useEffect(() => {
    try {
      const saved = localStorage.getItem('fhh-lang');
      if (saved === 'en') setLangState('en');
    } catch {}
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('fhh-lang', l);
    } catch {}
    document.documentElement.lang = l === 'en' ? 'en' : 'ms';
  }, []);
  const t = useCallback((k: DictKey) => dict[k][lang === 'en' ? 1 : 0], [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Teks UI dwibahasa. Dirender dalam BM di pelayan (SEO), bertukar selepas pilihan pengguna. */
export function T({ k }: { k: DictKey }) {
  const { t } = useLang();
  return <>{t(k)}</>;
}

/** Teks dwibahasa sebaris tanpa kamus. */
export function Bi({ ms, en }: { ms: ReactNode; en: ReactNode }) {
  const { lang } = useLang();
  return <>{lang === 'en' ? en : ms}</>;
}
