'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, CalendarOff, CalendarRange, ChevronLeft, ChevronRight, ClipboardCheck, Clock, HeartPulse, Megaphone, ShieldPlus, Syringe, Users, type LucideIcon } from 'lucide-react';
import { usePromotions } from '@/lib/remote';
import { promoMessage, waLink } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { allPrices, fmtRM, PROMO_TYPE_LABEL } from '@/content/promotions';
import type { Promotion } from '@/lib/types';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { fmtDate } from '../ui/format';

const TYPE_ICON: Record<string, LucideIcon> = {
  pakej: ClipboardCheck, ujian: Activity, saringan: ShieldPlus, vaksinasi: Syringe, program: HeartPulse,
  kempen: Megaphone, waktu: Clock, cuti: CalendarOff, komuniti: Users, lain: Megaphone,
};

/** Jubin hiasan untuk promosi/pengumuman tanpa poster. */
export function PromoTile({ p, className = '' }: { p: Promotion; className?: string }) {
  const I = TYPE_ICON[p.type] || Megaphone;
  return (
    <div className={`relative flex flex-col items-center justify-center gap-4 overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-leaf-600 p-6 text-center text-white ${className}`}>
      <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" aria-hidden />
      <span className="pointer-events-none absolute -bottom-12 -left-8 h-44 w-44 rounded-full bg-white/10" aria-hidden />
      <span className="relative grid h-20 w-20 place-items-center rounded-3xl bg-white/15 ring-1 ring-white/30">
        <I className="h-10 w-10" aria-hidden />
      </span>
      <span className="relative text-xl font-extrabold leading-tight">{p.title}</span>
      <span className="relative text-sm text-white/90">{PROMO_TYPE_LABEL[p.type] || ''}</span>
    </div>
  );
}

/** Paparan harga ringkas: satu harga (dengan harga asal) atau "Dari RMx". */
export function PriceTag({ p, size = 'md' }: { p: Promotion; size?: 'md' | 'lg' }) {
  const prices = allPrices(p);
  if (!prices.length) return null;
  const big = size === 'lg' ? 'text-4xl' : 'text-3xl';
  if (prices.length === 1) {
    const x = prices[0];
    return (
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className={`${big} font-extrabold text-sunset-700 dark:text-sunset-300`}>{fmtRM(x.price)}</span>
        {x.was && (
          <span className="text-sm text-muted">
            <span className="sr-only">Harga biasa </span>
            <s>{fmtRM(x.was)}</s>
          </span>
        )}
      </p>
    );
  }
  const min = Math.min(...prices.map((x) => x.price));
  return (
    <p className="flex items-baseline gap-2">
      <span className="text-sm font-semibold text-muted">Dari</span>
      <span className={`${big} font-extrabold text-sunset-700 dark:text-sunset-300`}>{fmtRM(min)}</span>
    </p>
  );
}

export function PromoValidity({ p, className = '' }: { p: Promotion; className?: string }) {
  if (!p.start_date && !p.end_date) return null;
  return (
    <p className={`inline-flex items-center gap-1.5 text-sm text-muted ${className}`}>
      <CalendarRange className="h-4 w-4 shrink-0" aria-hidden />
      {p.start_date ? `${fmtDate(p.start_date)} – ` : 'Sah sehingga '}
      {p.end_date ? fmtDate(p.end_date) : 'dimaklumkan'}
    </p>
  );
}

function PromoCard({ p, carousel }: { p: Promotion; carousel: boolean }) {
  const poster = p.posters?.[0] ?? (p.poster_url ? { src: p.poster_url, alt: `Poster: ${p.title}` } : null);
  const href = p.slug ? `/promosi/${p.slug}` : null;
  const img = poster ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={poster.src} alt={poster.alt} className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-[1.02]" loading="lazy" decoding="async" />
  ) : (
    <PromoTile p={p} className="h-full w-full" />
  );
  return (
    <article className={`card group flex flex-col overflow-hidden ${carousel ? 'w-[85%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]' : ''}`}>
      <div className="relative grid aspect-[4/5] place-items-center bg-gradient-to-br from-sunset-50 via-white to-brand-50 dark:from-ink-900 dark:via-ink-950 dark:to-brand-950">
        {href ? (
          <Link href={href} className="grid h-full w-full place-items-center" tabIndex={-1} aria-hidden>
            {img}
          </Link>
        ) : (
          img
        )}
        {poster && <span className="absolute bottom-2 right-3 rounded bg-white/80 px-1.5 text-[11px] text-ink-700 dark:bg-ink-900/80 dark:text-ink-200">Gambar hiasan</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="chip mb-2 self-start bg-sunset-50 text-sunset-700 dark:bg-sunset-700/20 dark:text-sunset-200">{PROMO_TYPE_LABEL[p.type] || p.type}</span>
        <h3 className="text-lg leading-snug">
          {href ? (
            <Link href={href} className="hover:text-brand-700 hover:underline dark:hover:text-brand-300">
              {p.title}
            </Link>
          ) : (
            p.title
          )}
        </h3>
        <p className="mt-1 flex-1 whitespace-pre-line text-muted">{p.description}</p>
        <div className="mt-3 space-y-1">
          <PriceTag p={p} />
          {p.excludesConsultation && <p className="text-sm text-muted">Harga tidak termasuk konsultasi doktor.</p>}
          <PromoValidity p={p} />
        </div>
        <div className={`mt-4 grid gap-2 ${href ? 'sm:grid-cols-2' : ''}`}>
          {href && (
            <Link href={href} className="btn-ghost" onClick={() => track('promo_click', `${p.id}-detail`)}>
              Butiran <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
          <a
            href={waLink(p.whatsapp_message || promoMessage(p.title))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('promo_click', p.id)}
            className="btn-wa"
            aria-label={`Tanya melalui WhatsApp: ${p.title}`}
          >
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

export function PromoList({ layout = 'carousel', initial = [], exclude }: { layout?: 'carousel' | 'grid'; initial?: Promotion[]; exclude?: string }) {
  const { data: all, loading } = usePromotions(initial);
  const data = exclude ? all.filter((p) => p.id !== exclude) : all;
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: 'smooth' });

  if (!loading && data.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
        <span className="icon-tile h-16 w-16 bg-sunset-50 text-sunset-500 dark:bg-sunset-700/20">
          <Megaphone className="h-8 w-8" aria-hidden />
        </span>
        <div className="flex-1">
          <h3 className="text-xl">Tiada promosi atau pengumuman aktif buat masa ini</h3>
          <p className="mt-1 text-muted">Promosi, program saringan dan hebahan cuti umum akan dipaparkan di sini sebaik sahaja diumumkan oleh pihak klinik.</p>
        </div>
        <a href={waLink(promoMessage('promosi semasa'))} target="_blank" rel="noopener noreferrer" className="btn-wa shrink-0" onClick={() => track('whatsapp_click', 'promo-empty')}>
          <WhatsAppIcon /> Tanya promosi semasa
        </a>
      </div>
    );
  }

  const cards = data.map((p) => <PromoCard key={p.id} p={p} carousel={layout === 'carousel'} />);

  if (layout === 'grid') return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>;
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2" tabIndex={0} aria-label="Senarai promosi" role="region">
        {cards}
      </div>
      {data.length > 1 && (
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost h-12 w-12 !px-0" onClick={() => scroll(-1)} aria-label="Sebelumnya"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
          <button className="btn-ghost h-12 w-12 !px-0" onClick={() => scroll(1)} aria-label="Seterusnya"><ChevronRight className="h-5 w-5" aria-hidden /></button>
        </div>
      )}
    </div>
  );
}
