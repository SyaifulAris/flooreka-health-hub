'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Lightbulb, ExternalLink, ChevronRight } from 'lucide-react';
import { TIPS, tipForDay } from '@/content/tips';
import { useExtraTips } from '@/lib/remote';
import { ShareButtons } from '../ui/ShareButtons';
import { T } from '@/lib/i18n';
import type { Tip } from '@/lib/types';

export function useTodayTip() {
  const { data: extra } = useExtraTips();
  const all = useMemo(() => [...TIPS, ...extra], [extra]);
  const [tip, setTip] = useState<Tip>(TIPS[0]);
  useEffect(() => setTip(tipForDay(all)), [all]);
  return tip;
}

export function TipOfDay({ showLink = true }: { showLink?: boolean }) {
  const tip = useTodayTip();
  return (
    <article className="card relative h-full overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-100 dark:bg-amber-900/30" aria-hidden />
      <div className="relative">
        <div className="mb-4 flex items-center gap-3">
          <span className="icon-tile bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
            <Lightbulb className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h2 className="text-xl">
              <T k="home.tip" />
            </h2>
            <p className="text-sm text-muted">Tema: {tip.theme} · Tip #{tip.id}</p>
          </div>
        </div>
        <p className="text-2xl font-semibold leading-snug" suppressHydrationWarning>“{tip.text}”</p>
        <p className="mt-3 text-sm text-muted">
          Sumber:{' '}
          {tip.source.url ? (
            <a href={tip.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
              {tip.source.title} <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          ) : (
            tip.source.title
          )}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <ShareButtons text={`💡 Tip Kesihatan Hari Ini – Poliklinik Flooreka Teras Jernang:\n${tip.text}`} compact />
          {showLink && (
            <Link href="/tip-harian" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-brand-300">
              Semua tip <ChevronRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
