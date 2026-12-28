'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, Phone, MapPin, ChevronDown, Accessibility, Globe, LogIn } from 'lucide-react';
import { CLINIC } from '@/lib/clinic';
import { T, useLang, type DictKey } from '@/lib/i18n';
import { waLink } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { OpenStatusBadge } from './OpenStatus';
import { A11yPanel } from './A11yPanel';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { useClinicSettings } from '@/lib/remote';

const PRIMARY: { href: string; k: DictKey }[] = [
  { href: '/', k: 'nav.home' },
  { href: '/info-kesihatan', k: 'nav.info' },
  { href: '/permainan', k: 'nav.games' },
  { href: '/kuiz', k: 'nav.quiz' },
  { href: '/kalkulator', k: 'nav.tools' },
  { href: '/perkhidmatan', k: 'nav.services' },
  { href: '/hubungi', k: 'nav.contact' },
];
const MORE: { href: string; k: DictKey }[] = [
  { href: '/formulari', k: 'nav.formulary' },
  { href: '/promosi', k: 'nav.promos' },
  { href: '/hebahan', k: 'nav.news' },
  { href: '/tip-harian', k: 'nav.tips' },
  { href: '/soalan-lazim', k: 'nav.faq' },
  { href: '/ruang-menunggu', k: 'nav.waiting' },
  { href: '/pasang-aplikasi', k: 'nav.install' },
];

export function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`inline-flex items-center rounded-full border p-0.5 text-sm font-bold border-line ${className}`} role="group" aria-label="Bahasa / Language">
      <Globe className="mx-1.5 h-4 w-4 opacity-70" aria-hidden />
      {(['ms', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 transition ${lang === l ? 'bg-brand-600 text-white' : 'hover:bg-brand-50 dark:hover:bg-brand-950'}`}
        >
          {l === 'ms' ? 'BM' : 'EN'}
        </button>
      ))}
    </div>
  );
}

/** Pautan log masuk portal kakitangan (pendaftar, admin, doktor). */
function StaffLogin({ className = '', onClick }: { className?: string; onClick?: () => void }) {
  const { lang } = useLang();
  return (
    <Link href="/admin" rel="nofollow" className={className} onClick={onClick}>
      <LogIn className="h-4 w-4" aria-hidden /> {lang === 'en' ? 'Staff login' : 'Log Masuk Pendaftar'}
    </Link>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [a11y, setA11y] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);
  const { data: settings } = useClinicSettings();

  useEffect(() => {
    setOpen(false);
    setMore(false);
  }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMore(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMore(false);
        setOpen(false);
      }
    };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  if (path?.startsWith('/ruang-menunggu/paparan')) return null;

  const isActive = (href: string) => (href === '/' ? path === '/' : path?.startsWith(href));

  return (
    <>
      {settings.emergencyBanner && (
        <div className="bg-rose-600 px-4 py-2 text-center text-sm font-semibold text-white" role="alert">
          {settings.emergencyBanner}
        </div>
      )}
      <aside className="hidden bg-brand-900 text-brand-50 md:block" aria-label="Maklumat ringkas klinik">
        <div className="container-x flex h-10 items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-5">
            <OpenStatusBadge />
            <a href={`tel:${CLINIC.phoneIntl}`} className="inline-flex items-center gap-1.5 hover:underline" onClick={() => track('call_click', 'topbar')}>
              <Phone className="h-4 w-4" aria-hidden /> {CLINIC.phoneDisplay}
            </a>
            <Link href="/hubungi" className="hidden items-center gap-1.5 hover:underline lg:inline-flex">
              <MapPin className="h-4 w-4" aria-hidden /> Taman Jernang Jaya, 43000 Kajang
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <StaffLogin className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 px-3 font-semibold transition hover:bg-white/10" />
            <LangToggle className="border-white/25 [&_button[aria-pressed=false]]:hover:bg-white/10" />
          </div>
        </div>
      </aside>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 border-line ${
          scrolled ? 'bg-[rgb(var(--surface)/0.92)] shadow-soft backdrop-blur-md' : 'bg-[rgb(var(--surface))]'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-3 rounded-2xl" aria-label={`${CLINIC.name} – laman utama`}>
            <span className="flex items-center gap-1.5 rounded-xl bg-white px-1.5 py-1 ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/flooreka-teras-jernang.png" alt={`Logo ${CLINIC.name}`} width={102} height={50} className="h-[46px] w-auto" />
              <span className="h-9 w-px bg-black/10" aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/poliklinik-flooreka-header.webp" alt="Logo Poliklinik Flooreka" width={164} height={150} className="h-[46px] w-auto" />
            </span>
            <span className="hidden flex-col leading-tight 2xl:flex">
              <span className="text-[0.95rem] font-extrabold text-ink-800 dark:text-white">{CLINIC.platform}</span>
              <span className="text-xs font-medium text-muted">{CLINIC.tagline}</span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {PRIMARY.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? 'page' : undefined}
                    className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-[0.95rem] font-semibold transition ${
                      isActive(n.href) ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : 'hover:bg-brand-50/70 dark:hover:bg-brand-950/70'
                    }`}
                  >
                    <T k={n.k} />
                  </Link>
                </li>
              ))}
              <li className="relative" ref={moreRef}>
                <button
                  type="button"
                  onClick={() => setMore((v) => !v)}
                  aria-expanded={more}
                  aria-haspopup="true"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 text-[0.95rem] font-semibold hover:bg-brand-50/70 dark:hover:bg-brand-950/70"
                >
                  <T k="nav.more" /> <ChevronDown className={`h-4 w-4 transition ${more ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {more && (
                  <ul className="card absolute right-0 top-full mt-2 w-64 animate-fadeup p-2">
                    {MORE.map((n) => (
                      <li key={n.href}>
                        <Link href={n.href} className="block rounded-xl px-3 py-2.5 font-medium hover:bg-brand-50 dark:hover:bg-brand-950">
                          <T k={n.k} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setA11y(true)}
              className="grid h-12 w-12 place-items-center rounded-2xl border transition hover:bg-brand-50 dark:hover:bg-brand-950 border-line"
              aria-label="Tetapan paparan dan kebolehcapaian"
              title="Tetapan paparan"
            >
              <Accessibility className="h-5 w-5" aria-hidden />
            </button>
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa hidden sm:inline-flex"
              onClick={() => track('whatsapp_click', 'header')}
            >
              <WhatsAppIcon className="h-5 w-5" /> <span className="hidden md:inline">WhatsApp</span>
            </a>
            <button
              type="button"
              className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white xl:hidden"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="mobile-menu">
          <button className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" aria-label="Tutup menu" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[min(88vw,380px)] animate-fadeup flex-col overflow-y-auto bg-[rgb(var(--surface))] p-5 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-xl bg-white px-1.5 py-1 ring-1 ring-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo/flooreka-teras-jernang.png" alt="" className="h-10 w-auto" />
              </span>
              <button className="grid h-12 w-12 place-items-center rounded-2xl border border-line" onClick={() => setOpen(false)} aria-label="Tutup menu">
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <div className="mb-4 rounded-2xl bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">
              <OpenStatusBadge />
            </div>
            <StaffLogin className="btn-ghost mb-4 min-h-[44px] w-full py-2 text-sm" onClick={() => setOpen(false)} />
            <nav aria-label="Navigasi mudah alih">
              <ul className="space-y-1">
                {[...PRIMARY, ...MORE].map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={isActive(n.href) ? 'page' : undefined}
                      className={`block rounded-2xl px-4 py-3 text-lg font-semibold ${isActive(n.href) ? 'bg-brand-600 text-white' : 'hover:bg-brand-50 dark:hover:bg-brand-950'}`}
                    >
                      <T k={n.k} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-5 space-y-3 border-t pt-5 border-line">
              <LangToggle />
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-wa w-full" onClick={() => track('whatsapp_click', 'mobile-menu')}>
                <WhatsAppIcon className="h-5 w-5" /> <T k="common.whatsapp" />
              </a>
              <a href={`tel:${CLINIC.phoneIntl}`} className="btn-ghost w-full" onClick={() => track('call_click', 'mobile-menu')}>
                <Phone className="h-5 w-5" aria-hidden /> {CLINIC.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      )}
      <A11yPanel open={a11y} onClose={() => setA11y(false)} />
    </>
  );
}
