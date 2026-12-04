'use client';
import { useEffect, useState } from 'react';
import { DAY_NAMES_EN, DAY_NAMES_MS, greeting, malaysiaNow } from '@/lib/clinic';
import { useLang } from '@/lib/i18n';
import { Sun, Moon, Sunrise, Sunset } from 'lucide-react';

const MONTHS_MS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function useMalaysiaClock() {
  const [now, setNow] = useState<ReturnType<typeof malaysiaNow> | null>(null);
  useEffect(() => {
    const tick = () => setNow(malaysiaNow());
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, []);
  return now;
}

export function GreetingText() {
  const now = useMalaysiaClock();
  const { lang } = useLang();
  if (!now) return <>Selamat datang</>;
  const g = greeting(now.hour);
  return <>{lang === 'en' ? g.en : g.ms}</>;
}

export function LiveClock({ variant = 'card' }: { variant?: 'card' | 'large' }) {
  const now = useMalaysiaClock();
  const { lang, t } = useLang();
  const pad = (n: number) => String(n).padStart(2, '0');
  const g = now ? greeting(now.hour) : null;
  const Ic = !now ? Sun : now.hour < 7 ? Sunrise : now.hour < 18 ? Sun : now.hour < 20 ? Sunset : Moon;
  const dayName = now ? (lang === 'en' ? DAY_NAMES_EN : DAY_NAMES_MS)[now.day] : '—';
  const dateStr = now ? `${now.date} ${(lang === 'en' ? MONTHS_EN : MONTHS_MS)[now.month - 1]} ${now.year}` : '—';
  const time = now ? `${pad(now.hour)}:${pad(now.minute)}` : '--:--';
  const sec = now ? pad(now.second) : '--';

  if (variant === 'large') {
    return (
      <div className="text-right" aria-live="off">
        <div className="text-6xl font-extrabold tabular-nums tracking-tight xl:text-7xl">
          {time}
          <span className="text-3xl opacity-60">:{sec}</span>
        </div>
        <div className="text-2xl font-semibold opacity-90">
          {dayName}, {dateStr}
        </div>
      </div>
    );
  }
  return (
    <div className="card flex items-center gap-4 p-4 sm:p-5" aria-label={t('time.malaysia')}>
      <div className="icon-tile h-14 w-14 bg-gradient-to-br from-amber-100 to-orange-100 text-sunset-500 dark:from-amber-900/40 dark:to-orange-900/40">
        <Ic className="h-7 w-7" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{g ? (lang === 'en' ? g.en : g.ms) : '…'} 👋</p>
        <p className="text-3xl font-extrabold tabular-nums leading-tight" suppressHydrationWarning>
          {time}
          <span className="text-lg text-muted">:{sec}</span>
        </p>
        <p className="text-sm text-muted">
          {dayName}, {dateStr} · {t('time.malaysia')} (GMT+8)
        </p>
      </div>
    </div>
  );
}
