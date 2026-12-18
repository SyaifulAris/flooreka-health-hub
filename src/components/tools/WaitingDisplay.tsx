'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Maximize, Minimize, X, Lightbulb, Sparkles, Brain, Megaphone, Siren } from 'lucide-react';
import { TIPS, tipForDay } from '@/content/tips';
import { MYTHS } from '@/content/misc';
import { QUIZ } from '@/content/quiz';
import { HEALTH_FACTS } from '@/content/games';
import { CLINIC } from '@/lib/clinic';
import { waLink } from '@/lib/whatsapp';
import { usePromotions, useWaitingSlides, useExtraTips } from '@/lib/remote';
import { activePromotions } from '@/content/promotions';
import { LiveClock } from '../layout/LiveClock';
import { OpenStatusBadge } from '../layout/OpenStatus';

type Slide =
  | { kind: 'welcome' }
  | { kind: 'tip'; text: string; theme: string; today?: boolean }
  | { kind: 'fact'; text: string }
  | { kind: 'myth'; statement: string; truth: boolean; explain: string }
  | { kind: 'quiz'; q: string; options: string[]; answer: number; explain: string }
  | { kind: 'promo'; title: string; body: string; image?: string | null }
  | { kind: 'custom'; title: string; body: string; image?: string | null; secs?: number | null };

const pick = <T,>(a: T[], n: number) => [...a].sort(() => Math.random() - 0.5).slice(0, n);

function useQR(text: string) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    if (!text) return;
    QRCode.toDataURL(text, { margin: 1, width: 320, color: { dark: '#1d4440', light: '#ffffff' } }).then(setSrc).catch(() => setSrc(''));
  }, [text]);
  return src;
}

export function WaitingDisplay() {
  const staticPromos = useMemo(() => activePromotions(), []);
  const { data: promos } = usePromotions(staticPromos);
  const { data: custom } = useWaitingSlides();
  const { data: extraTips } = useExtraTips();
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [fs, setFs] = useState(false);
  const [origin, setOrigin] = useState('');
  const [seed, setSeed] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setOrigin(window.location.origin); setMounted(true); }, []);
  const siteQR = useQR(origin ? `${origin}/?source=qr-ruang-menunggu` : '');
  const waQR = useQR(waLink());
  const reviewQR = useQR(origin ? `${origin}/ulasan` : '');

  const slides = useMemo<Slide[]>(() => {
    const tips = [...TIPS, ...extraTips];
    const today = tipForDay(tips);
    const base: Slide[] = [
      { kind: 'welcome' },
      { kind: 'tip', text: today.text, theme: today.theme, today: true },
      ...pick(QUIZ.filter((q) => q.level <= 2), 3).map((q) => ({ kind: 'quiz' as const, q: q.q, options: q.options, answer: q.answer, explain: q.explain })),
      ...pick(tips, 4).map((t) => ({ kind: 'tip' as const, text: t.text, theme: t.theme })),
      ...pick(MYTHS, 2).map((m) => ({ kind: 'myth' as const, ...m })),
      ...pick(HEALTH_FACTS, 2).map((f) => ({ kind: 'fact' as const, text: f })),
      ...promos.map((p) => ({ kind: 'promo' as const, title: p.title, body: p.description, image: p.poster_url || p.posters?.[0]?.src })),
      ...custom.map((c) => ({ kind: 'custom' as const, title: c.title, body: c.body, image: c.image_url, secs: c.duration_sec })),
    ];
    // selang-seli: elak kuiz berturut-turut
    const quiz = base.filter((s) => s.kind === 'quiz'), rest = base.filter((s) => s.kind !== 'quiz');
    const out: Slide[] = [];
    rest.forEach((s, k) => { out.push(s); if (k % 3 === 2 && quiz.length) out.push(quiz.shift()!); });
    return [...out, ...quiz];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promos, custom, extraTips, seed]);

  const slide = slides[i % slides.length];
  const duration = slide.kind === 'quiz' || slide.kind === 'myth' ? 22000 : slide.kind === 'custom' && slide.secs ? slide.secs * 1000 : 13000;

  useEffect(() => {
    setReveal(false);
    const r = slide.kind === 'quiz' || slide.kind === 'myth' ? setTimeout(() => setReveal(true), 13000) : undefined;
    const t = setTimeout(() => setI((x) => { const n = x + 1; if (n % slides.length === 0) setSeed((s) => s + 1); return n; }), duration);
    return () => { clearTimeout(t); if (r) clearTimeout(r); };
  }, [i, slide, duration, slides.length]);

  // Kekalkan skrin menyala (jika disokong)
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => undefined);
    return () => { void lock?.release(); };
  }, []);

  const toggleFs = useCallback(async () => {
    try {
      if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); setFs(true); }
      else { await document.exitFullscreen(); setFs(false); }
    } catch {}
  }, []);
  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  if (!mounted) return <div className="fixed inset-0 z-[90] bg-brand-900" aria-busy="true" />;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-ink-950 text-white">
      <div className="dotted-bg pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      {/* Bar atas */}
      <header className="relative flex items-center justify-between gap-6 px-[3vw] py-[2vh]">
        <div className="flex items-center gap-5">
          <span className="rounded-2xl bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/flooreka-teras-jernang.png" alt={CLINIC.name} className="h-[8vh] w-auto" />
          </span>
          <div>
            <p className="text-[2.6vh] font-bold">{CLINIC.platform}</p>
            <p className="text-[2.2vh] text-brand-100">{CLINIC.tagline}</p>
            <div className="mt-1 text-[1.8vh] text-brand-100"><OpenStatusBadge /></div>
          </div>
        </div>
        <LiveClock variant="large" />
      </header>

      {/* Slaid */}
      <main className="relative flex flex-1 items-center px-[4vw]">
        <div key={i} className="w-full animate-fadeup">
          {slide.kind === 'welcome' && (
            <div className="text-center">
              <p className="text-[4vh] font-semibold text-leaf-300">Selamat Datang ke</p>
              <h1 className="mt-2 text-[8vh] font-extrabold leading-tight">{CLINIC.name}</h1>
              <p className="mt-4 text-[4vh] text-brand-100">Sambil menunggu giliran, imbas kod QR untuk bermain, membaca info kesihatan dan menjawab kuiz di telefon anda.</p>
            </div>
          )}
          {slide.kind === 'tip' && (
            <div className="mx-auto max-w-[80vw]">
              <p className="flex items-center gap-3 text-[3.4vh] font-bold uppercase tracking-widest text-amber-300"><Lightbulb className="h-[4vh] w-[4vh]" aria-hidden /> {slide.today ? 'Tip Kesihatan Hari Ini' : `Tip Kesihatan · ${slide.theme}`}</p>
              <p className="mt-4 text-[7vh] font-extrabold leading-tight">“{slide.text}”</p>
            </div>
          )}
          {slide.kind === 'fact' && (
            <div className="mx-auto max-w-[80vw] text-center">
              <p className="flex items-center justify-center gap-3 text-[3.4vh] font-bold uppercase tracking-widest text-fuchsia-300"><Sparkles className="h-[4vh] w-[4vh]" aria-hidden /> Tahukah Anda?</p>
              <p className="mt-4 text-[7vh] font-extrabold leading-tight">{slide.text}</p>
            </div>
          )}
          {slide.kind === 'myth' && (
            <div className="mx-auto max-w-[80vw]">
              <p className="text-[3.4vh] font-bold uppercase tracking-widest text-sky-300">🕵️ Mitos atau Fakta?</p>
              <p className="mt-4 text-[6vh] font-extrabold leading-tight">“{slide.statement}”</p>
              {reveal ? (
                <div className="mt-6 animate-fadeup rounded-3xl bg-white/10 p-[3vh]">
                  <p className={`text-[5vh] font-extrabold ${slide.truth ? 'text-emerald-300' : 'text-rose-300'}`}>{slide.truth ? '✅ FAKTA' : '❌ MITOS'}</p>
                  <p className="mt-2 text-[3.2vh] text-white/90">{slide.explain}</p>
                </div>
              ) : <p className="mt-6 text-[3.2vh] text-white/70">Jawapan akan dipaparkan sebentar lagi…</p>}
            </div>
          )}
          {slide.kind === 'quiz' && (
            <div className="mx-auto max-w-[85vw]">
              <p className="flex items-center gap-3 text-[3.4vh] font-bold uppercase tracking-widest text-leaf-300"><Brain className="h-[4vh] w-[4vh]" aria-hidden /> Kuiz Kesihatan</p>
              <p className="mt-3 text-[5.5vh] font-extrabold leading-tight">{slide.q}</p>
              <ol className="mt-5 grid grid-cols-2 gap-[2vh]">
                {slide.options.map((o, k) => (
                  <li key={o} className={`flex items-center gap-4 rounded-3xl p-[2vh] text-[3.4vh] font-semibold transition ${reveal ? (k === slide.answer ? 'bg-emerald-600' : 'bg-white/5 opacity-50') : 'bg-white/10'}`}>
                    <span className="grid h-[6vh] w-[6vh] shrink-0 place-items-center rounded-full bg-white/20 font-extrabold">{String.fromCharCode(65 + k)}</span>{o}
                  </li>
                ))}
              </ol>
              {reveal && <p className="mt-4 animate-fadeup text-[3vh] text-white/90">💡 {slide.explain}</p>}
            </div>
          )}
          {(slide.kind === 'promo' || slide.kind === 'custom') && (
            <div className="mx-auto flex max-w-[85vw] items-center gap-[4vw]">
              {slide.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={slide.image} alt="" className="max-h-[52vh] max-w-[38vw] rounded-3xl object-contain shadow-2xl" />
              )}
              <div>
                <p className="flex items-center gap-3 text-[3.4vh] font-bold uppercase tracking-widest text-sunset-300"><Megaphone className="h-[4vh] w-[4vh]" aria-hidden /> {slide.kind === 'promo' ? 'Promosi & Pengumuman' : 'Makluman'}</p>
                <p className="mt-3 text-[6vh] font-extrabold leading-tight">{slide.title}</p>
                <p className="mt-3 whitespace-pre-line text-[3.4vh] text-white/90">{slide.body}</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bar bawah */}
      <footer className="relative flex items-end justify-between gap-6 px-[3vw] pb-[2.5vh]">
        <div className="max-w-[48vw] space-y-2">
          <p className="flex items-center gap-3 text-[2.4vh] text-rose-200"><Siren className="h-[3vh] w-[3vh] shrink-0" aria-hidden /> Kecemasan? Maklumkan kepada kakitangan kaunter dengan segera atau hubungi 999.</p>
          <div className="flex gap-1.5" aria-hidden>
            {slides.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i % slides.length ? 'w-8 bg-leaf-300' : 'w-2 bg-white/30'}`} />)}
          </div>
        </div>
        <div className="flex items-end gap-[2vw]">
          {[{ src: siteQR, label: 'Laman web & permainan' }, { src: waQR, label: `WhatsApp ${CLINIC.phoneDisplay}` }, { src: reviewQR, label: 'Ulasan Google' }].map((q) => (
            <figure key={q.label} className="text-center">
              <div className="rounded-2xl bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {q.src ? <img src={q.src} alt={`Kod QR: ${q.label}`} className="h-[17vh] w-[17vh]" /> : <div className="h-[17vh] w-[17vh]" />}
              </div>
              <figcaption className="mt-1 text-[1.9vh] font-semibold">{q.label}</figcaption>
            </figure>
          ))}
        </div>
      </footer>

      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2 opacity-30 transition hover:opacity-100 focus-within:opacity-100">
        <button onClick={toggleFs} className="grid h-12 w-12 place-items-center rounded-xl bg-white/15" aria-label={fs ? 'Keluar skrin penuh' : 'Skrin penuh'}>{fs ? <Minimize className="h-5 w-5" aria-hidden /> : <Maximize className="h-5 w-5" aria-hidden />}</button>
        <Link href="/ruang-menunggu" className="grid h-12 w-12 place-items-center rounded-xl bg-white/15" aria-label="Keluar mod paparan"><X className="h-5 w-5" aria-hidden /></Link>
      </div>
    </div>
  );
}
