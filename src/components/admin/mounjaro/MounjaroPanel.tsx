'use client';
/**
 * Program Pengurusan Berat Badan (Mounjaro / tirzepatide) – portal kakitangan sahaja.
 * Data pesakit dalam Supabase (RLS: kakitangan log masuk). Tidak dipaparkan di laman awam.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertTriangle, ChevronRight, Download, Loader2, Plus, Search, ShieldCheck } from 'lucide-react';
import { fmtDate, todayMY } from '../documents/doc-utils';
import { analyse, cohort, type WmPatient, type WmVisit } from './wm-analysis';
import { PatientModal, type PatientInput } from './forms';
import { PatientDetail } from './PatientDetail';

export function MounjaroPanel({ sb, canDelete }: { sb: SupabaseClient; canDelete: boolean }) {
  const [patients, setPatients] = useState<WmPatient[]>([]);
  const [visits, setVisits] = useState<WmVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'aktif' | 'semua'>('aktif');
  const [newOpen, setNewOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    const [p, v] = await Promise.all([
      sb.from('wm_patients').select('*').order('name'),
      sb.from('wm_visits').select('*').order('visit_date').limit(20000),
    ]);
    if (p.error || v.error) setErr((p.error || v.error)?.message || 'Ralat');
    else setErr(null);
    setPatients((p.data as WmPatient[]) || []);
    setVisits((v.data as WmVisit[]) || []);
    setLoading(false);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  const today = todayMY();
  const rows = useMemo(() => {
    const by = new Map<string, WmVisit[]>();
    visits.forEach((v) => by.set(v.patient_id, [...(by.get(v.patient_id) || []), v]));
    return patients.map((p) => ({ p, a: analyse(p, by.get(p.id) || [], today) }));
  }, [patients, visits, today]);
  const c = useMemo(() => cohort(rows), [rows]);

  const create = async (p: PatientInput) => {
    const { data, error } = await sb.from('wm_patients').insert(p).select('id').single();
    if (error) return error.message;
    await load();
    setSel(data.id);
    return null;
  };
  const doExport = async () => {
    setExporting(true);
    try { const { exportExcel } = await import('./wm-export'); await exportExcel(rows, visits); }
    catch (e) { setErr(`Eksport gagal: ${(e as Error).message}`); }
    finally { setExporting(false); }
  };

  const current = rows.find((r) => r.p.id === sel);
  if (current) {
    return <PatientDetail sb={sb} patient={current.p} visits={current.a.visits} canDelete={canDelete} onBack={() => setSel(null)} reload={load} />;
  }

  const shown = rows
    .filter((r) => status === 'semua' || r.p.status === 'aktif')
    .filter((r) => !q.trim() || `${r.p.name} ${r.p.ic || ''} ${r.p.phone || ''}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="card flex gap-3 p-5">
        <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" aria-hidden />
        <div className="text-sm">
          <p className="font-bold">Rekod & analisis pesakit program pengurusan berat badan (tirzepatide).</p>
          <p className="mt-1 text-muted">Data sulit pesakit – hanya untuk kakitangan log masuk. Ubat ini Racun Kumpulan B dan tidak boleh diiklankan kepada orang awam. Analisis automatik adalah untuk semakan doktor.</p>
        </div>
      </div>
      {err && <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200" role="alert">{err}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          ['Pesakit aktif', `${c.active}`, `${c.total} keseluruhan`],
          ['Purata turun berat', c.meanLostPct !== null ? `${c.meanLostPct}%` : '—', c.meanLostKg !== null ? `${c.meanLostKg} kg (≥2 bacaan)` : 'perlu ≥2 bacaan'],
          ['Capai ≥5%', c.pct5 !== null ? `${c.pct5}%` : '—', `daripada ${c.withTrend} pesakit`],
          ['Capai ≥10%', c.pct10 !== null ? `${c.pct10}%` : '—', ''],
          ['Capai ≥15%', c.pct15 !== null ? `${c.pct15}%` : '—', ''],
          ['Susulan tertunggak', `${c.overdue.length}`, '> 35 hari'],
        ].map(([l, v, s]) => (
          <div key={l} className="card p-4"><p className="text-xs text-muted">{l}</p><p className="text-2xl font-extrabold tabular-nums">{v}</p>{s && <p className="text-xs text-muted">{s}</p>}</div>
        ))}
      </div>

      {c.overdue.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
          <p className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4" aria-hidden /> Susulan tertunggak</p>
          <ul className="mt-1 list-disc pl-5">{c.overdue.map((x) => <li key={x.p.id}><button type="button" className="underline" onClick={() => setSel(x.p.id)}>{x.p.name}</button> – lawatan terakhir {x.a.lastDate ? fmtDate(x.a.lastDate) : '—'} ({x.a.daysSinceLast} hari)</li>)}</ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Cari pesakit</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className="input pl-9" placeholder="Cari nama / No. KP / telefon" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value as 'aktif' | 'semua')} aria-label="Tapis status">
          <option value="aktif">Aktif sahaja</option><option value="semua">Semua status</option>
        </select>
        <button type="button" className="btn-soft min-h-[48px]" onClick={doExport} disabled={exporting || !rows.length}>{exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} Eksport Excel</button>
        <button type="button" className="btn-primary min-h-[48px]" onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" aria-hidden /> Pesakit baharu</button>
      </div>

      {loading ? <p className="flex items-center gap-2 text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuatkan…</p> : shown.length === 0 ? (
        <p className="card p-8 text-center text-muted">{rows.length ? 'Tiada pesakit sepadan.' : 'Belum ada pesakit. Tekan "Pesakit baharu" untuk bermula.'}</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-3xl border border-line divide-[rgb(var(--line))]" aria-label="Senarai pesakit">
          {shown.map(({ p, a }) => {
            const warn = a.flags.filter((f) => f.level === 'perhatian').length;
            return (
              <li key={p.id}>
                <button type="button" onClick={() => setSel(p.id)} className="flex w-full items-center gap-3 bg-[rgb(var(--surface))] p-4 text-left hover:bg-brand-50/60 dark:hover:bg-brand-950/60">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{p.name}{p.status !== 'aktif' && <span className="ml-2 text-xs font-normal text-muted">({p.status})</span>}</span>
                    <span className="block text-sm text-muted">
                      {a.startWeight !== null ? `${a.startWeight} → ${a.currentWeight} kg` : 'Tiada bacaan berat'}
                      {a.lostPct !== null && <> · <b className={a.lostPct >= 5 ? 'text-emerald-700 dark:text-emerald-300' : ''}>{a.lostPct > 0 ? '−' : '+'}{Math.abs(a.lostPct)}%</b></>}
                      {a.doseNow !== null && ` · ${a.doseNow} mg`}
                      {a.lastDate && ` · terakhir ${fmtDate(a.lastDate)}`}
                    </span>
                  </span>
                  {warn > 0 && <span className="chip shrink-0 bg-amber-100 px-2 py-0.5 text-xs text-amber-900 dark:bg-amber-900 dark:text-amber-100"><AlertTriangle className="h-3.5 w-3.5" aria-hidden /> {warn}<span className="sr-only"> perkara perlu perhatian</span></span>}
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {newOpen && <PatientModal initial={null} onSave={create} onClose={() => setNewOpen(false)} />}
    </div>
  );
}
