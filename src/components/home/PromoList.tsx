'use client';
import { useRef } from 'react';
import { CalendarRange, ChevronLeft, ChevronRight, Megaphone, Tag } from 'lucide-react';
import { usePromotions } from '@/lib/remote';
import { promoMessage, waLink } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { fmtDate } from '../ui/format';

const TYPE_LABEL: Record<string, string> = {
  pakej: 'Pakej pemeriksaan', saringan: 'Program saringan', vaksinasi: 'Promosi vaksinasi', kempen: 'Kempen kesihatan',
  waktu: 'Perubahan waktu operasi', cuti: 'Hebahan cuti umum', komuniti: 'Program komuniti', lain: 'Pengumuman',
};

export function PromoList({ layout = 'carousel' }: { layout?: 'carousel' | 'grid' }) {
  const { data, loading } = usePromotions();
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

  const cards = data.map((p) => (
    <article key={p.id} className={`card flex flex-col overflow-hidden ${layout === 'carousel' ? 'w-[85%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]' : ''}`}>
      {p.poster_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.poster_url} alt={`Poster: ${p.title}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
      ) : (
        <div className="grid aspect-[4/3] place-items-center bg-gradient-to-br from-brand-100 to-leaf-100 dark:from-brand-900 dark:to-leaf-900">
          <Tag className="h-14 w-14 text-brand-600 dark:text-brand-300" aria-hidden />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <span className="chip mb-2 self-start bg-sunset-50 text-sunset-700 dark:bg-sunset-700/20 dark:text-sunset-200">{TYPE_LABEL[p.type] || p.type}</span>
        <h3 className="text-lg">{p.title}</h3>
        <p className="mt-1 flex-1 whitespace-pre-line text-muted">{p.description}</p>
        {(p.start_date || p.end_date) && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted">
            <CalendarRange className="h-4 w-4" aria-hidden /> {fmtDate(p.start_date)} – {p.end_date ? fmtDate(p.end_date) : 'sehingga dimaklumkan'}
          </p>
        )}
        <a
          href={waLink(p.whatsapp_message || promoMessage(p.title))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('promo_click', p.id)}
          className="btn-wa mt-4"
        >
          <WhatsAppIcon /> Tanya melalui WhatsApp
        </a>
      </div>
    </article>
  ));

  if (layout === 'grid') return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>;
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2" tabIndex={0} aria-label="Senarai promosi">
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
