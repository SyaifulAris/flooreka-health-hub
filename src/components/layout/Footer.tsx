import Link from 'next/link';
import { Phone, MapPin, Siren, ShieldCheck, LogIn, Star, Facebook, Youtube, Instagram, Link2 } from 'lucide-react';
import { CLINIC, FULL_ADDRESS, GOOGLE_LINKS, SOCIAL_LINKS, socialLabel } from '@/lib/clinic';
import { T } from '@/lib/i18n';
import { waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { TrackedLink } from '../ui/TrackedLink';

const cols = [
  {
    title: 'Pendidikan Kesihatan',
    links: [
      ['/info-kesihatan', 'Info Kesihatan'],
      ['/tip-harian', 'Tip Kesihatan Harian'],
      ['/hebahan', 'Hebahan Kesihatan'],
      ['/kalkulator', 'Kalkulator Kesihatan'],
      ['/formulari', 'Formulari Ubat'],
      ['/soalan-lazim', 'Soalan Lazim'],
    ],
  },
  {
    title: 'Main & Belajar',
    links: [
      ['/permainan', 'Flooreka Play & Learn'],
      ['/permainan/dam-ular', 'Dam Ular Kesihatan'],
      ['/kuiz', 'Kuiz Kesihatan'],
      ['/ruang-menunggu', 'Mod Ruang Menunggu'],
      ['/pasang-aplikasi', 'Pasang Aplikasi'],
    ],
  },
  {
    title: 'Klinik',
    links: [
      ['/perkhidmatan', 'Perkhidmatan Klinik'],
      ['/promosi', 'Promosi & Pengumuman'],
      ['/hubungi', 'Lokasi & Hubungi Kami'],
      ['/privasi', 'Dasar Privasi'],
      ['/penafian', 'Penafian Perubatan'],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-10 border-t bg-ink-900 text-ink-100 border-line">
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div className="space-y-5">
          <span className="inline-block rounded-2xl bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/flooreka-teras-jernang.png" alt={`Logo ${CLINIC.name}`} width={156} height={77} className="h-16 w-auto" loading="lazy" />
          </span>
          <div>
            <p className="text-lg font-bold text-white">{CLINIC.name}</p>
            <p className="text-brand-200">{CLINIC.tagline}</p>
            <p className="mt-3 flex gap-2 text-sm text-ink-200">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {FULL_ADDRESS}
            </p>
            <p className="mt-2 flex gap-2 text-sm">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <a href={`tel:${CLINIC.phoneIntl}`} className="hover:underline">
                {CLINIC.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-wa">
              <WhatsAppIcon /> <T k="common.whatsapp" />
            </a>
            <TrackedLink
              href={GOOGLE_LINKS.writeReview}
              external
              event="review_click"
              target="tulis-footer"
              className="btn border border-white/30 text-white hover:bg-white/10"
            >
              <Star className="h-5 w-5" aria-hidden /> Tulis Ulasan Google<span className="sr-only"> (dibuka dalam tab baharu)</span>
            </TrackedLink>
          </div>
          {SOCIAL_LINKS.length > 0 && (
            <ul className="mt-5 flex flex-wrap items-center gap-2" aria-label="Media sosial klinik">
              <li className="mr-1 text-sm font-semibold text-white/80">Ikuti kami:</li>
              {SOCIAL_LINKS.map((url) => {
                const { name, label } = socialLabel(url);
                const Icon = name === 'Facebook' ? Facebook : name === 'YouTube' ? Youtube : name === 'Instagram' ? Instagram : Link2;
                return (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer me" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold text-white hover:bg-white/10">
                      <Icon className="h-4 w-4" aria-hidden /> {name}
                      <span className="sr-only">: {label} (dibuka dalam tab baharu)</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="mb-3 font-bold text-white">{c.title}</p>
              <ul className="space-y-2 text-sm">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-ink-200 hover:text-white hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-4 pb-8 md:grid-cols-2">
        <div className="flex gap-3 rounded-2xl bg-rose-600/15 p-4 text-sm text-rose-100 ring-1 ring-rose-400/30">
          <Siren className="h-6 w-6 shrink-0 text-rose-300" aria-hidden />
          <p>
            <strong className="text-white">
              <T k="emergency.title" />
            </strong>{' '}
            <T k="emergency.text" />
          </p>
        </div>
        <div className="flex gap-3 rounded-2xl bg-white/5 p-4 text-sm text-ink-200 ring-1 ring-white/10">
          <ShieldCheck className="h-6 w-6 shrink-0 text-brand-300" aria-hidden />
          <p>
            <T k="disclaimer" />
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 pb-24 pt-5 text-xs text-ink-300 sm:flex-row sm:pb-5 sm:pr-24">
          <p>© {new Date().getFullYear()} {CLINIC.name}. Hak cipta terpelihara.</p>
          <p className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
            <span>{CLINIC.platform}</span>
            <Link
              href="/admin"
              rel="nofollow"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/30 px-4 py-1.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <LogIn className="h-4 w-4" aria-hidden /> Log Masuk Pendaftar
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
