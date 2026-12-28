'use client';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  Search, X, ArrowLeft, Copy, Share2, ExternalLink, TriangleAlert, Info, Loader2, RefreshCw,
  Tablets, Pill, Syringe, Droplets, FlaskConical, Eye, Ear, Wind, Bandage, Package, Candy, SprayCan, Hand, PillBottle,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { FORMULARI_DATA } from '@/lib/formulari-data';
import {
  BENDERA, BTK, HOSP, KAT, SIS, brandHit, buildIndex, copyText, flagsOf, katOf, search, splitText, suggest,
  type Drug, type Entry, type Filters, type FormulariFile, type Hosp, type Lang,
} from '@/lib/formulari';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

type IconT = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
const FORM_ICON: Record<string, IconT> = {
  tablet: Tablets, kapsul: Pill, suntikan: Syringe, cecair: Droplets, larutan: FlaskConical, luaran: Hand, mata: Eye, telinga: Ear,
  hidung: SprayCan, inhaler: Wind, supositori: PillBottle, tampalan: Bandage, serbuk: Package, 'gula-gula': Candy, lain: Pill,
};
const KAT_TONE: Record<string, string> = {
  A1: 'bg-rose-100 text-rose-800 ring-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:ring-rose-800',
  A: 'bg-orange-100 text-orange-800 ring-orange-200 dark:bg-orange-950 dark:text-orange-200 dark:ring-orange-800',
  AKK: 'bg-amber-100 text-amber-900 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-800',
  B: 'bg-sky-100 text-sky-800 ring-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-800',
  C: 'bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-800',
  CP: 'bg-teal-100 text-teal-800 ring-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:ring-teal-800',
};
const EXAMPLES = ['pcm', 'amoxicillin', 'norvasc', 'darah tinggi', 'kencing manis', 'salbutamol'];
const PAGE = 40;
const FKEYS = ['h', 'k', 'a', 'b'] as const;

const fmt = (n: number) => n.toLocaleString('en-MY');

function useL() {
  const { lang } = useLang();
  return { lang: lang as Lang, L: (ms: string, en: string) => (lang === 'en' ? en : ms) };
}

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const f: Filters = {};
  for (const k of FKEYS) f[k] = p.get(k) || '';
  return { q: p.get('q') || '', f, u: p.get('ubat') };
}
function urlOf(q: string, f: Filters, u: string | null) {
  const p = new URLSearchParams();
  if (q.trim()) p.set('q', q.trim());
  for (const k of FKEYS) if (f[k]) p.set(k, f[k]!);
  if (u) p.set('ubat', u);
  const s = p.toString();
  return window.location.pathname + (s ? `?${s}` : '');
}

function KatBadge({ k, withText = false }: { k: string; withText?: boolean }) {
  const { L } = useL();
  const x = KAT.find((y) => y[0] === k);
  if (!x) return null;
  const label = L(x[2], x[3]);
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`inline-grid min-w-[2.25rem] place-items-center rounded-lg px-1.5 py-0.5 text-xs font-extrabold ring-1 ${KAT_TONE[x[1]]}`} title={label}>
        {k}
        {!withText && <span className="sr-only">: {label}</span>}
      </span>
      {withText && <span className="text-sm">{label}</span>}
    </span>
  );
}

function FormIcon({ b, className = 'h-6 w-6' }: { b: string; className?: string }) {
  const I = FORM_ICON[b] || Pill;
  return <I className={className} aria-hidden />;
}

/** Teks formulari dipecah kepada perenggan; perkataan asal dikekalkan. */
function Paras({ t }: { t: string }) {
  return (
    <>
      {splitText(t).map((p, i) => (
        <p key={i} className={p.item ? 'pl-4 -indent-4' : ''}>{p.text}</p>
      ))}
    </>
  );
}

function Mark({ text, q }: { text: string; q: string }) {
  const w = q.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 1);
  if (!w.length) return <>{text}</>;
  const rx = new RegExp(`(${w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return (
    <>
      {text.split(rx).map((s, i) => (i % 2 ? <mark key={i} className="rounded bg-amber-200/80 px-0.5 text-inherit dark:bg-amber-500/40">{s}</mark> : s))}
    </>
  );
}

/* ================================================================== */

export function FormulariApp() {
  const { L, lang } = useL();
  const [data, setData] = useState<FormulariFile | null>(null);
  const [err, setErr] = useState(false);
  const [tries, setTries] = useState(0);
  const [q, setQ] = useState('');
  const [f, setF] = useState<Filters>({});
  const [u, setU] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [ready, setReady] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Keadaan awal daripada URL, dan butang Kembali pelayar
  useEffect(() => {
    const sync = () => {
      const s = readUrl();
      setQ(s.q);
      setF(s.f);
      setU(s.u);
      setLimit(PAGE);
    };
    sync();
    setReady(true);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    let off = false;
    setErr(false);
    fetch(FORMULARI_DATA.file)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<FormulariFile>;
      })
      .then((d) => !off && setData(d))
      .catch(() => !off && setErr(true));
    return () => {
      off = true;
    };
  }, [tries]);

  const ix = useMemo(() => (data ? buildIndex(data.ubat) : null), [data]);
  const dq = useDeferredValue(q);
  const results = useMemo(() => (ix ? search(ix, dq, f) : []), [ix, dq, f]);
  const tips = useMemo(() => (ix && !results.length && dq.trim() ? suggest(ix, dq) : []), [ix, results.length, dq]);
  const anyFilter = FKEYS.some((k) => f[k]);

  // Kemas kini URL carian (tanpa tambah sejarah)
  useEffect(() => {
    if (!ready || u) return;
    const t = setTimeout(() => window.history.replaceState(window.history.state, '', urlOf(q, f, null)), 250);
    return () => clearTimeout(t);
  }, [q, f, u, ready]);

  const pushed = useRef(0);
  const open = useCallback((id: string) => {
    window.history.pushState(window.history.state, '', urlOf(q, f, id));
    pushed.current += 1;
    setU(id);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [q, f]);
  const back = useCallback(() => {
    if (pushed.current > 0) {
      pushed.current -= 1;
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, '', urlOf(q, f, null));
      setU(null);
    }
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  }, [q, f]);
  const setFilter = (k: keyof Filters, v: string) => {
    setF((o) => ({ ...o, [k]: v }));
    setLimit(PAGE);
  };
  const runQuery = (v: string) => {
    setQ(v);
    setLimit(PAGE);
    if (u) {
      setU(null);
      window.history.pushState(window.history.state, '', urlOf(v, f, null));
    }
  };

  const drug = u && ix ? ix.byId.get(u) : undefined;

  return (
    <div ref={top} className="scroll-mt-28">
      {err ? (
        <div className="card flex flex-col items-start gap-3 p-6" role="alert">
          <p className="font-semibold">{L('Data formulari gagal dimuat. Semak sambungan internet anda.', 'The formulary data could not be loaded. Check your internet connection.')}</p>
          <button type="button" className="btn-soft" onClick={() => setTries((n) => n + 1)}>
            <RefreshCw className="h-4 w-4" aria-hidden /> {L('Cuba lagi', 'Try again')}
          </button>
        </div>
      ) : !ix ? (
        <div className="card flex items-center gap-3 p-6" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden />
          {L(`Memuatkan ${fmt(FORMULARI_DATA.count)} ubat…`, `Loading ${fmt(FORMULARI_DATA.count)} drugs…`)}
        </div>
      ) : u && drug ? (
        <DrugDetail drug={drug} all={data!.ubat} years={data!.tahun} onBack={back} onOpen={open} />
      ) : u && !drug ? (
        <div className="card space-y-3 p-6">
          <h2 className="text-xl font-bold">{L('Ubat tidak ditemui', 'Drug not found')}</h2>
          <p className="text-muted">{L('Pautan ini mungkin lama kerana data formulari telah dikemas kini.', 'This link may be old because the formulary data has been updated.')}</p>
          <button type="button" className="btn-soft" onClick={back}><ArrowLeft className="h-4 w-4" aria-hidden /> {L('Cari ubat', 'Search drugs')}</button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section aria-labelledby="fm-cari">
            <h2 id="fm-cari" className="sr-only">{L('Cari ubat', 'Search drugs')}</h2>
            <form role="search" className="card space-y-3 p-4 sm:p-5" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
              <label htmlFor="fm-q" className="label">{L('Cari nama generik, jenama, singkatan atau penyakit', 'Search generic name, brand, abbreviation or condition')}</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  ref={input}
                  id="fm-q"
                  type="search"
                  className="input pl-12 pr-12 text-lg"
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }}
                  placeholder={L('Contoh: paracetamol, PCM, darah tinggi', 'e.g. paracetamol, PCM, hypertension')}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
                {q && (
                  <button type="button" className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950" aria-label={L('Padam carian', 'Clear search')} onClick={() => { setQ(''); input.current?.focus(); }}>
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                <Sel label={L('Hospital', 'Hospital')} all={L('Semua hospital', 'All hospitals')} value={f.h} onChange={(v) => setFilter('h', v)}
                  opts={(Object.keys(HOSP) as Hosp[]).map((h) => [h, `${h}, ${HOSP[h][1]}`])} />
                <Sel label={L('Kategori preskriber', 'Prescriber category')} all={L('Semua kategori', 'All categories')} value={f.k} onChange={(v) => setFilter('k', v)}
                  opts={KAT.map((k) => [k[0], `${k[0]} – ${L(k[2], k[3])}`])} />
                <Sel label={L('Sistem badan', 'Body system')} all={L('Semua sistem', 'All systems')} value={f.a} onChange={(v) => setFilter('a', v)}
                  opts={Object.keys(SIS).map((s) => [s, L(...SIS[s])])} />
                <Sel label={L('Bentuk dos', 'Dosage form')} all={L('Semua bentuk', 'All forms')} value={f.b} onChange={(v) => setFilter('b', v)}
                  opts={Object.keys(BTK).map((b) => [b, L(...BTK[b])])} />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
                <span className="font-semibold">{fmt(results.length)} {L('ubat', 'drugs')}</span>
                {anyFilter && (
                  <button type="button" className="rounded-full border px-3 py-1 font-semibold border-line hover:bg-brand-50 dark:hover:bg-brand-950" onClick={() => { setF({}); setLimit(PAGE); }}>
                    {L('Buang tapisan', 'Clear filters')}
                  </button>
                )}
              </div>
              {!q && !anyFilter && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted">{L('Cuba:', 'Try:')}</span>
                  {EXAMPLES.map((x) => (
                    <button key={x} type="button" className="chip bg-brand-50 text-brand-800 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-200" onClick={() => runQuery(x)}>{x}</button>
                  ))}
                </div>
              )}
            </form>

            {results.length ? (
              <>
                <ul className="mt-4 space-y-2">
                  {results.slice(0, limit).map((d) => (
                    <ResultRow key={d.id} d={d} q={dq} onOpen={open} />
                  ))}
                </ul>
                {results.length > limit && (
                  <button type="button" className="btn-ghost mt-4 w-full" onClick={() => setLimit((n) => n + PAGE)}>
                    {L('Tunjuk lagi', 'Show more')} ({fmt(results.length - limit)})
                  </button>
                )}
              </>
            ) : (
              <div className="card mt-4 space-y-3 p-6">
                <h3 className="text-lg font-bold">{L('Tiada padanan untuk', 'No match for')} “{dq}”</h3>
                <p className="text-muted">
                  {anyFilter
                    ? L('Tapisan sedang aktif. Buang tapisan atau semak ejaan.', 'Filters are active. Clear them or check the spelling.')
                    : L('Semak ejaan, atau cari dengan nama generik. Ubat itu mungkin tiada dalam tiga formulari ini.', 'Check the spelling or try the generic name. It may not be in these three formularies.')}
                </p>
                {!!tips.length && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm">{L('Maksud anda:', 'Did you mean:')}</span>
                    {tips.map((x) => (
                      <button key={x} type="button" className="chip bg-brand-50 text-brand-800 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-200" onClick={() => runQuery(x)}>{x}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <aside className="space-y-4" aria-label={L('Panduan formulari', 'Formulary guide')}>
            <div className="card p-5">
              <h2 className="text-lg font-bold">{L('Kategori preskriber', 'Prescriber categories')}</h2>
              <ul className="mt-3 space-y-2">
                {KAT.map((k) => (
                  <li key={k[0]}><KatBadge k={k[0]} withText /></li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">{L('Kategori menentukan siapa boleh mempreskripsi ubat itu di hospital KKM.', 'The category sets who may prescribe the drug in MOH hospitals.')}</p>
            </div>
            <div className="card p-5 text-sm">
              <h2 className="text-lg font-bold">{L('Sumber', 'Sources')}</h2>
              <ul className="mt-3 space-y-2">
                {(Object.keys(HOSP) as Hosp[]).map((h) => (
                  <li key={h}>
                    <b>{h}</b> – {HOSP[h][0]}, {HOSP[h][1]} ({L('formulari', 'formulary')} {data!.tahun[h]})
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-muted">
                {L('Dikumpul oleh', 'Compiled by')}{' '}
                <a className="font-semibold text-brand-700 underline dark:text-brand-300" href="https://syaifularis.github.io/formulary/" target="_blank" rel="noopener noreferrer">FormulariKu</a>{' '}
                {L('daripada data', 'from data in')}{' '}
                <a className="underline" href="https://github.com/ihsanmyhealth-art/formulary" target="_blank" rel="noopener noreferrer">ihsanmyhealth-art/formulary</a>.{' '}
                {L('Dikemas kini', 'Updated')} {new Date(FORMULARI_DATA.synced).toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}.
              </p>
              <a className="btn-soft mt-3 w-full text-sm" href="https://syaifularis.github.io/formulary/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden /> {L('Buka FormulariKu penuh', 'Open full FormulariKu')}
              </a>
              <p className="mt-2 text-xs text-muted">{L('Termasuk kalkulator klinikal, simpanan dan boleh guna tanpa internet.', 'Includes clinical calculators, saved items and offline use.')}</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Sel({ label, all, value, onChange, opts }: { label: string; all: string; value?: string; onChange: (v: string) => void; opts: [string, string][] }) {
  return (
    <select
      aria-label={label}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className={`input min-h-[44px] py-2 text-sm ${value ? 'border-brand-500 font-semibold text-brand-800 dark:text-brand-200' : ''}`}
    >
      <option value="">{all}</option>
      {opts.map(([v, t]) => (
        <option key={v} value={v}>{t}</option>
      ))}
    </select>
  );
}

function ResultRow({ d, q, onOpen }: { d: Drug; q: string; onOpen: (id: string) => void }) {
  const { L } = useL();
  const brand = brandHit(d, q);
  const ind = d.e.find((e) => e.i)?.i || '';
  const kats = katOf(d);
  return (
    <li>
      <a
        href={`?ubat=${encodeURIComponent(d.id)}`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          onOpen(d.id);
        }}
        className="card card-hover flex items-center gap-3 p-3 sm:gap-4 sm:p-4"
      >
        <span className="icon-tile bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200"><FormIcon b={d.b} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug"><Mark text={d.n} q={q} /></span>
          <span className="mt-0.5 line-clamp-2 block text-sm text-muted">
            {brand ? <>{L('Jenama: ', 'Brand: ')}<Mark text={brand} q={q} /></> : <Mark text={ind} q={q} />}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {kats.slice(0, 2).map((k) => <KatBadge key={k} k={k} />)}
        </span>
      </a>
    </li>
  );
}

/* ------------------------------ Butiran ------------------------------ */

function DrugDetail({ drug: u, all, years, onBack, onOpen }: { drug: Drug; all: Drug[]; years: Record<Hosp, string>; onBack: () => void; onOpen: (id: string) => void }) {
  const { L, lang } = useL();
  const [tab, setTab] = useState(0);
  const [msg, setMsg] = useState('');
  const [canShare, setCanShare] = useState(false);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setTab(0);
    setCanShare(typeof navigator !== 'undefined' && !!navigator.share);
    h1.current?.focus({ preventScroll: true });
  }, [u.id]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 2500);
    return () => clearTimeout(t);
  }, [msg]);

  const others = useMemo(() => all.filter((x) => x !== u && x.g.toLowerCase() === u.g.toLowerCase()), [all, u]);
  const brands = [0, 1, 2].map((n) => (u.j || []).filter((j) => j[0] === n).map((j) => j[1]));
  const brandHead = [L('Kekuatan sepadan', 'Matching strength'), L('Bentuk tidak dinyatakan', 'Form not stated'), L('Kekuatan lain', 'Other strengths')];
  const text = copyText(u, years, lang);
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(L('Disalin', 'Copied'));
    } catch {
      setMsg(L('Peranti tidak benarkan salinan', 'Copy is blocked on this device'));
    }
  };
  const share = () => navigator.share({ title: u.n, text, url: pageUrl }).catch(() => undefined);

  return (
    <article aria-labelledby="fm-ubat" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost min-h-[44px] py-2 text-sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden /> {L('Kembali ke senarai', 'Back to list')}
        </button>
      </div>
      <header className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
        <span className="icon-tile h-14 w-14 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200"><FormIcon b={u.b} className="h-7 w-7" /></span>
        <div className="min-w-0 flex-1">
          <h2 id="fm-ubat" ref={h1} tabIndex={-1} className="text-2xl font-extrabold leading-tight outline-none sm:text-3xl">{u.n}</h2>
          <p className="mt-1 text-muted">
            {L(...BTK[u.b])}
            {u.a && SIS[u.a] ? `, ${L(...SIS[u.a]).toLowerCase()}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {katOf(u).map((k) => <KatBadge key={k} k={k} />)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-col">
          <button type="button" className="btn-soft min-h-[44px] py-2 text-sm" onClick={copy}><Copy className="h-4 w-4" aria-hidden /> {L('Salin', 'Copy')}</button>
          {canShare && <button type="button" className="btn-soft min-h-[44px] py-2 text-sm" onClick={share}><Share2 className="h-4 w-4" aria-hidden /> {L('Kongsi', 'Share')}</button>}
          <a className="btn-wa min-h-[44px] py-2 text-sm" href={`https://wa.me/?text=${encodeURIComponent(`${text}\n\n${pageUrl}`)}`} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </header>
      <p className="sr-only" role="status" aria-live="polite">{msg}</p>
      {msg && <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white shadow-lift" aria-hidden>{msg}</div>}

      {u.e.length > 1 && (
        <div className="flex gap-2 overflow-x-auto lg:hidden" role="tablist" aria-label={L('Formulari hospital', 'Hospital formulary')}>
          {u.e.map((e, i) => (
            <button
              key={e.h}
              type="button"
              role="tab"
              id={`fm-tab-${i}`}
              aria-selected={tab === i}
              aria-controls={`fm-rec-${i}`}
              onClick={() => setTab(i)}
              className={`flex min-h-[48px] shrink-0 flex-col items-start rounded-2xl border px-4 py-2 text-left text-sm font-bold ${tab === i ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-[rgb(var(--surface))]'}`}
            >
              {e.h}
              <span className={`text-xs font-medium ${tab === i ? 'text-white' : 'text-muted'}`}>{HOSP[e.h][1]}</span>
            </button>
          ))}
        </div>
      )}
      <div className={`grid gap-4 ${u.e.length > 2 ? 'lg:grid-cols-3' : u.e.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {u.e.map((e, i) => (
          <Record key={e.h} e={e} i={i} year={years[e.h]} hidden={u.e.length > 1 && tab !== i} />
        ))}
      </div>

      {!!u.j?.length && (
        <details className="card group p-5">
          <summary className="cursor-pointer text-lg font-bold">{L('Jenama', 'Brands')} ({u.j.length})</summary>
          <p className="mt-3 text-sm text-muted">
            {L('Dipadankan secara automatik daripada data sumber. Semak pendaftaran semasa di', 'Matched automatically from the source data. Check current registration at')}{' '}
            <a href="https://quest3plus.bpfk.gov.my/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline dark:text-brand-300">NPRA QUEST</a>.
          </p>
          {brands.map((b, n) => !!b.length && (
            <div key={n} className="mt-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-muted">{brandHead[n]}</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {b.map((x, i) => <li key={i} className="rounded-lg border px-2 py-1 text-sm border-line">{x}</li>)}
              </ul>
            </div>
          ))}
        </details>
      )}

      {!!others.length && (
        <section className="card p-5">
          <h3 className="text-lg font-bold">{L('Kekuatan dan bentuk lain', 'Other strengths and forms')}</h3>
          <ul className="mt-3 divide-y divide-[rgb(var(--line))]">
            {others.map((o) => (
              <li key={o.id}>
                <a href={`?ubat=${encodeURIComponent(o.id)}`} onClick={(ev) => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); onOpen(o.id); }} className="flex items-center gap-3 py-2.5 font-semibold hover:text-brand-700 hover:underline dark:hover:text-brand-300">
                  <FormIcon b={o.b} className="h-5 w-5 shrink-0 text-brand-600" /> {o.n}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="flex gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
        <Info className="h-5 w-5 shrink-0" aria-hidden />
        {L(
          'Rujukan sahaja. Teks diambil daripada formulari hospital seperti asal dan mungkin mengandungi ralat. Sahkan dos dengan sumber rasmi, label ubat atau ahli farmasi sebelum preskripsi.',
          'Reference only. Text is taken from the hospital formularies as written and may contain errors. Verify doses with an official source, the drug label or a pharmacist before prescribing.',
        )}
      </p>
    </article>
  );
}

function Record({ e, i, year, hidden }: { e: Entry; i: number; year: string; hidden: boolean }) {
  const { L } = useL();
  const rows: [string, string | undefined, boolean?][] = [
    [L('Indikasi', 'Indications'), e.i],
    [L('Dos', 'Dosage'), e.d || L('Tiada dalam data sumber.', 'Not in the source data.'), true],
    [L('Sekatan preskripsi', 'Prescribing restrictions'), e.s],
    [L('Catatan tambahan hospital', 'Additional hospital note'), e.t],
    [L('Kod atau catatan bekalan', 'Supply code or remark'), e.r],
  ];
  return (
    <section
      id={`fm-rec-${i}`}
      aria-label={`${e.h} – ${HOSP[e.h][0]}`}
      className={`card p-5 sm:p-6 ${hidden ? 'max-lg:hidden' : ''}`}
    >
      <header className="border-b pb-3 border-line">
        <h3 className="text-lg font-extrabold">{HOSP[e.h][0]}</h3>
        <p className="text-sm text-muted">{HOSP[e.h][1]}, {L('formulari', 'formulary')} {year}</p>
      </header>
      {!!e.k?.length && (
        <ul className="mt-3 space-y-1.5">
          {e.k.map((k) => <li key={k}><KatBadge k={k} withText /></li>)}
        </ul>
      )}
      {flagsOf(e).map((fl) => (
        <p key={fl} className={`mt-3 flex gap-2 rounded-xl p-3 text-sm ${BENDERA[fl][0] ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100' : 'bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100'}`}>
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
          {L(BENDERA[fl][1], BENDERA[fl][2])}
        </p>
      ))}
      <dl className="mt-3 space-y-3 text-[0.95rem] leading-relaxed">
        {e.n && (
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">{L('Nama dalam formulari', 'Name in formulary')}</dt>
            <dd>{e.n}</dd>
          </div>
        )}
        {rows.map(([t, v, dos]) => v && (
          <div key={t}>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">{t}</dt>
            <dd className={`space-y-1 ${dos ? 'rounded-xl bg-brand-50/70 p-3 dark:bg-brand-950/60' : ''}`}><Paras t={v} /></dd>
          </div>
        ))}
        {e.m && (
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">{L('Kod MDC', 'MDC code')}</dt>
            <dd className="font-mono text-sm">{e.m}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
