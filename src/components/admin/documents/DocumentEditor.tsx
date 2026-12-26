'use client';
/**
 * Penyunting dokumen (skrin penuh): borang di kiri, pratonton A4 di kanan.
 * Maklumat pesakit hanya wujud dalam memori halaman ini – tidak disimpan di pelayan atau pelayar.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Eye, FileText, Loader2, Printer, RotateCcw, Send, Share2, ShieldCheck, Wand2, X } from 'lucide-react';
import { DOC_CSS } from './doc-css';
import { ageText, bmi, fmtDate, nowMY, parseMyKad, safeFileName, todayMY } from './doc-utils';
import { canShareFile, downloadBlob, makePdf, printDocument, waLink } from './doc-export';
import { SignaturePad } from './SignaturePad';
import type { DocField, DocSettings, DocTemplate, Values } from './templates';

export type DocDoctor = { id: string; name: string; mmc_no: string | null; active: boolean };
const LAST_DOCTOR = 'fhh-dokumen-doktor';
const A4W = 793.7; // 210mm @ 96dpi
const A4H = 1122.5;

function initialValues(tpl: DocTemplate, doctors: DocDoctor[]): Values {
  const today = todayMY();
  const v: Values = { ...(tpl.defaults || {}) };
  (tpl.today || []).forEach((k) => { v[k] = today; });
  (tpl.now || []).forEach((k) => { v[k] = nowMY(); });
  const active = doctors.filter((d) => d.active);
  let pick: DocDoctor | undefined;
  try { pick = active.find((d) => d.id === localStorage.getItem(LAST_DOCTOR)); } catch { /* abaikan */ }
  pick = pick || (active.length === 1 ? active[0] : undefined);
  if (pick) { v.doctorName = pick.name; v.doctorMmc = pick.mmc_no || ''; v.doctorId = pick.id; }
  return v;
}

/* ------------------------------- Medan borang ------------------------------- */
function FieldInput({ f, v, set, doctors, autoNote }: { f: DocField; v: Values; set: (k: string, val: string) => void; doctors: DocDoctor[]; autoNote?: string }) {
  const id = `fd-${f.key}`;
  const val = v[f.key] ?? '';
  const counter = f.max && val.length > f.max * 0.8 ? <span className="text-xs text-muted">{val.length}/{f.max}</span> : null;
  const help = (f.help || autoNote) && <p id={`${id}-h`} className="mt-1 text-xs text-muted">{autoNote || f.help}</p>;
  const desc = f.help || autoNote ? `${id}-h` : undefined;

  if (f.kind === 'doctor') {
    const active = doctors.filter((d) => d.active);
    return (
      <div className="space-y-3">
        {active.length > 0 && (
          <label className="block">
            <span className="label">Pilih doktor</span>
            <select
              className="input"
              value={v.doctorId || ''}
              onChange={(e) => {
                const d = active.find((x) => x.id === e.target.value);
                set('doctorId', e.target.value);
                if (d) { set('doctorName', d.name); set('doctorMmc', d.mmc_no || ''); try { localStorage.setItem(LAST_DOCTOR, d.id); } catch { /* abaikan */ } }
              }}
            >
              <option value="">— Taip sendiri / kosongkan —</option>
              {active.map((d) => <option key={d.id} value={d.id}>{d.name}{d.mmc_no ? ` (MMC ${d.mmc_no})` : ''}</option>)}
            </select>
          </label>
        )}
        <div className="grid grid-cols-[1fr_8.5rem] gap-3">
          <label className="block"><span className="label">Nama doktor</span><input className="input" maxLength={120} value={v.doctorName || ''} onChange={(e) => { set('doctorName', e.target.value); set('doctorId', ''); }} /></label>
          <label className="block"><span className="label">No. MMC</span><input className="input" maxLength={40} value={v.doctorMmc || ''} onChange={(e) => { set('doctorMmc', e.target.value); set('doctorId', ''); }} /></label>
        </div>
      </div>
    );
  }
  if (f.kind === 'choice' || f.kind === 'multi') {
    const multi = f.kind === 'multi';
    const sel = val.split('|').filter(Boolean);
    return (
      <fieldset>
        <legend className="label flex w-full items-center justify-between gap-2">
          <span>{f.label}</span>
          {!multi && val && <button type="button" className="text-xs font-semibold text-muted underline" onClick={() => set(f.key, '')}>Kosongkan</button>}
        </legend>
        <div className={multi ? 'grid gap-1.5' : 'flex flex-wrap gap-1.5'}>
          {(f.options || []).map((op) => {
            const on = multi ? sel.includes(op.value) : val === op.value;
            const pos = /POSITIVE|UNFIT/.test(op.value);
            return (
              <label
                key={op.value}
                className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-brand-500 ${
                  on ? (pos ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-100' : 'border-brand-600 bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100') : 'border-line hover:bg-brand-50/60 dark:hover:bg-brand-950/60'
                }`}
              >
                <input
                  type={multi ? 'checkbox' : 'radio'}
                  name={id}
                  className={`h-4 w-4 ${pos ? 'accent-rose-600' : 'accent-brand-600'}`}
                  checked={on}
                  onChange={() => set(f.key, multi ? (on ? sel.filter((x) => x !== op.value) : [...sel, op.value]).join('|') : op.value)}
                />
                <span className={multi ? 'font-normal' : undefined}>{op.label}</span>
              </label>
            );
          })}
        </div>
        {help}
      </fieldset>
    );
  }
  const common = {
    id,
    className: 'input',
    value: val,
    'aria-describedby': desc,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.key, e.target.value),
  };
  return (
    <div>
      <label htmlFor={id} className="label flex items-center justify-between gap-2"><span>{f.label}</span>{counter}</label>
      {f.kind === 'textarea' ? (
        <textarea {...common} rows={f.rows || 3} maxLength={f.max} placeholder={f.placeholder} className="input min-h-0 resize-y" />
      ) : (
        <div className="relative">
          <input
            {...common}
            type={f.kind === 'date' ? 'date' : f.kind === 'time' ? 'time' : 'text'}
            inputMode={f.kind === 'number' ? 'decimal' : undefined}
            maxLength={f.max ?? (f.kind === 'number' ? 8 : undefined)}
            placeholder={f.placeholder}
            autoComplete="off"
            className={`input ${f.unit ? 'pr-14' : ''}`}
          />
          {f.unit && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{f.unit}</span>}
        </div>
      )}
      {help}
    </div>
  );
}

/* ------------------------------- Penyunting ------------------------------- */
export function DocumentEditor({ tpl, settings, doctors, onClose }: { tpl: DocTemplate; settings: DocSettings; doctors: DocDoctor[]; onClose: () => void }) {
  const [v, setV] = useState<Values>(() => initialValues(tpl, doctors));
  const autoRef = useRef<Set<string>>(new Set());
  const [sig, setSig] = useState<string | null>(null);
  const [sigs, setSigs] = useState<Record<string, string | null>>({});
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<'borang' | 'pratonton'>('borang');
  const [busy, setBusy] = useState<null | 'print' | 'pdf' | 'share'>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [fit, setFit] = useState({ fs: 1, over: false });
  const [scale, setScale] = useState(0.6);
  const [confirmClose, setConfirmClose] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareFile, setShareFile] = useState<File | null>(null);
  const [phone, setPhone] = useState('');
  const pageWrap = useRef<HTMLDivElement>(null);
  const previewBox = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  // Doktor dimuatkan selepas penyunting dibuka → isi jika masih kosong
  useEffect(() => {
    if (v.doctorName || !doctors.length) return;
    const init = initialValues(tpl, doctors);
    if (init.doctorName) setV((p) => ({ ...p, doctorName: init.doctorName, doctorMmc: init.doctorMmc, doctorId: init.doctorId }));
  }, [doctors]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = useCallback((key: string, value: string) => {
    setDirty(true);
    setShareFile(null);
    setV((prev) => {
      let next: Values = { ...prev, [key]: value };
      const auto = new Set(autoRef.current);
      auto.delete(key);
      const a = tpl.auto;
      if (a) {
        const p = parseMyKad(next[a.ic] || '');
        if (key === a.ic && p) {
          if (a.dob && (!prev[a.dob] || auto.has(a.dob))) { next[a.dob] = p.dob; auto.add(a.dob); }
          if (a.sex && a.sexValues && (!prev[a.sex] || auto.has(a.sex))) { next[a.sex] = p.sex === 'M' ? a.sexValues[0] : a.sexValues[1]; auto.add(a.sex); }
        }
        if (a.age && (!prev[a.age] || auto.has(a.age)) && key !== a.age) {
          const dob = (a.dob && next[a.dob]) || p?.dob;
          const age = dob ? ageText(dob, (a.ref && next[a.ref]) || todayMY(), tpl.lang) : '';
          if (age) { next[a.age] = age; auto.add(a.age); }
        }
      }
      if (tpl.onChange) next = tpl.onChange(key, next, prev);
      autoRef.current = auto;
      return next;
    });
  }, [tpl]);

  const reset = () => {
    setV(initialValues(tpl, doctors));
    autoRef.current = new Set();
    setSig(null);
    setSigs({});
    setDirty(false);
    setShareFile(null);
    setMsg({ ok: true, text: 'Borang dikosongkan.' });
  };

  // Kunci skrol halaman belakang; amaran jika tutup tab dengan borang belum siap
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  const requestClose = useCallback(() => (dirty ? setConfirmClose(true) : onClose()), [dirty, onClose]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (confirmClose) setConfirmClose(false);
      else if (shareOpen) setShareOpen(false);
      else requestClose();
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [confirmClose, shareOpen, requestClose]);

  // Skala pratonton ikut lebar ruang
  useEffect(() => {
    const el = previewBox.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1.1, Math.max(0.3, (el.clientWidth - 24) / A4W))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [tab]);

  // Muatkan kandungan dalam satu muka surat: kecilkan saiz huruf sedikit jika perlu (min 88%)
  useLayoutEffect(() => {
    const page = pageWrap.current?.querySelector('.fd-page') as HTMLElement | null;
    const inner = page?.querySelector('.fd-inner') as HTMLElement | null;
    if (!page || !inner) return;
    let fs = 1;
    page.style.setProperty('--fs', '1');
    while (inner.scrollHeight > inner.clientHeight + 1 && fs > 0.88) {
      fs = Math.round((fs - 0.03) * 100) / 100;
      page.style.setProperty('--fs', String(fs));
    }
    const over = inner.scrollHeight > inner.clientHeight + 1;
    setFit((f) => (f.fs === fs && f.over === over ? f : { fs, over }));
  });

  const ctx = useMemo(() => ({ s: settings, sig, sigs }), [settings, sig, sigs]);
  const docTitle = `${tpl.title}${v[tpl.nameKey] ? ` – ${v[tpl.nameKey]}` : ''}`;
  const fileName = safeFileName(tpl.fileStem, v[tpl.nameKey], todayMY());
  const clinic = (settings.clinic_name || 'Poliklinik Flooreka Teras Jernang').toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
  const shareText = `Salam. Dilampirkan ${tpl.title.toLowerCase()} daripada ${clinic}.`;
  const getPage = () => pageWrap.current?.querySelector('.fd-page') as HTMLElement | null;

  const doPrint = async () => {
    const p = getPage();
    if (!p) return;
    setBusy('print');
    try { await printDocument(p, fileName.replace(/\.pdf$/, '')); } finally { setBusy(null); }
  };
  const buildPdf = async (): Promise<File | null> => {
    const p = getPage();
    if (!p) return null;
    const blob = await makePdf(p, docTitle);
    return new File([blob], fileName, { type: 'application/pdf' });
  };
  const doPdf = async () => {
    setBusy('pdf'); setMsg(null);
    try {
      const f = shareFile || (await buildPdf());
      if (f) { downloadBlob(f, f.name); setMsg({ ok: true, text: `PDF dimuat turun: ${f.name}` }); }
    } catch {
      setMsg({ ok: false, text: 'PDF tidak dapat dijana. Cuba lagi, atau gunakan Cetak → Simpan sebagai PDF.' });
    } finally { setBusy(null); }
  };
  const openShare = async () => {
    setShareOpen(true); setMsg(null);
    if (shareFile) return;
    setBusy('share');
    try { setShareFile(await buildPdf()); }
    catch { setMsg({ ok: false, text: 'PDF tidak dapat dijana. Cuba lagi.' }); setShareOpen(false); }
    finally { setBusy(null); }
  };
  const nativeShare = async () => {
    if (!shareFile) return;
    try {
      await navigator.share({ files: [shareFile], title: tpl.title, text: shareText });
      setShareOpen(false);
      setMsg({ ok: true, text: 'Dokumen dikongsi.' });
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setMsg({ ok: false, text: 'Perkongsian tidak berjaya. Gunakan "Muat turun & buka WhatsApp".' });
    }
  };
  const fallbackShare = () => {
    if (!shareFile) return;
    downloadBlob(shareFile, shareFile.name);
    window.open(waLink(phone, shareText), '_blank', 'noopener,noreferrer');
    setMsg({ ok: true, text: 'PDF dimuat turun. Dalam WhatsApp, tekan 📎 (lampiran) → Dokumen dan pilih fail tersebut.' });
  };

  const autoNoteFor = (f: DocField) => (tpl.auto && f.key === tpl.auto.ic ? `${[tpl.auto.dob && 'tarikh lahir', tpl.auto.age && 'umur', tpl.auto.sex && 'jantina'].filter(Boolean).join(', ')} diisi automatik daripada No. MyKad (boleh diubah).`.replace(/^./, (c) => c.toUpperCase()) : undefined);
  const bmiNow = tpl.id === 'medical-checkup' ? bmi(v.height, v.weight) : '';
  const shareSupported = shareFile ? canShareFile(shareFile) : false;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col bg-[rgb(var(--bg))]" role="dialog" aria-modal="true" aria-labelledby="fd-editor-h">
      <style>{DOC_CSS}</style>
      {/* Bar alat */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-[rgb(var(--surface))] px-3 py-2 sm:px-4">
        <button ref={closeBtn} type="button" className="btn-ghost min-h-[44px] px-3 py-2" onClick={requestClose} aria-label="Kembali ke senarai dokumen">
          <ArrowLeft className="h-5 w-5" aria-hidden /> <span className="hidden sm:inline">Senarai</span>
        </button>
        <div className="mr-auto min-w-0">
          <h2 id="fd-editor-h" className="truncate text-lg font-extrabold leading-tight">{tpl.title}</h2>
          <p className="hidden items-center gap-1 text-xs text-muted sm:flex"><ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden /> Maklumat pesakit tidak disimpan – hilang apabila ditutup.</p>
        </div>
        <button type="button" className="btn-ghost min-h-[44px] px-3 py-2 text-sm" onClick={reset} title="Kosongkan borang"><RotateCcw className="h-4 w-4" aria-hidden /><span className="hidden md:inline"> Kosongkan</span></button>
        <button type="button" className="btn-soft min-h-[44px] px-3 py-2 text-sm" onClick={doPrint} disabled={!!busy}>{busy === 'print' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Printer className="h-4 w-4" aria-hidden />} Cetak</button>
        <button type="button" className="btn-soft min-h-[44px] px-3 py-2 text-sm" onClick={doPdf} disabled={!!busy}>{busy === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} PDF</button>
        <button type="button" className="btn-wa min-h-[44px] px-3 py-2 text-sm" onClick={openShare} disabled={!!busy}>{busy === 'share' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />} WhatsApp</button>
      </div>

      {msg && (
        <p className={`flex items-start gap-2 px-4 py-2 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'}`} role="status">
          {msg.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
          <span className="flex-1">{msg.text}</span>
          <button type="button" onClick={() => setMsg(null)} aria-label="Tutup mesej"><X className="h-4 w-4" aria-hidden /></button>
        </p>
      )}

      {/* Tab mudah alih */}
      <div className="grid grid-cols-2 gap-1 border-b border-line bg-[rgb(var(--surface))] p-1.5 lg:hidden" role="tablist" aria-label="Paparan">
        {(['borang', 'pratonton'] as const).map((tb) => (
          <button key={tb} type="button" role="tab" aria-selected={tab === tb} onClick={() => setTab(tb)}
            className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl text-sm font-semibold ${tab === tb ? 'bg-brand-600 text-white' : 'text-muted'}`}>
            {tb === 'borang' ? <FileText className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />} {tb === 'borang' ? 'Isi borang' : 'Pratonton'}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(360px,470px)_1fr]">
        {/* Borang */}
        <form tabIndex={-1} className={`min-h-0 overflow-y-auto p-4 ${tab === 'borang' ? 'block' : 'hidden'} lg:block`} onSubmit={(e) => e.preventDefault()} aria-label={`Borang ${tpl.title}`}>
          <div className="space-y-5 pb-10">
            {tpl.quickFill?.map((q) => (
              <button key={q.label} type="button" className="btn-soft min-h-[44px] w-full px-3 py-2 text-sm"
                onClick={() => { setDirty(true); setShareFile(null); setV((prev) => ({ ...prev, ...q.values })); }}>
                <Wand2 className="h-4 w-4" aria-hidden /> {q.label}
              </button>
            ))}
            {tpl.sections.map((sec) => (
              <section key={sec.title} className="card p-4" aria-label={sec.title}>
                <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-brand-700 dark:text-brand-300">{sec.title}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {sec.fields.map((f) => (
                    <div key={f.key} className={f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}>
                      <FieldInput f={f} v={v} set={set} doctors={doctors} autoNote={autoNoteFor(f)} />
                    </div>
                  ))}
                  {sec.fields.some((f) => f.key === 'weight') && bmiNow && <p className="col-span-2 text-sm">BMI: <b>{bmiNow} kg/m²</b> (dikira automatik)</p>}
                  {sec.fields.some((f) => f.kind === 'doctor') && <div className="col-span-2"><SignaturePad ink={tpl.ink} value={sig} onChange={(s) => { setSig(s); setShareFile(null); setDirty(true); }} /></div>}
                </div>
              </section>
            ))}
            {tpl.signatures && tpl.signatures.length > 0 && (
              <section className="card p-4" aria-label="Tandatangan">
                <h3 className="mb-1 text-sm font-extrabold uppercase tracking-wide text-brand-700 dark:text-brand-300">Tandatangan</h3>
                <p className="mb-3 text-xs text-muted">Pilihan – untuk PDF/WhatsApp. Jika dicetak, boleh ditandatangani dengan pen. Tandatangan tidak disimpan.</p>
                <div className="space-y-3">
                  {tpl.signatures.map((sg) => (
                    <SignaturePad key={sg.key} ink={tpl.ink} label={sg.label} value={sigs[sg.key] ?? null} onChange={(x) => { setSigs((p) => ({ ...p, [sg.key]: x })); setShareFile(null); setDirty(true); }} />
                  ))}
                </div>
              </section>
            )}
            <p className="text-xs text-muted">Medan yang dibiarkan kosong dicetak sebagai garisan kosong untuk diisi dengan tangan. Tarikh dicetak dalam format hh/bb/tttt.</p>
          </div>
        </form>

        {/* Pratonton */}
        <div ref={previewBox} tabIndex={0} role="region" className={`min-h-0 overflow-auto bg-ink-100 p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 dark:bg-ink-950 ${tab === 'pratonton' ? 'block' : 'hidden'} lg:block`} aria-label="Pratonton dokumen">
          {fit.over && (
            <p className="mx-auto mb-3 flex max-w-xl items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100" role="status">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Kandungan melebihi satu muka surat A4. Pendekkan teks yang panjang supaya semuanya dicetak.
            </p>
          )}
          {fit.fs < 1 && !fit.over && <p className="mx-auto mb-2 max-w-xl text-center text-xs text-muted">Saiz huruf dikecilkan sedikit ({Math.round(fit.fs * 100)}%) supaya muat satu muka surat.</p>}
          <div className="mx-auto shadow-lift" style={{ width: A4W * scale, height: A4H * scale }}>
            <div ref={pageWrap} style={{ width: A4W, height: A4H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              {tpl.render(v, ctx)}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">Dicetak pada kertas A4 · {fmtDate(todayMY())}</p>
        </div>
      </div>

      {/* Panel kongsi WhatsApp */}
      {shareOpen && (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-ink-950/50 p-3 backdrop-blur-sm sm:place-items-center" role="dialog" aria-modal="true" aria-labelledby="fd-share-h" onClick={(e) => { if (e.target === e.currentTarget) setShareOpen(false); }}>
          <div className="card w-full max-w-md p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 id="fd-share-h" className="flex items-center gap-2 text-xl"><Share2 className="h-5 w-5 text-emerald-600" aria-hidden /> Kongsi melalui WhatsApp</h3>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950" onClick={() => setShareOpen(false)} aria-label="Tutup"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            {!shareFile ? (
              <p className="mt-4 flex items-center gap-2 text-muted"><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Menyediakan PDF…</p>
            ) : (
              <>
                <p className="mt-2 text-sm text-muted">Fail: <b>{shareFile.name}</b> ({Math.max(1, Math.round(shareFile.size / 1024))} KB)</p>
                {shareSupported && (
                  <button type="button" className="btn-wa mt-4 w-full" onClick={nativeShare}>
                    <Send className="h-4 w-4" aria-hidden /> Kongsi PDF (pilih WhatsApp)
                  </button>
                )}
                <div className={`${shareSupported ? 'mt-5 border-t border-line pt-4' : 'mt-4'}`}>
                  <label className="block">
                    <span className="label">No. WhatsApp pesakit (pilihan)</span>
                    <input className="input" inputMode="tel" autoComplete="off" maxLength={20} placeholder="cth: 012-345 6789" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </label>
                  <p className="mt-1 text-xs text-muted">Tidak dicetak dan tidak disimpan. Kosongkan untuk memilih kenalan dalam WhatsApp.</p>
                  <button type="button" className={`${shareSupported ? 'btn-soft' : 'btn-wa'} mt-3 w-full`} onClick={fallbackShare}>
                    <Download className="h-4 w-4" aria-hidden /> Muat turun &amp; buka WhatsApp
                  </button>
                  <p className="mt-2 text-xs text-muted">WhatsApp tidak membenarkan fail dilampirkan secara automatik melalui pautan. Selepas WhatsApp dibuka, tekan 📎 → Dokumen dan pilih PDF yang dimuat turun.</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Sahkan tutup */}
      {confirmClose && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/50 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-labelledby="fd-close-h" aria-describedby="fd-close-d">
          <div className="card max-w-md p-6">
            <h3 id="fd-close-h" className="text-xl">Tutup dokumen ini?</h3>
            <p id="fd-close-d" className="mt-2 text-muted">Maklumat yang diisi tidak disimpan dan akan hilang. Pastikan dokumen telah dicetak atau PDF telah dikongsi.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setConfirmClose(false)} autoFocus>Kembali</button>
              <button type="button" className="btn bg-rose-600 text-white hover:bg-rose-700" onClick={onClose}><X className="h-4 w-4" aria-hidden /> Tutup &amp; buang</button>
            </div>
          </div>
        </div>
      )}
    </div>
  , document.body);
}
