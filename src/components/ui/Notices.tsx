import { ShieldCheck, Siren, Phone } from 'lucide-react';
import { T } from '@/lib/i18n';

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <aside className={`flex gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-100 ${className}`} aria-label="Penafian perubatan">
      <ShieldCheck className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden />
      <p>
        <T k="disclaimer" />
      </p>
    </aside>
  );
}

export function EmergencyBox({ className = '' }: { className?: string }) {
  return (
    <aside className={`flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-100 sm:flex-row sm:items-center ${className}`} role="note" aria-label="Kecemasan">
      <div className="flex flex-1 gap-3">
        <Siren className="h-6 w-6 shrink-0 text-rose-600" aria-hidden />
        <p className="text-sm">
          <strong>
            <T k="emergency.title" />
          </strong>{' '}
          <T k="emergency.text" />
        </p>
      </div>
      <a href="tel:999" className="btn shrink-0 bg-rose-600 text-white hover:bg-rose-700">
        <Phone className="h-5 w-5" aria-hidden /> 999
      </a>
    </aside>
  );
}
