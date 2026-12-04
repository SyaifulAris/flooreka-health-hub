import Link from 'next/link';
import { Phone, MapPin, Siren, ShieldCheck } from 'lucide-react';
import { CLINIC, FULL_ADDRESS } from '@/lib/clinic';
import { T } from '@/lib/i18n';
import { waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

const cols = [
  {
    title: 'Pendidikan Kesihatan',
    links: [
      ['/info-kesihatan', 'Info Kesihatan'],
      ['/tip-harian', 'Tip Kesihatan Harian'],
      ['/hebahan', 'Hebahan Kesihatan'],
      ['/kalkulator', 'Kalkulator Kesihatan'],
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
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-wa">
            <WhatsAppIcon /> <T k="common.whatsapp" />
          </a>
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
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-300 sm:flex-row">
          <p>© {new Date().getFullYear()} {CLINIC.name}. Hak cipta terpelihara.</p>
          <p>
            {CLINIC.platform} ·{' '}
            <Link href="/admin" className="hover:underline" rel="nofollow">
              Log masuk kakitangan
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
