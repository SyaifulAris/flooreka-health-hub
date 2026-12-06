'use client';
import { useEffect, useState } from 'react';
import { computeOpenStatus, summarizeHours } from '@/lib/clinic';
import { useClinicSettings } from '@/lib/remote';
import { useLang } from '@/lib/i18n';

export function OpenStatusBadge({ className = '' }: { className?: string }) {
  const { data } = useClinicSettings();
  const { lang } = useLang();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(i);
  }, []);
  const s = computeOpenStatus(data.hours, now ?? new Date(0));
  const show = now ? s : summarizeHours(data.hours);
  const color =
    show.state === 'open' ? 'bg-emerald-600' : show.state === 'closed' ? 'bg-rose-600' : 'bg-amber-400';
  const label = lang === 'en' ? show.labelEn : show.label;
  const detail = lang === 'en' ? show.detailEn : show.detail;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
      <span className="relative flex h-2.5 w-2.5" aria-hidden>
        {show.state === 'open' && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${color} opacity-60`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color}`} />
      </span>
      <span className="font-semibold">{label}</span>
      {detail && <span className="opacity-80">· {detail}</span>}
    </span>
  );
}
