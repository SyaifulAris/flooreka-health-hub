'use client';
import { type ReactNode } from 'react';
import { Info, Phone, LifeBuoy } from 'lucide-react';

export const num = (v: string) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) ? n : NaN; };

export function Field({ label, unit, value, onChange, min, max, step = 'any', id, hint }: { label: string; unit?: string; value: string; onChange: (v: string) => void; min: number; max: number; step?: string; id: string; hint?: string }) {
  const n = num(value);
  const invalid = value !== '' && (!Number.isFinite(n) || n < min || n > max);
  return (
    <label htmlFor={id} className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input id={id} inputMode="decimal" type="number" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)}
          className={`input pr-16 text-lg ${invalid ? 'border-rose-400 focus:border-rose-500' : ''}`} aria-invalid={invalid} aria-describedby={`${id}-h`} />
        {unit && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">{unit}</span>}
      </div>
      <span id={`${id}-h`} className={`mt-1 block text-xs ${invalid ? 'text-rose-600' : 'text-muted'}`}>{invalid ? `Masukkan nilai antara ${min} dan ${max}.` : hint}</span>
    </label>
  );
}

export function Result({ tone, title, children }: { tone: 'good' | 'warn' | 'bad' | 'info'; title: ReactNode; children?: ReactNode }) {
  const cls = { good: 'bg-emerald-50 text-emerald-950 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-50 dark:ring-emerald-800', warn: 'bg-amber-50 text-amber-950 ring-amber-200 dark:bg-amber-950 dark:text-amber-50 dark:ring-amber-800', bad: 'bg-rose-50 text-rose-950 ring-rose-200 dark:bg-rose-950 dark:text-rose-50 dark:ring-rose-800', info: 'bg-brand-50 text-brand-950 ring-brand-200 dark:bg-brand-950 dark:text-brand-50 dark:ring-brand-800' }[tone];
  return <div className={`mt-5 animate-fadeup rounded-2xl p-5 ring-1 ${cls}`} role="status" aria-live="polite"><div className="text-xl font-extrabold">{title}</div>{children && <div className="mt-2 space-y-1">{children}</div>}</div>;
}

export function Limits({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 rounded-2xl border border-line p-4 text-sm text-muted">
      <p className="mb-1 flex items-center gap-2 font-bold text-[rgb(var(--text))]"><Info className="h-4 w-4" aria-hidden /> Batasan penggunaan</p>
      {children}
    </div>
  );
}


/** Soalan pilihan tunggal (butang radio) – digunakan oleh soal selidik saringan. */
export function Choice<T extends string | number>({ name, legend, hint, options, value, onChange, cols = 2 }: { name: string; legend: ReactNode; hint?: string; options: { value: T; label: string }[]; value: T | null; onChange: (v: T) => void; cols?: 1 | 2 | 3 | 4 | 6 }) {
  const grid = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4', 6: 'sm:grid-cols-3 lg:grid-cols-6' }[cols];
  return (
    <fieldset className="rounded-2xl border border-line p-4">
      <legend className="px-1 font-semibold leading-snug">{legend}</legend>
      {hint && <p className="mb-2 text-sm text-muted">{hint}</p>}
      <div className={`mt-2 grid gap-2 ${grid}`}>
        {options.map((o) => {
          const on = value === o.value;
          return (
            <label key={String(o.value)} className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm ring-1 transition ${on ? 'bg-brand-600 font-semibold text-white ring-brand-600' : 'bg-[rgb(var(--surface))] ring-[rgb(var(--line))] hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
              <input type="radio" name={name} className="sr-only" checked={on} onChange={() => onChange(o.value)} />
              <span aria-hidden className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-white' : 'border-ink-400'}`}>{on && <span className="h-2 w-2 rounded-full bg-white" />}</span>
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export const YES_NO = [
  { value: 1, label: 'Ya' },
  { value: 0, label: 'Tidak' },
];

/** Kotak tanda (checkbox) besar */
export function Check({ checked, onChange, children, id }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; id: string }) {
  return (
    <label htmlFor={id} className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl border p-3 transition ${checked ? 'border-brand-500 bg-brand-50 dark:bg-brand-950' : 'border-line'}`}>
      <input id={id} type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="text-sm leading-snug">{children}</span>
    </label>
  );
}

export function ScoreBar({ value, max, bands }: { value: number; max: number; bands: { upto: number; color: string }[] }) {
  let prev = 0;
  const stops = bands.map((b) => { const a = (prev / max) * 100; const z = (Math.min(b.upto, max) / max) * 100; prev = b.upto; return `${b.color} ${a}% ${z}%`; }).join(',');
  return (
    <div className="relative mt-3 h-3 overflow-hidden rounded-full" style={{ background: `linear-gradient(90deg,${stops})` }} aria-hidden>
      <span className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded bg-ink-900 ring-2 ring-white" style={{ left: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

/** Talian sokongan kesihatan mental & kecemasan (disahkan Disember 2026). */
export function CrisisBox({ strong = false }: { strong?: boolean }) {
  return (
    <div className={`mt-5 rounded-2xl p-5 ring-1 ${strong ? 'bg-rose-50 text-rose-950 ring-rose-300 dark:bg-rose-950 dark:text-rose-50 dark:ring-rose-800' : 'bg-brand-50 text-brand-950 ring-brand-200 dark:bg-brand-950 dark:text-brand-50 dark:ring-brand-800'}`} role={strong ? 'alert' : 'note'}>
      <p className="flex items-center gap-2 text-lg font-extrabold"><LifeBuoy className="h-5 w-5 shrink-0" aria-hidden /> Anda tidak perlu menghadapinya seorang diri</p>
      <p className="mt-1 text-sm">Jika anda terfikir untuk mencederakan diri atau berada dalam bahaya sekarang, hubungi <strong>999</strong> atau pergi ke Jabatan Kecemasan hospital terdekat. Beritahu seseorang yang anda percayai.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        <li><a href="tel:15555" className="flex min-h-[44px] items-center gap-2 rounded-xl bg-white/80 px-3 py-2 font-semibold text-ink-900 ring-1 ring-black/10 hover:bg-white"><Phone className="h-4 w-4 shrink-0" aria-hidden /> Talian HEAL 15555 <span className="font-normal text-ink-600">(KKM, 8 pagi – 12 malam setiap hari)</span></a></li>
        <li><a href="tel:+60376272929" className="flex min-h-[44px] items-center gap-2 rounded-xl bg-white/80 px-3 py-2 font-semibold text-ink-900 ring-1 ring-black/10 hover:bg-white"><Phone className="h-4 w-4 shrink-0" aria-hidden /> Befrienders KL 03-7627 2929 <span className="font-normal text-ink-600">(24 jam)</span></a></li>
      </ul>
    </div>
  );
}
