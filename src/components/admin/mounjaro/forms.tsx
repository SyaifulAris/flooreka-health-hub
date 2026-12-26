'use client';
/** Borang pesakit & lawatan Program Mounjaro. */
import { useState } from 'react';
import { AlertCircle, Loader2, Save, X } from 'lucide-react';
import { parseMyKad, todayMY } from '../documents/doc-utils';
import { DOSES, SIDE_EFFECTS, bmiCategory, bmiOf, type WmPatient, type WmVisit } from './wm-analysis';

export type VisitInput = Omit<WmVisit, 'id' | 'patient_id' | 'source'>;
type F = Record<string, string>;

export const NUM_FIELDS: { key: keyof VisitInput; label: string; unit: string; min: number; max: number; int?: boolean; group: 'asas' | 'komposisi' | 'klinikal' }[] = [
  { key: 'weight_kg', label: 'Berat', unit: 'kg', min: 20, max: 400, group: 'asas' },
  { key: 'body_fat_pct', label: 'Lemak badan', unit: '%', min: 1, max: 80, group: 'komposisi' },
  { key: 'fat_mass_kg', label: 'Jisim lemak', unit: 'kg', min: 1, max: 300, group: 'komposisi' },
  { key: 'muscle_mass_kg', label: 'Jisim otot', unit: 'kg', min: 5, max: 150, group: 'komposisi' },
  { key: 'visceral_fat', label: 'Lemak viseral', unit: 'tahap', min: 1, max: 60, group: 'komposisi' },
  { key: 'body_water_pct', label: 'Air badan', unit: '%', min: 10, max: 90, group: 'komposisi' },
  { key: 'bmr_kcal', label: 'BMR', unit: 'kcal', min: 500, max: 5000, int: true, group: 'komposisi' },
  { key: 'metabolic_age', label: 'Umur metabolik', unit: 'thn', min: 10, max: 100, int: true, group: 'komposisi' },
  { key: 'waist_cm', label: 'Lilitan pinggang', unit: 'cm', min: 40, max: 250, group: 'klinikal' },
  { key: 'sbp', label: 'Sistolik', unit: 'mmHg', min: 60, max: 260, int: true, group: 'klinikal' },
  { key: 'dbp', label: 'Diastolik', unit: 'mmHg', min: 30, max: 160, int: true, group: 'klinikal' },
];

export function visitToForm(v: Partial<VisitInput> | null): F {
  const f: F = { visit_date: v?.visit_date || todayMY(), dose_mg: v?.dose_mg != null ? String(v.dose_mg) : '', missed_doses: v?.missed_doses != null ? String(v.missed_doses) : '', notes: v?.notes || '', side_effects: (v?.side_effects || []).join('|') };
  NUM_FIELDS.forEach((n) => { const x = v?.[n.key]; f[n.key] = x != null ? String(x) : ''; });
  return f;
}
/** Borang → data lawatan. Pulangkan ralat jika ada nilai di luar julat. */
export function formToVisit(f: F): { data?: VisitInput; error?: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.visit_date || '')) return { error: 'Sila masukkan tarikh lawatan.' };
  const out: Record<string, unknown> = { visit_date: f.visit_date };
  for (const n of NUM_FIELDS) {
    const raw = (f[n.key] || '').trim().replace(',', '.');
    if (!raw) { out[n.key] = null; continue; }
    const x = Number(raw);
    if (!Number.isFinite(x) || x < n.min || x > n.max) return { error: `${n.label}: nilai mesti antara ${n.min} dan ${n.max} ${n.unit}.` };
    out[n.key] = n.int ? Math.round(x) : Math.round(x * 10) / 10;
  }
  out.dose_mg = f.dose_mg ? Number(f.dose_mg) : null;
  const md = (f.missed_doses || '').trim();
  if (md && !(Number(md) >= 0 && Number(md) <= 10)) return { error: 'Dos tertinggal: 0 hingga 10.' };
  out.missed_doses = md ? Math.round(Number(md)) : null;
  out.side_effects = (f.side_effects || '').split('|').filter(Boolean);
  out.notes = (f.notes || '').trim() || null;
  if (!Object.entries(out).some(([k, v]) => k !== 'visit_date' && k !== 'side_effects' && v !== null) && !(out.side_effects as string[]).length) {
    return { error: 'Masukkan sekurang-kurangnya satu nilai (cth berat atau dos).' };
  }
  return { data: out as VisitInput };
}

function Num({ f, set, k, label, unit }: { f: F; set: (k: string, v: string) => void; k: string; label: string; unit: string }) {
  const id = `wm-${k}`;
  return (
    <label htmlFor={id} className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <input id={id} className="input pr-14" inputMode="decimal" autoComplete="off" maxLength={8} value={f[k] || ''} onChange={(e) => set(k, e.target.value)} />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{unit}</span>
      </span>
    </label>
  );
}

/** Medan lawatan (tanpa butang) – digunakan dalam modal & semakan imbasan. */
export function VisitFields({ f, set, heightCm, compact }: { f: F; set: (k: string, v: string) => void; heightCm: number | null; compact?: boolean }) {
  const sel = (f.side_effects || '').split('|').filter(Boolean);
  const b = bmiOf(Number(f.weight_kg) || null, heightCm);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="block" htmlFor="wm-date"><span className="label">Tarikh lawatan *</span><input id="wm-date" type="date" className="input" value={f.visit_date || ''} onChange={(e) => set('visit_date', e.target.value)} /></label>
        <Num f={f} set={set} k="weight_kg" label="Berat" unit="kg" />
        <label className="block" htmlFor="wm-dose"><span className="label">Dos mingguan</span>
          <select id="wm-dose" className="input" value={f.dose_mg || ''} onChange={(e) => set('dose_mg', e.target.value)}>
            <option value="">—</option>
            {DOSES.map((d) => <option key={d} value={String(d)}>{d} mg</option>)}
          </select>
        </label>
      </div>
      {b !== null && <p className="text-sm">BMI: <b>{b} kg/m²</b> ({bmiCategory(b)})</p>}
      <fieldset>
        <legend className="mb-2 text-sm font-extrabold uppercase tracking-wide text-brand-700 dark:text-brand-300">Komposisi badan (body fat analysis)</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {NUM_FIELDS.filter((n) => n.group === 'komposisi').map((n) => <Num key={n.key} f={f} set={set} k={n.key} label={n.label} unit={n.unit} />)}
        </div>
      </fieldset>
      {!compact && (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-extrabold uppercase tracking-wide text-brand-700 dark:text-brand-300">Klinikal</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {NUM_FIELDS.filter((n) => n.group === 'klinikal').map((n) => <Num key={n.key} f={f} set={set} k={n.key} label={n.label} unit={n.unit} />)}
              <Num f={f} set={set} k="missed_doses" label="Dos tertinggal" unit="kali" />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-extrabold uppercase tracking-wide text-brand-700 dark:text-brand-300">Kesan sampingan</legend>
            <div className="flex flex-wrap gap-1.5">
              {SIDE_EFFECTS.map(([k, l]) => {
                const on = sel.includes(k);
                return (
                  <label key={k} className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm ${on ? 'border-amber-500 bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100' : 'border-line'}`}>
                    <input type="checkbox" className="h-4 w-4 accent-amber-600" checked={on} onChange={() => set('side_effects', (on ? sel.filter((x) => x !== k) : [...sel, k]).join('|'))} /> {l}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <label className="block" htmlFor="wm-notes"><span className="label">Catatan</span><textarea id="wm-notes" className="input min-h-0" rows={2} maxLength={1000} value={f.notes || ''} onChange={(e) => set('notes', e.target.value)} /></label>
        </>
      )}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-ink-950/50 p-2 backdrop-blur-sm sm:place-items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="wm-modal-h"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <div className={`card max-h-[92vh] w-full overflow-y-auto p-5 ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 id="wm-modal-h" className="text-xl">{title}</h3>
          <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950" onClick={onClose} aria-label="Tutup"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function VisitModal({ title, initial, heightCm, onSave, onClose }: { title: string; initial: Partial<VisitInput> | null; heightCm: number | null; onSave: (v: VisitInput) => Promise<string | null>; onClose: () => void }) {
  const [f, setF] = useState<F>(() => visitToForm(initial));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = formToVisit(f);
    if (r.error) { setErr(r.error); return; }
    setBusy(true);
    const e2 = await onSave(r.data as VisitInput);
    setBusy(false);
    if (e2) setErr(e2); else onClose();
  };
  return (
    <Modal title={title} onClose={onClose} wide>
      <form onSubmit={save}>
        <VisitFields f={f} set={set} heightCm={heightCm} />
        {err && <p className="mt-4 flex gap-2 text-sm text-rose-600" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {err}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Simpan lawatan</button>
        </div>
      </form>
    </Modal>
  );
}

export type PatientInput = Omit<WmPatient, 'id' | 'created_at'>;
export function PatientModal({ initial, onSave, onClose }: { initial: WmPatient | null; onSave: (p: PatientInput) => Promise<string | null>; onClose: () => void }) {
  const [f, setF] = useState<F>(() => ({
    name: initial?.name || '', ic: initial?.ic || '', phone: initial?.phone || '', sex: initial?.sex || '', dob: initial?.dob || '',
    height_cm: initial?.height_cm != null ? String(initial.height_cm) : '', start_date: initial?.start_date || todayMY(),
    target_weight_kg: initial?.target_weight_kg != null ? String(initial.target_weight_kg) : '', status: initial?.status || 'aktif', notes: initial?.notes || '',
  }));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF((p) => {
    const n = { ...p, [k]: v };
    if (k === 'ic') { const m = parseMyKad(v); if (m) { if (!p.dob) n.dob = m.dob; if (!p.sex) n.sex = m.sex === 'M' ? 'L' : 'P'; } }
    return n;
  });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) { setErr('Sila masukkan nama pesakit.'); return; }
    const h = f.height_cm.trim() ? Number(f.height_cm.replace(',', '.')) : null;
    if (h !== null && !(h >= 80 && h <= 250)) { setErr('Tinggi mesti antara 80 dan 250 cm.'); return; }
    const tw = f.target_weight_kg.trim() ? Number(f.target_weight_kg.replace(',', '.')) : null;
    if (tw !== null && !(tw >= 20 && tw <= 400)) { setErr('Berat sasaran mesti antara 20 dan 400 kg.'); return; }
    setBusy(true);
    const e2 = await onSave({
      name: f.name.trim(), ic: f.ic.trim() || null, phone: f.phone.trim() || null, sex: (f.sex || null) as WmPatient['sex'], dob: f.dob || null,
      height_cm: h, start_date: f.start_date || null, target_weight_kg: tw, status: f.status as WmPatient['status'], notes: f.notes.trim() || null,
    });
    setBusy(false);
    if (e2) setErr(e2); else onClose();
  };
  const inp = (k: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, span = false) => (
    <label className={`block ${span ? 'sm:col-span-2' : ''}`} htmlFor={`wp-${k}`}><span className="label">{label}</span><input id={`wp-${k}`} className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} {...props} /></label>
  );
  return (
    <Modal title={initial ? 'Kemas kini pesakit' : 'Pesakit baharu'} onClose={onClose}>
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
        {inp('name', 'Nama penuh *', { maxLength: 120, required: true }, true)}
        {inp('ic', 'No. KP (pilihan)', { maxLength: 30, autoComplete: 'off' })}
        {inp('phone', 'No. telefon (pilihan)', { maxLength: 30, inputMode: 'tel', autoComplete: 'off' })}
        <label className="block" htmlFor="wp-sex"><span className="label">Jantina</span>
          <select id="wp-sex" className="input" value={f.sex} onChange={(e) => set('sex', e.target.value)}><option value="">—</option><option value="L">Lelaki</option><option value="P">Perempuan</option></select>
        </label>
        {inp('dob', 'Tarikh lahir', { type: 'date' })}
        {inp('height_cm', 'Tinggi (cm)', { inputMode: 'decimal', maxLength: 6 })}
        {inp('target_weight_kg', 'Berat sasaran (kg, pilihan)', { inputMode: 'decimal', maxLength: 6 })}
        {inp('start_date', 'Tarikh mula program', { type: 'date' })}
        <label className="block" htmlFor="wp-status"><span className="label">Status</span>
          <select id="wp-status" className="input" value={f.status} onChange={(e) => set('status', e.target.value)}><option value="aktif">Aktif</option><option value="berhenti">Berhenti</option><option value="tamat">Tamat program</option></select>
        </label>
        <label className="block sm:col-span-2" htmlFor="wp-notes"><span className="label">Catatan (cth komorbiditi, ubat lain)</span><textarea id="wp-notes" className="input min-h-0" rows={2} maxLength={2000} value={f.notes} onChange={(e) => set('notes', e.target.value)} /></label>
        {err && <p className="flex gap-2 text-sm text-rose-600 sm:col-span-2" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {err}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Simpan</button>
        </div>
      </form>
    </Modal>
  );
}
