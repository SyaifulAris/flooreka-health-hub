'use client';
/**
 * Imbas gambar / PDF susulan (FUP) & body fat analysis → baca automatik (OCR dalam pelayar, percuma)
 * → kakitangan semak & betulkan → simpan sebagai lawatan. Fail asal disimpan dalam storan peribadi.
 */
import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, FileText, Loader2, Save, ScanText, Upload } from 'lucide-react';
import { fmtDate, todayMY } from '../documents/doc-utils';
import { compressForUpload, ocrImage, readPdf } from './ocr';
import { parseFupRows, parseReading, type FupRow, type Reading } from './ocr-parse';
import { DOSES, type WmPatient, type WmVisit } from './wm-analysis';
import { VisitFields, formToVisit, visitToForm, type VisitInput } from './forms';

type Kind = 'bodyfat' | 'fup' | 'lain';
type Item = {
  key: string;
  file: File;
  preview: string | null;
  status: 'proses' | 'siap' | 'ralat' | 'disimpan';
  stage: string;
  pct: number;
  text: string;
  reading: Reading;
  rows: (FupRow & { on: boolean; exists: boolean })[];
  form: Record<string, string>;
  fileId: string | null;
  error: string | null;
};
const KIND_LABEL: Record<Kind, string> = { bodyfat: 'Body fat analysis', fup: 'Rekod susulan (FUP)', lain: 'Lain-lain' };
const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf';

export function ScanPanel({ sb, patient, visits, onSaved }: { sb: SupabaseClient; patient: WmPatient; visits: WmVisit[]; onSaved: () => void }) {
  const [kind, setKind] = useState<Kind>('bodyfat');
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const existingDates = new Set(visits.map((v) => v.visit_date));
  useEffect(() => () => items.forEach((i) => i.preview && URL.revokeObjectURL(i.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (key: string, p: Partial<Item>) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...p } : x)));

  const run = async (files: FileList | null) => {
    if (!files?.length) return;
    setMsg(null);
    const list = Array.from(files).slice(0, 6);
    const bad = list.find((f) => !ACCEPT.split(',').includes(f.type) || f.size > 15 * 1024 * 1024);
    if (bad) { setMsg({ ok: false, text: `${bad.name}: hanya JPG, PNG, WEBP atau PDF, maksimum 15 MB. (Gambar HEIC iPhone: pilih daripada Foto supaya ditukar ke JPG.)` }); return; }
    const fresh: Item[] = list.map((file) => ({
      key: crypto.randomUUID(), file, preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null, status: 'proses', stage: 'Menunggu', pct: 0,
      text: '', reading: {}, rows: [], form: visitToForm(null), fileId: null, error: null,
    }));
    setItems((xs) => [...fresh, ...xs]);
    setBusy(true);
    for (const it of fresh) {
      try {
        // 1) Simpan fail asal (dikecilkan) dalam storan peribadi
        patch(it.key, { stage: 'Memuat naik', pct: 0 });
        const up = await compressForUpload(it.file);
        const path = `${patient.id}/${crypto.randomUUID()}.${up.ext}`;
        const { error: e1 } = await sb.storage.from('wm-files').upload(path, up.blob, { contentType: up.mime, upsert: false });
        if (e1) throw new Error(`Muat naik gagal: ${e1.message}`);
        const { data: row, error: e2 } = await sb.from('wm_files').insert({ patient_id: patient.id, kind, path, file_name: it.file.name.slice(0, 200), mime: up.mime, size_bytes: up.blob.size }).select('id').single();
        if (e2) throw new Error(e2.message);
        // 2) Baca teks
        const prog = (stage: string, pct: number) => patch(it.key, { stage, pct });
        const text = it.file.type === 'application/pdf' ? (await readPdf(it.file, prog)).text : await ocrImage(it.file, prog);
        // 3) Tafsir
        const reading = parseReading(text);
        const rows = parseFupRows(text).map((r) => ({ ...r, on: !existingDates.has(r.visit_date), exists: existingDates.has(r.visit_date) }));
        const base: Partial<VisitInput> = { visit_date: reading.visit_date || todayMY() };
        (['weight_kg', 'body_fat_pct', 'fat_mass_kg', 'muscle_mass_kg', 'visceral_fat', 'body_water_pct', 'bmr_kcal', 'metabolic_age', 'waist_cm', 'sbp', 'dbp', 'dose_mg'] as const).forEach((k) => {
          if (reading[k] !== undefined) (base as Record<string, unknown>)[k] = reading[k];
        });
        patch(it.key, { status: 'siap', stage: 'Siap', pct: 100, text, reading, rows, form: visitToForm(base), fileId: row.id });
      } catch (e) {
        patch(it.key, { status: 'ralat', error: (e as Error).message || 'Ralat tidak diketahui' });
      }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
  };

  /** Simpan satu lawatan; jika tarikh sama sudah wujud, gabungkan nilai baharu ke lawatan itu. */
  const upsertVisit = async (data: VisitInput): Promise<string> => {
    const same = visits.find((v) => v.visit_date === data.visit_date);
    if (same) {
      const merged: Record<string, unknown> = {};
      Object.entries(data).forEach(([k, v]) => {
        if (k === 'side_effects') { if ((v as string[]).length) merged[k] = Array.from(new Set([...(same.side_effects || []), ...(v as string[])])); }
        else if (v !== null && v !== '') merged[k] = v;
      });
      const { error } = await sb.from('wm_visits').update(merged).eq('id', same.id);
      if (error) throw new Error(error.message);
      return same.id;
    }
    const { data: row, error } = await sb.from('wm_visits').insert({ ...data, patient_id: patient.id, source: 'ocr' }).select('id').single();
    if (error) throw new Error(error.message);
    return row.id;
  };

  const saveSingle = async (it: Item) => {
    const r = formToVisit(it.form);
    if (r.error) { patch(it.key, { error: r.error }); return; }
    try {
      const id = await upsertVisit(r.data as VisitInput);
      if (it.fileId) await sb.from('wm_files').update({ visit_id: id }).eq('id', it.fileId);
      if (it.reading.height_cm && !patient.height_cm) await sb.from('wm_patients').update({ height_cm: it.reading.height_cm }).eq('id', patient.id);
      patch(it.key, { status: 'disimpan', error: null });
      onSaved();
    } catch (e) { patch(it.key, { error: (e as Error).message }); }
  };
  const saveRows = async (it: Item) => {
    const chosen = it.rows.filter((r) => r.on);
    if (!chosen.length) { patch(it.key, { error: 'Tandakan sekurang-kurangnya satu baris.' }); return; }
    try {
      let firstId: string | null = null;
      for (const r of chosen) {
        const f = visitToForm({ visit_date: r.visit_date, weight_kg: r.weight_kg, dose_mg: r.dose_mg });
        const v = formToVisit(f);
        if (v.error) throw new Error(`${fmtDate(r.visit_date)}: ${v.error}`);
        const id = await upsertVisit(v.data as VisitInput);
        firstId = firstId || id;
      }
      if (it.fileId && firstId) await sb.from('wm_files').update({ visit_id: firstId }).eq('id', it.fileId);
      patch(it.key, { status: 'disimpan', error: null });
      onSaved();
    } catch (e) { patch(it.key, { error: (e as Error).message }); }
  };
  const setRow = (it: Item, i: number, p: Partial<FupRow & { on: boolean }>) => patch(it.key, { rows: it.rows.map((r, j) => (j === i ? { ...r, ...p } : r)) });

  return (
    <section className="card p-5" aria-labelledby="scan-h">
      <h3 id="scan-h" className="flex items-center gap-2 text-xl"><ScanText className="h-5 w-5 text-brand-600" aria-hidden /> Imbas gambar / PDF</h3>
      <p className="mt-1 text-sm text-muted">Teks dibaca <strong>dalam pelayar ini</strong> (percuma, tiada data dihantar ke pihak luar). Teks bercetak dibaca dengan baik; tulisan tangan mungkin tidak tepat – <strong>semak setiap nilai sebelum simpan</strong>.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <fieldset>
          <legend className="label">Jenis dokumen</legend>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
              <label key={k} className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-semibold ${kind === k ? 'border-brand-600 bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100' : 'border-line'}`}>
                <input type="radio" name="scan-kind" className="h-4 w-4 accent-brand-600" checked={kind === k} onChange={() => setKind(k)} /> {KIND_LABEL[k]}
              </label>
            ))}
          </div>
        </fieldset>
        <label className={`btn-primary cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />} Pilih gambar / PDF
          <input ref={input} type="file" accept={ACCEPT} multiple className="sr-only" disabled={busy} onChange={(e) => run(e.target.files)} />
        </label>
      </div>
      {msg && <p className={`mt-3 flex gap-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-600'}`} role="status"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {msg.text}</p>}

      <ul className="mt-5 space-y-5">
        {items.map((it) => {
          const found = Object.keys(it.reading).filter((k) => k !== 'visit_date' && k !== 'height_cm' && k !== 'bmi').length;
          const asRows = it.rows.length >= 2 || (kind === 'fup' && it.rows.length >= 1);
          return (
            <li key={it.key} className="rounded-2xl border border-line p-4">
              <div className="grid gap-4 lg:grid-cols-[minmax(0,240px)_1fr]">
                <div>
                  {it.preview
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={it.preview} alt={`Pratonton ${it.file.name}`} className="max-h-72 w-full rounded-xl border border-line bg-white object-contain" />
                    : <div className="grid h-32 place-items-center rounded-xl border border-line"><FileText className="h-10 w-10 text-muted" aria-hidden /></div>}
                  <p className="mt-1 truncate text-xs text-muted">{it.file.name}</p>
                  {it.text && (
                    <details className="mt-2 text-xs">
                      <summary className="cursor-pointer font-semibold">Teks yang dibaca</summary>
                      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-ink-100 p-2 dark:bg-ink-900">{it.text}</pre>
                    </details>
                  )}
                </div>
                <div className="min-w-0">
                  {it.status === 'proses' && (
                    <div role="status" aria-live="polite">
                      <p className="flex items-center gap-2 font-semibold"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {it.stage}… {it.pct ? `${it.pct}%` : ''}</p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800"><div className="h-full bg-brand-600 transition-all" style={{ width: `${it.pct}%` }} /></div>
                      <p className="mt-2 text-xs text-muted">Kali pertama mengambil masa lebih lama kerana enjin OCR (~3 MB) dimuat turun.</p>
                    </div>
                  )}
                  {it.status === 'disimpan' && <p className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300" role="status"><CheckCircle2 className="h-5 w-5" aria-hidden /> Disimpan ke rekod pesakit.</p>}
                  {it.status === 'siap' && (
                    <>
                      <p className="mb-3 text-sm">
                        {asRows
                          ? <>Dikesan <b>{it.rows.length} baris susulan</b>. Semak tarikh, berat &amp; dos.</>
                          : found
                            ? <>Dikesan <b>{found} nilai</b>{it.reading.visit_date ? <> bertarikh <b>{fmtDate(it.reading.visit_date)}</b></> : ' (tarikh tidak dikesan – sila semak)'}. Semak sebelum simpan.</>
                            : <>Tiada nilai dikesan secara automatik. Isi secara manual berdasarkan gambar.</>}
                      </p>
                      {asRows ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead><tr className="text-left text-muted"><th className="p-1">Simpan</th><th className="p-1">Tarikh</th><th className="p-1">Berat (kg)</th><th className="p-1">Dos</th></tr></thead>
                            <tbody>
                              {it.rows.map((r, i) => (
                                <tr key={i} className="border-t border-line">
                                  <td className="p-1"><input type="checkbox" className="h-5 w-5 accent-brand-600" checked={r.on} onChange={(e) => setRow(it, i, { on: e.target.checked })} aria-label={`Simpan baris ${i + 1}`} /></td>
                                  <td className="p-1"><input type="date" className="input py-1.5" value={r.visit_date} onChange={(e) => setRow(it, i, { visit_date: e.target.value })} aria-label={`Tarikh baris ${i + 1}`} />{r.exists && <span className="text-xs text-amber-700"> sudah ada – akan digabung</span>}</td>
                                  <td className="p-1"><input className="input w-24 py-1.5" inputMode="decimal" value={r.weight_kg ?? ''} onChange={(e) => setRow(it, i, { weight_kg: e.target.value ? Number(e.target.value.replace(',', '.')) : null })} aria-label={`Berat baris ${i + 1}`} /></td>
                                  <td className="p-1">
                                    <select className="input py-1.5" value={r.dose_mg ?? ''} onChange={(e) => setRow(it, i, { dose_mg: e.target.value ? Number(e.target.value) : null })} aria-label={`Dos baris ${i + 1}`}>
                                      <option value="">—</option>{DOSES.map((d) => <option key={d} value={d}>{d} mg</option>)}
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <button type="button" className="btn-primary mt-3" onClick={() => saveRows(it)}><Save className="h-4 w-4" aria-hidden /> Simpan {it.rows.filter((r) => r.on).length} lawatan</button>
                        </div>
                      ) : (
                        <>
                          <VisitFields f={it.form} set={(k, v) => patch(it.key, { form: { ...it.form, [k]: v } })} heightCm={patient.height_cm ?? it.reading.height_cm ?? null} compact={kind === 'bodyfat'} />
                          {existingDates.has(it.form.visit_date) && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">Lawatan bertarikh ini sudah ada – nilai baharu akan digabungkan ke lawatan tersebut.</p>}
                          <button type="button" className="btn-primary mt-3" onClick={() => saveSingle(it)}><Save className="h-4 w-4" aria-hidden /> Simpan lawatan</button>
                        </>
                      )}
                    </>
                  )}
                  {it.error && <p className="mt-3 flex gap-2 text-sm text-rose-600" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {it.error}</p>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
