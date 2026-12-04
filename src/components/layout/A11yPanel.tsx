'use client';
import { useEffect, useRef } from 'react';
import { X, Type, SunMoon, Contrast, Pause, RotateCcw } from 'lucide-react';
import { usePrefs } from './Prefs';
import { T, useLang } from '@/lib/i18n';
import { LangToggle } from './Header';

const SIZES = [1, 1.125, 1.25, 1.375];

export function A11yPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prefs, update, reset } = usePrefs();
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  const Row = ({ icon: Ic, label, children }: { icon: typeof Type; label: string; children: React.ReactNode }) => (
    <div className="space-y-2">
      <p className="flex items-center gap-2 font-semibold">
        <Ic className="h-5 w-5 text-brand-600" aria-hidden /> {label}
      </p>
      {children}
    </div>
  );
  const seg = (active: boolean) =>
    `min-h-[48px] flex-1 rounded-xl px-3 py-2 font-semibold transition ${active ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-900 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-100'}`;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={t('a11y.title')}>
      <button className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" aria-label={t('common.close')} onClick={onClose} />
      <div ref={ref} className="absolute bottom-0 left-0 right-0 mx-auto max-h-[90vh] w-full max-w-md animate-fadeup overflow-y-auto rounded-t-4xl bg-[rgb(var(--surface))] p-6 shadow-lift sm:bottom-auto sm:top-24 sm:rounded-4xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl">
            <T k="a11y.title" />
          </h2>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-xl border border-line" aria-label={t('common.close')}>
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="space-y-5">
          <Row icon={Type} label={t('a11y.font')}>
            <div className="flex gap-2">
              {SIZES.map((s, i) => (
                <button key={s} className={seg(prefs.font === s)} onClick={() => update({ font: s })} aria-pressed={prefs.font === s} aria-label={`Saiz ${i + 1}`}>
                  <span style={{ fontSize: `${0.9 + i * 0.15}rem` }}>A</span>
                </button>
              ))}
            </div>
          </Row>
          <Row icon={SunMoon} label={t('a11y.theme')}>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((th) => (
                <button key={th} className={seg(prefs.theme === th)} onClick={() => update({ theme: th })} aria-pressed={prefs.theme === th}>
                  {t(th === 'light' ? 'a11y.light' : th === 'dark' ? 'a11y.dark' : 'a11y.system')}
                </button>
              ))}
            </div>
          </Row>
          <div className="grid grid-cols-2 gap-2">
            <button className={seg(prefs.contrast)} onClick={() => update({ contrast: !prefs.contrast })} aria-pressed={prefs.contrast}>
              <Contrast className="mr-1 inline h-4 w-4" aria-hidden /> {t('a11y.contrast')}
            </button>
            <button className={seg(prefs.motion)} onClick={() => update({ motion: !prefs.motion })} aria-pressed={prefs.motion}>
              <Pause className="mr-1 inline h-4 w-4" aria-hidden /> {t('a11y.motion')}
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <LangToggle />
            <button className="btn-ghost" onClick={reset}>
              <RotateCcw className="h-4 w-4" aria-hidden /> {t('a11y.reset')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
