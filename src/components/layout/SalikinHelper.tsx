'use client';
/**
 * SALIKIN – pembantu animasi Flooreka.
 * - Muncul di penjuru kiri bawah (butang WhatsApp di kanan), bergerak perlahan (bernafas/melompat kecil),
 *   condong ke arah kursor (desktop) dan "bercakap" semasa teks menaip.
 * - Tip ikut halaman + pautan pantas. Boleh disembunyikan (diingat dalam pelayar ini).
 * - "Dengar suara": rakaman suara lelaki (ElevenLabs "Chris", /audio/salikin/*.mp3) dengan mulut ikut
 *   kuat-perlahan rakaman; ayat tanpa rakaman guna suara peranti. Lihat docs/MAINTENANCE.md.
 * - Menghormati "Kurangkan animasi" (tetapan laman) dan prefers-reduced-motion.
 * - Tiada data dihantar ke pelayan selain kiraan klik navigasi agregat.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Calculator, Download, EyeOff, Gamepad2, MapPin, RefreshCw, Siren, Tag, Volume2, VolumeX, X } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { track } from '@/lib/analytics';
import { segmentsFor, speechText, textKey, tipsFor } from './salikin-tips';
import { SALIKIN_AUDIO } from './salikin-audio';

const LINKS = [
  { href: '/info-kesihatan', ms: 'Info Kesihatan', en: 'Health Info', icon: BookOpen },
  { href: '/promosi', ms: 'Promosi', en: 'Promotions', icon: Tag },
  { href: '/kalkulator', ms: 'Kalkulator', en: 'Calculators', icon: Calculator },
  { href: '/permainan', ms: 'Main & Belajar', en: 'Play & Learn', icon: Gamepad2 },
  { href: '/hubungi', ms: 'Lokasi & Hubungi', en: 'Location & Contact', icon: MapPin },
  { href: '/pasang-aplikasi', ms: 'Pasang Aplikasi', en: 'Install App', icon: Download },
];

const KEY = 'fhh-salikin';
const GREETED = 'fhh-salikin-sapa';
const VOICE = 'fhh-salikin-suara';
const reduceMotion = () =>
  typeof window !== 'undefined' &&
  (document.documentElement.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches);


/* ---------- Mulut bercakap: tampalan kecil di atas lukisan asal (buka → separuh → tutup) ---------- */
type MouthFrame = 'buka' | 'separuh' | 'tutup';
const MOUTH_POS = {
  figura: { left: 46.263, top: 22.778, width: 25.267, height: 6.528, prefix: 'salikin-mulut' },
  kepala: { left: 39.583, top: 67.708, width: 29.688, height: 19.792, prefix: 'salikin-kepala-mulut' },
} as const;
function Mouth({ frame, kind }: { frame: MouthFrame; kind: keyof typeof MOUTH_POS }) {
  const m = MOUTH_POS[kind];
  return (
    <>
      {(['separuh', 'tutup'] as const).map((f) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={f}
          src={`/images/${m.prefix}-${f}.webp`}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute select-none"
          style={{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%`, opacity: frame === f ? 1 : 0 }}
        />
      ))}
    </>
  );
}

/* ---------- Suara (Web Speech API, dalam peranti – tiada data dihantar) ---------- */
const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
/** Nama suara lelaki/perempuan yang diketahui (Edge, Windows, Apple, Google). Suara lelaki diutamakan. */
const MALE = /osman|rizwan|ardi|andika|\bmale\b|lelaki|daniel|george|ryan|guy|david|mark|thomas|arthur|oliver|aaron|fred|alex\b|christopher|eric|roger|brian/i;
const FEMALE = /yasmin|amira|gadis|damayanti|female|perempuan|wanita|samantha|karen|moira|tessa|susan|hazel|zira|aria|jenny|libby|sonia|natasha/i;
function pickVoice(lang: 'ms' | 'en'): SpeechSynthesisVoice | null {
  if (!canSpeak()) return null;
  const vs = window.speechSynthesis.getVoices();
  const of = (p: string) => vs.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(p));
  if (lang === 'en') {
    const c = [...of('en-gb'), ...of('en-us'), ...of('en-')];
    return c.find((v) => MALE.test(v.name)) ?? c.find((v) => !FEMALE.test(v.name)) ?? c[0] ?? null;
  }
  // BM: lelaki Melayu → lelaki Indonesia → Melayu lain → Indonesia lain
  const ms = of('ms'), id = of('id');
  return (
    ms.find((v) => MALE.test(v.name)) ??
    id.find((v) => MALE.test(v.name)) ??
    ms.find((v) => !FEMALE.test(v.name)) ?? ms[0] ??
    id.find((v) => !FEMALE.test(v.name)) ?? id[0] ?? null
  );
}
const HAS_CLIPS = Object.keys(SALIKIN_AUDIO).length > 0;

export function SalikinHelper() {
  const path = usePathname() || '/';
  const { lang } = useLang();
  const [ready, setReady] = useState(false);
  const [min, setMin] = useState(false);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const [mouth, setMouth] = useState<MouthFrame>('buka');
  const [envMode, setEnvMode] = useState(false); // mulut dikawal oleh kuat-perlahan rakaman
  const talking = typing || speaking;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef(0);
  const genRef = useRef(0);
  const [lean, setLean] = useState(0);
  const [hint, setHint] = useState(false);
  const figRef = useRef<HTMLButtonElement>(null);
  const firstPath = useRef(true);
  const hidden = path.startsWith('/admin') || path.startsWith('/ruang-menunggu/paparan');

  const tips = useMemo(() => tipsFor(path, lang), [path, lang]);
  const msgFor = useCallback((i: number) => segmentsFor(path, lang, i).join(' '), [path, lang]);
  const msg = msgFor(tipIdx);
  const links = LINKS.filter((l) => !path.startsWith(l.href)).slice(0, 4);

  // Muncul selepas halaman siap dimuatkan; sapa sekali setiap sesi.
  useEffect(() => {
    let isMin = false;
    try { isMin = localStorage.getItem(KEY) === 'min'; setVoiceOn(localStorage.getItem(VOICE) === '1'); } catch {}
    setMin(isMin);
    const t = setTimeout(() => {
      setReady(true);
      try {
        if (!isMin && !sessionStorage.getItem(GREETED)) {
          sessionStorage.setItem(GREETED, '1');
          setOpen(true);
          setAuto(true);
        }
      } catch {}
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  // Tukar halaman: tip baharu, tunjuk tanda "!" (tidak buka sendiri).
  useEffect(() => {
    setTipIdx(0);
    if (firstPath.current) { firstPath.current = false; return; }
    stopVoice();
    setOpen(false);
    setHint(true);
  }, [path]);

  // Sapaan automatik ditutup sendiri selepas 15 saat jika tidak disentuh.
  useEffect(() => {
    if (!open || !auto) return;
    const t = setTimeout(() => setOpen(false), 15000);
    return () => clearTimeout(t);
  }, [open, auto]);

  // Kesan menaip + "bercakap".
  useEffect(() => {
    if (!open) { setTyped(''); setTyping(false); return; }
    if (reduceMotion()) { setTyped(msg); return; }
    let i = 0;
    setTyped('');
    setTyping(true);
    const id = setInterval(() => {
      i += 2;
      setTyped(msg.slice(0, i));
      if (i >= msg.length) { clearInterval(id); setTyping(false); }
    }, 30);
    return () => { clearInterval(id); setTyping(false); };
  }, [open, msg]);

  // Mulut bergerak semasa bercakap (bingkai rawak supaya nampak semula jadi).
  useEffect(() => {
    if (envMode) return;
    if (!talking || reduceMotion()) { setMouth('buka'); return; }
    let t: ReturnType<typeof setTimeout>;
    let last: MouthFrame = 'buka';
    const step = () => {
      const opts: MouthFrame[] = last === 'tutup' ? ['separuh', 'buka'] : last === 'buka' ? ['separuh', 'tutup'] : ['tutup', 'buka', 'buka'];
      last = opts[Math.floor(Math.random() * opts.length)];
      setMouth(last);
      t = setTimeout(step, 70 + Math.random() * 90);
    };
    step();
    return () => clearTimeout(t);
  }, [talking, envMode]);

  // Hentikan suara bila tutup / komponen dibuang.
  useEffect(() => { if (!open) stopVoice(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopVoice(), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Tunjuk butang suara hanya jika peranti ada suara yang sesuai (BM: Melayu, atau Indonesia sebagai ganti).
  useEffect(() => {
    if (HAS_CLIPS) { setVoiceOk(true); return; }
    if (!canSpeak()) { setVoiceOk(false); return; }
    const ss = window.speechSynthesis;
    const check = () => setVoiceOk(!!pickVoice(lang));
    check();
    ss.addEventListener?.('voiceschanged', check);
    const t = setTimeout(check, 1500);
    return () => { ss.removeEventListener?.('voiceschanged', check); clearTimeout(t); };
  }, [lang]);

  /** Hentikan rakaman / suara peranti. */
  function stopVoice() {
    genRef.current += 1;
    if (canSpeak()) window.speechSynthesis.cancel();
    const a = audioRef.current;
    if (a) { a.onended = null; a.onerror = null; a.pause(); }
    cancelAnimationFrame(rafRef.current);
    setEnvMode(false);
    setSpeaking(false);
  }
  /** Suara peranti (ganti jika tiada rakaman). */
  const speakTTS = useCallback((text: string) => {
    if (!canSpeak()) return;
    const ss = window.speechSynthesis;
    ss.cancel();
    const u = new SpeechSynthesisUtterance(speechText(text, lang));
    const v = pickVoice(lang);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang === 'en' ? 'en-GB' : 'ms-MY';
    u.rate = 1;
    u.pitch = 1;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    ss.speak(u);
  }, [lang]);
  /** Main rakaman satu demi satu; mulut ikut sampul kuat-perlahan (20 bingkai/saat). */
  const playClips = (clips: { key: string; m: string }[], i: number, gen = genRef.current) => {
    if (gen !== genRef.current) return; // sudah dihentikan / diganti
    const a = audioRef.current ?? (audioRef.current = new Audio());
    const done = () => { if (gen !== genRef.current) return; cancelAnimationFrame(rafRef.current); setEnvMode(false); setSpeaking(false); };
    if (i >= clips.length) { done(); return; }
    const env = clips[i].m;
    a.preload = 'auto';
    a.onended = () => playClips(clips, i + 1, gen);
    a.onerror = done;
    a.src = `/audio/salikin/${clips[i].key}.mp3`;
    const tick = () => {
      if (gen !== genRef.current) return;
      const c = env[Math.floor(a.currentTime * 20)] ?? '0';
      setMouth(c === '2' ? 'buka' : c === '1' ? 'separuh' : 'tutup');
      if (!a.paused && !a.ended) rafRef.current = requestAnimationFrame(tick);
    };
    a.onplay = () => {
      if (gen !== genRef.current) return;
      cancelAnimationFrame(rafRef.current);
      if (!reduceMotion()) { setEnvMode(true); rafRef.current = requestAnimationFrame(tick); }
    };
    setSpeaking(true);
    a.play().catch(done);
    // muat awal klip seterusnya supaya tiada jeda panjang antara sapaan dan tip
    const next = clips[i + 1];
    if (next) { const p = new Audio(); p.preload = 'auto'; p.src = `/audio/salikin/${next.key}.mp3`; }
  };
  /** Mesti dipanggil terus daripada klik/ketik (syarat pelayar untuk audio). */
  const speak = (i: number) => {
    stopVoice();
    const segs = segmentsFor(path, lang, i);
    const clips = segs.map((t) => ({ key: textKey(t), m: SALIKIN_AUDIO[textKey(t)]?.m }));
    if (clips.every((c) => c.m)) playClips(clips as { key: string; m: string }[], 0);
    else speakTTS(segs.join(' '));
  };
  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    try { localStorage.setItem(VOICE, next ? '1' : '0'); } catch {}
    setAuto(false);
    if (next) speak(tipIdx);
    else stopVoice();
  };

  // Escape untuk tutup.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); figRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Condong ke arah kursor (tetikus sahaja).
  useEffect(() => {
    if (!ready || min || hidden) return;
    if (!window.matchMedia('(pointer: fine)').matches || reduceMotion()) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = figRef.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        setLean(Math.max(-6, Math.min(6, (dx / (window.innerWidth / 2)) * 6)));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, [ready, min, hidden]);

  const toggle = () => {
    setAuto(false);
    setHint(false);
    if (!open && voiceOn) speak(tipIdx);
    setOpen(!open);
  };
  const nextTip = () => {
    setAuto(false);
    const n = tipIdx + 1;
    setTipIdx(n);
    if (voiceOn) speak(n);
  };
  const hide = () => {
    stopVoice();
    setOpen(false);
    setMin(true);
    try { localStorage.setItem(KEY, 'min'); } catch {}
  };
  const show = () => {
    setMin(false);
    setAuto(false);
    setOpen(true);
    try { localStorage.removeItem(KEY); } catch {}
  };

  if (hidden || !ready) return null;
  const L = (ms: string, en: string) => (lang === 'en' ? en : ms);

  if (min) {
    return (
      <button
        type="button"
        onClick={show}
        className="no-print fixed bottom-24 left-0 z-40 flex items-center gap-1.5 rounded-r-full bg-brand-700 py-1 pl-1 pr-3 text-white shadow-lift transition hover:pl-2"
        aria-label={L('Tunjukkan pembantu Salikin', 'Show Salikin the helper')}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/salikin-kepala.webp" alt="" width={40} height={40} className="h-10 w-10 rounded-full bg-brand-50" />
        <span className="text-xs font-bold">Salikin</span>
      </button>
    );
  }

  return (
    <div className="no-print fixed bottom-2 left-2 z-40 sm:bottom-3 sm:left-5">
      {open && (
        <div
          role="dialog"
          aria-labelledby="salikin-nama"
          className="salikin-pop absolute bottom-[calc(100%+6px)] left-0 w-[min(86vw,340px)]"
          onPointerEnter={() => setAuto(false)}
          onFocusCapture={() => setAuto(false)}
        >
          <div className="relative rounded-3xl border border-line bg-[rgb(var(--surface))] p-4 shadow-lift">
            <div className="flex items-start gap-3">
              <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-amber-100 ring-2 ring-amber-400">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/salikin-kepala.webp" alt="" width={44} height={44} className="h-11 w-11" />
                <Mouth frame={mouth} kind="kepala" />
              </span>
              <div className="flex-1">
                <p id="salikin-nama" className="font-extrabold leading-tight">Salikin</p>
                <p className="flex items-center gap-1 text-xs text-muted">
                  {speaking ? (
                    <><Volume2 className="h-3.5 w-3.5 animate-pulse text-brand-700 dark:text-brand-300" aria-hidden /> {L('Sedang bercakap…', 'Speaking…')}</>
                  ) : L('Pembantu Flooreka', 'Flooreka helper')}
                </p>
              </div>
              <button type="button" onClick={() => { setOpen(false); figRef.current?.focus(); }} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950" aria-label={L('Tutup', 'Close')}>
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <p className="mt-3 min-h-[4.5rem] text-[0.95rem] leading-relaxed">
              <span aria-hidden>{typed}{talking && <span className="salikin-caret">▍</span>}</span>
              <span className="sr-only">{msg}</span>
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {voiceOk && (
                <button type="button" onClick={toggleVoice} aria-pressed={voiceOn} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold ${voiceOn ? 'bg-brand-600 text-white hover:bg-brand-700' : 'text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950'}`}>
                  {voiceOn ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
                  {voiceOn ? L('Senyapkan', 'Mute') : L('Dengar suara', 'Listen')}
                </button>
              )}
              {tips.length > 1 && (
                <button type="button" onClick={nextTip} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950">
                  <RefreshCw className="h-4 w-4" aria-hidden /> {L('Tip lain', 'Another tip')}
                </button>
              )}
            </div>
            <nav aria-label={L('Pautan pantas', 'Quick links')} className="mt-2 grid grid-cols-2 gap-2">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => track('navigation_click', `salikin-${l.href.slice(1)}`)}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-100 dark:hover:bg-brand-900"
                >
                  <l.icon className="h-4 w-4 shrink-0" aria-hidden /> {lang === 'en' ? l.en : l.ms}
                </Link>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2">
              <a href="tel:999" className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <Siren className="h-4 w-4" aria-hidden /> {L('Kecemasan? Hubungi 999', 'Emergency? Call 999')}
              </a>
              <button type="button" onClick={hide} className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-muted hover:underline">
                <EyeOff className="h-3.5 w-3.5" aria-hidden /> {L('Sembunyikan', 'Hide')}
              </button>
            </div>
            <span aria-hidden className="absolute -bottom-2 left-7 h-4 w-4 rotate-45 border-b border-r border-line bg-[rgb(var(--surface))]" />
          </div>
        </div>
      )}

      <div className="salikin-enter relative">
        <div style={{ transform: `rotate(${lean}deg)`, transformOrigin: '50% 100%', transition: 'transform .6s cubic-bezier(.2,.8,.2,1)' }}>
          <div className="salikin-hop">
            <div className="salikin-idle">
              <div className={talking ? 'salikin-talk' : undefined}>
                <button
                  ref={figRef}
                  type="button"
                  onClick={toggle}
                  aria-expanded={open}
                  aria-label={open ? L('Tutup pembantu Salikin', 'Close Salikin the helper') : L('Buka pembantu Salikin – tip dan pautan pantas', 'Open Salikin the helper – tips and quick links')}
                  className="block rounded-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  <span className="relative block drop-shadow-[0_6px_10px_rgba(0,0,0,.18)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/salikin.webp"
                      alt=""
                      width={281}
                      height={720}
                      draggable={false}
                      className="pointer-events-none block h-[112px] w-auto select-none sm:h-[150px] lg:h-[176px]"
                    />
                    <Mouth frame={mouth} kind="figura" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
        {hint && !open && (
          <span aria-hidden className="pointer-events-none absolute -right-2 top-0 grid h-6 w-6 place-items-center rounded-full bg-amber-400 text-sm font-extrabold text-amber-950 shadow-soft">
            <span className="absolute inset-0 animate-ping rounded-full bg-amber-400 opacity-60" />
            <span className="relative">!</span>
          </span>
        )}
      </div>
    </div>
  );
}
