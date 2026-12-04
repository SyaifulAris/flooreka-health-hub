'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X, ChevronRight, ShieldAlert } from 'lucide-react';
import { WA_CATEGORIES, waLink } from '@/lib/whatsapp';
import { useLang, T } from '@/lib/i18n';
import { track } from '@/lib/analytics';
import { Icon } from '../ui/Icon';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const { lang, t } = useLang();
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  if (path?.startsWith('/admin') || path?.startsWith('/ruang-menunggu/paparan')) return null;
  return (
    <div className="no-print fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="card absolute bottom-20 right-0 w-[min(92vw,360px)] animate-fadeup overflow-hidden p-0" role="dialog" aria-label={t('wa.title')}>
          <div className="bg-[#15803d] p-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-bold">{t('wa.title')}</p>
                <p className="text-sm opacity-90">{t('wa.sub')}</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15" aria-label={t('common.close')}>
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </div>
          <ul className="max-h-[50vh] divide-y overflow-y-auto divide-[rgb(var(--line))]">
            {WA_CATEGORIES.map((c) => (
              <li key={c.id}>
                <a
                  href={waLink(c.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('whatsapp_click', `float-${c.id}`)}
                  className="flex min-h-[56px] items-center gap-3 px-4 py-3 font-semibold transition hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                >
                  <span className="icon-tile h-10 w-10 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <Icon name={c.icon} className="h-5 w-5" />
                  </span>
                  <span className="flex-1">{lang === 'en' ? c.labelEn : c.label}</span>
                  <ChevronRight className="h-5 w-5 opacity-50" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t p-4 text-xs text-muted border-line">
            <p>{t('wa.privacy')}</p>
            <p className="flex gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden /> <T k="emergency.text" />
            </p>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('wa.title')}
        className="group relative grid h-16 w-16 place-items-center rounded-full bg-[#15803d] text-white shadow-lift transition hover:scale-105 hover:bg-[#166534]"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#15803d] opacity-25" aria-hidden />}
        {open ? <X className="relative h-7 w-7" aria-hidden /> : <WhatsAppIcon className="relative h-8 w-8" />}
      </button>
    </div>
  );
}
