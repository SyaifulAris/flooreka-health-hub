'use client';
import { useState } from 'react';
import { CalendarDays, RefreshCcw, ExternalLink, AlertTriangle, ChevronDown } from 'lucide-react';
import { STATIC_NEWS } from '@/content/misc';
import { useNews } from '@/lib/remote';
import { fmtDate } from '../ui/format';

const CAT_COLOR: Record<string, string> = {
  Denggi: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  Influenza: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  HFMD: 'bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200',
  'COVID-19': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200',
  'Cuaca panas': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200',
};

export function NewsList({ limit }: { limit?: number }) {
  const { data } = useNews(STATIC_NEWS);
  const [open, setOpen] = useState<string | null>(null);
  const list = limit ? data.slice(0, limit) : data;
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {list.map((n) => {
        const isOpen = open === n.id || !limit;
        return (
          <article key={n.id} className={`card flex flex-col p-5 ${n.emergency ? 'ring-2 ring-rose-400' : ''}`}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {n.emergency && (
                <span className="chip bg-rose-600 text-white">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Penting
                </span>
              )}
              <span className={`chip ${CAT_COLOR[n.category] || 'bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200'}`}>{n.category}</span>
            </div>
            <h3 className="text-lg">{n.title}</h3>
            <p className={`mt-2 text-muted ${isOpen ? '' : 'line-clamp-3'}`}>{n.body}</p>
            {limit && (
              <button type="button" className="mt-2 inline-flex items-center gap-1 self-start text-sm font-semibold text-brand-700 dark:text-brand-300" onClick={() => setOpen(isOpen ? null : n.id)} aria-expanded={isOpen}>
                {isOpen ? 'Ringkaskan' : 'Baca penuh'} <ChevronDown className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            )}
            <div className="mt-auto space-y-1 border-t pt-3 text-xs text-muted border-line">
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden /> Diterbitkan: {fmtDate(n.publishedAt)}</span>
                <span className="inline-flex items-center gap-1"><RefreshCcw className="h-3.5 w-3.5" aria-hidden /> Dikemas kini: {fmtDate(n.updatedAt)}</span>
              </p>
              <p>
                Sumber:{' '}
                {n.source.url ? (
                  <a className="inline-flex items-center gap-1 hover:underline" href={n.source.url} target="_blank" rel="noopener noreferrer">
                    {n.source.title} <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                ) : (
                  n.source.title
                )}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
