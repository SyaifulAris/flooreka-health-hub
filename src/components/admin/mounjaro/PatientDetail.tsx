'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertTriangle, ArrowLeft, CheckCircle2, FileText, Image as ImageIcon, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { ageText, fmtDate, todayMY } from '../documents/doc-utils';
import { analyse, bmiOf, SIDE_LABEL, type WmPatient, type WmVisit } from './wm-analysis';
import { PatientModal, VisitModal, type PatientInput, type VisitInput } from './forms';
import { ScanPanel } from './ScanPanel';
import { TrendChart } from './TrendChart';

type WmFile = { id: string; kind: 'fup' | 'bodyfat' | 'lain'; path: string; file_name: string | null; mime: string | null; created_at: string; visit_id: string | null };
const KIND: Record<WmFile['kind'], string> = { fup: 'Susulan (FUP)', bodyfat: 'Body fat analysis', lain: 'Lain-lain' };
const STATUS: Record<WmPatient['status'], string> = { aktif: 'Aktif', berhenti: 'Berhenti', tamat: 'Tamat program' };

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function PatientDetail({ sb, patient, visits, canDelete, onBack, reload }: {
  sb: SupabaseClient; patient: WmPatient; visits: WmVisit[]; canDelete: boolean; onBack: () => void; reload: () => Promise<void> | void;
}) {
  const a = useMemo(() => analyse(patient, visits, todayMY()), [patient, visits]);
  const [files, setFiles] = useState<(WmFile & { url?: string })[]>([]);
  const [editP, setEditP] = useState(false);
  const [visitModal, setVisitModal] = useState<{ v: WmVisit | null } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const loadFiles = useCallback(async () => {
    const { data } = await sb.from('wm_files').select('id,kind,path,file_name,mime,created_at,visit_id').eq('patient_id', patient.id).order('created_at', { ascending: false });
    const list = (data as WmFile[]) || [];
    if (!list.length) { setFiles([]); return; }
    const { data: signed } = await sb.storage.from('wm-files').createSignedUrls(list.map((f) => f.path), 3600);
    setFiles(list.map((f) => ({ ...f, url: signed?.find((s) => s.path === f.path)?.signedUrl ?? undefined })));
  }, [sb, patient.id]);
  useEffect(() => { loadFiles(); }, [loadFiles, visits.length]);

  const savePatient = async (p: PatientInput) => {
    const { error } = await sb.from('wm_patients').update(p).eq('id', patient.id);
    if (error) return error.message;
    await reload();
    return null;
  };
  const saveVisit = (existing: WmVisit | null) => async (v: VisitInput) => {
    const q = existing ? sb.from('wm_visits').update(v).eq('id', existing.id) : sb.from('wm_visits').insert({ ...v, patient_id: patient.id, source: 'manual' });
    const { error } = await q;
    if (error) return /duplicate|unique/i.test(error.message) ? 'Lawatan bertarikh ini sudah ada.' : error.message;
    await reload();
    return null;
  };
  const delVisit = async (v: WmVisit) => {
    if (!window.confirm(`Padam lawatan ${fmtDate(v.visit_date)}?`)) return;
    const { error } = await sb.from('wm_visits').delete().eq('id', v.id);
    setMsg(error ? (/row-level/i.test(error.message) ? 'Hanya admin boleh memadam.' : error.message) : null);
    await reload();
  };
  const delFile = async (f: WmFile) => {
    if (!window.confirm(`Padam fail ${f.file_name || ''}?`)) return;
    const { error } = await sb.from('wm_files').delete().eq('id', f.id);
    if (error) { setMsg(/row-level/i.test(error.message) ? 'Hanya admin boleh memadam.' : error.message); return; }
    await sb.storage.from('wm-files').remove([f.path]);
    loadFiles();
  };
  const delPatient = async () => {
    if (!window.confirm(`Padam ${patient.name} dan SEMUA rekod & fail berkaitan? Tindakan ini tidak boleh dibatalkan.`)) return;
    const { data } = await sb.from('wm_files').select('path').eq('patient_id', patient.id);
    const paths = ((data as { path: string }[]) || []).map((x) => x.path);
    const { error } = await sb.from('wm_patients').delete().eq('id', patient.id);
    if (error) { setMsg(/row-level/i.test(error.message) ? 'Hanya admin boleh memadam.' : error.message); return; }
    if (paths.length) await sb.storage.from('wm-files').remove(paths);
    await reload();
    onBack();
  };

  const weightPts = a.weighed.map((v) => ({ date: v.visit_date, value: v.weight_kg as number }));
  const fatPts = a.visits.filter((v) => v.body_fat_pct).map((v) => ({ date: v.visit_date, value: v.body_fat_pct as number }));
  const doseMarks = [
    ...(a.visits.find((v) => v.dose_mg) ? [{ date: a.visits.find((v) => v.dose_mg)!.visit_date, text: `${a.visits.find((v) => v.dose_mg)!.dose_mg} mg` }] : []),
    ...a.escalations.map((e) => ({ date: e.date, text: `${e.to} mg` })),
  ].filter((m) => weightPts.length && m.date >= weightPts[0].date);
  const age = patient.dob ? ageText(patient.dob, todayMY(), 'ms') : '';
  const FlagIcon = { baik: CheckCircle2, perhatian: AlertTriangle, info: Info };
  const flagCls = { baik: 'text-emerald-700 dark:text-emerald-300', perhatian: 'text-amber-700 dark:text-amber-300', info: 'text-brand-700 dark:text-brand-300' };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost min-h-[44px] px-3 py-2" onClick={onBack}><ArrowLeft className="h-5 w-5" aria-hidden /> Senarai pesakit</button>
        <div className="mr-auto" />
        <button type="button" className="btn-soft min-h-[44px] px-3 py-2 text-sm" onClick={() => setEditP(true)}><Pencil className="h-4 w-4" aria-hidden /> Kemas kini pesakit</button>
        {canDelete && <button type="button" className="btn-ghost min-h-[44px] px-3 py-2 text-sm text-rose-600" onClick={delPatient}><Trash2 className="h-4 w-4" aria-hidden /> Padam</button>}
      </div>

      <div className="card p-5">
        <h2 className="text-2xl">{patient.name}</h2>
        <p className="mt-1 text-sm text-muted">
          {[STATUS[patient.status], patient.sex === 'L' ? 'Lelaki' : patient.sex === 'P' ? 'Perempuan' : '', age, patient.height_cm ? `${patient.height_cm} cm` : 'tinggi belum diisi', patient.start_date ? `mula ${fmtDate(patient.start_date)}` : '', patient.phone || ''].filter(Boolean).join(' · ')}
        </p>
        {patient.notes && <p className="mt-2 whitespace-pre-wrap text-sm">{patient.notes}</p>}
      </div>
      {msg && <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200" role="alert">{msg}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Berat awal → kini" value={a.currentWeight !== null ? `${a.currentWeight} kg` : '—'} sub={a.startWeight !== null ? `awal ${a.startWeight} kg` : undefined} />
        <Stat label="Perubahan" value={a.lostKg !== null ? `${a.lostKg > 0 ? '−' : '+'}${Math.abs(a.lostKg)} kg` : '—'} sub={a.lostPct !== null ? `${a.lostPct > 0 ? '−' : '+'}${Math.abs(a.lostPct)}% berat badan` : undefined} />
        <Stat label="Tempoh" value={a.weeks !== null ? `${a.weeks} mgg` : '—'} sub={`${a.visits.length} lawatan`} />
        <Stat label="BMI kini" value={a.bmiNow !== null ? String(a.bmiNow) : '—'} sub={a.bmiStart !== null ? `awal ${a.bmiStart}` : 'isi tinggi untuk BMI'} />
        <Stat label="Lemak badan" value={a.fatNow ?? a.fatStart ? `${a.fatNow ?? a.fatStart}%` : '—'} sub={a.fatStart !== null && a.fatNow !== null ? `awal ${a.fatStart}%` : undefined} />
        <Stat label="Dos semasa" value={a.doseNow !== null ? `${a.doseNow} mg` : '—'} sub={a.daysSinceLast !== null ? `lawatan ${a.daysSinceLast} hari lalu` : undefined} />
      </div>

      <section className="card p-5" aria-labelledby="an-h">
        <h3 id="an-h" className="text-xl">Analisis automatik</h3>
        <p className="mt-1 text-xs text-muted">Ringkasan berasaskan peraturan untuk semakan doktor – bukan arahan rawatan.</p>
        <ul className="mt-3 space-y-2">
          {a.flags.map((f, i) => {
            const I = FlagIcon[f.level];
            return <li key={i} className="flex gap-2 text-sm"><I className={`mt-0.5 h-4 w-4 shrink-0 ${flagCls[f.level]}`} aria-hidden /><span><span className="sr-only">{f.level}: </span>{f.text}</span></li>;
          })}
        </ul>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5" aria-labelledby="g1-h"><h3 id="g1-h" className="mb-3 text-lg">Berat badan (kg)</h3><TrendChart points={weightPts} unit="kg" label="Berat badan" target={patient.target_weight_kg} marks={doseMarks} /></section>
        <section className="card p-5" aria-labelledby="g2-h"><h3 id="g2-h" className="mb-3 text-lg">Lemak badan (%)</h3><TrendChart points={fatPts} unit="%" label="Lemak badan" color="#c2410c" /></section>
      </div>

      <section className="card p-5" aria-labelledby="lw-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 id="lw-h" className="text-xl">Lawatan susulan</h3>
          <button type="button" className="btn-primary min-h-[44px] px-4 py-2 text-sm" onClick={() => setVisitModal({ v: null })}><Plus className="h-4 w-4" aria-hidden /> Tambah lawatan</button>
        </div>
        {a.visits.length === 0 ? <p className="text-sm text-muted">Belum ada lawatan. Tambah secara manual atau imbas gambar/PDF di bawah.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b border-line text-left text-muted">
                <th className="p-2">Tarikh</th><th className="p-2">Berat</th><th className="p-2">BMI</th><th className="p-2">Dos</th><th className="p-2">Lemak %</th><th className="p-2">Otot (kg)</th><th className="p-2">Viseral</th><th className="p-2">Kesan sampingan</th><th className="p-2"><span className="sr-only">Tindakan</span></th>
              </tr></thead>
              <tbody>
                {[...a.visits].reverse().map((v) => (
                  <tr key={v.id} className="border-b border-line last:border-0">
                    <td className="p-2 font-semibold">{fmtDate(v.visit_date)}{v.source !== 'manual' && <span className="ml-1 text-xs font-normal text-muted">({v.source === 'ocr' ? 'imbas' : 'import'})</span>}</td>
                    <td className="p-2 tabular-nums">{v.weight_kg ?? '—'}</td>
                    <td className="p-2 tabular-nums">{bmiOf(v.weight_kg, patient.height_cm) ?? '—'}</td>
                    <td className="p-2">{v.dose_mg ? `${v.dose_mg} mg` : '—'}</td>
                    <td className="p-2 tabular-nums">{v.body_fat_pct ?? '—'}</td>
                    <td className="p-2 tabular-nums">{v.muscle_mass_kg ?? '—'}</td>
                    <td className="p-2 tabular-nums">{v.visceral_fat ?? '—'}</td>
                    <td className="p-2">{(v.side_effects || []).map((s) => SIDE_LABEL[s] || s).join(', ') || '—'}{v.missed_doses ? ` · ${v.missed_doses} dos tertinggal` : ''}</td>
                    <td className="whitespace-nowrap p-2 text-right">
                      <button type="button" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-brand-50 dark:hover:bg-brand-950" style={{ display: 'inline-grid' }} onClick={() => setVisitModal({ v })} aria-label={`Ubah lawatan ${fmtDate(v.visit_date)}`}><Pencil className="h-4 w-4" aria-hidden /></button>
                      {canDelete && <button type="button" className="grid h-9 w-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" style={{ display: 'inline-grid' }} onClick={() => delVisit(v)} aria-label={`Padam lawatan ${fmtDate(v.visit_date)}`}><Trash2 className="h-4 w-4" aria-hidden /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ScanPanel sb={sb} patient={patient} visits={visits} onSaved={() => { reload(); loadFiles(); }} />

      <section className="card p-5" aria-labelledby="fl-h">
        <h3 id="fl-h" className="text-xl">Fail tersimpan</h3>
        <p className="mt-1 text-xs text-muted">Disimpan dalam storan peribadi klinik; pautan dibuka sementara (1 jam) untuk kakitangan sahaja.</p>
        {files.length === 0 ? <p className="mt-3 text-sm text-muted">Tiada fail.</p> : (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {files.map((f) => (
              <li key={f.id} className="overflow-hidden rounded-2xl border border-line">
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="block" aria-label={`Buka ${f.file_name || 'fail'}`}>
                  {f.mime?.startsWith('image/') && f.url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={f.url} alt="" className="h-32 w-full bg-white object-cover" />
                    : <span className="grid h-32 place-items-center bg-ink-100 dark:bg-ink-900">{f.mime === 'application/pdf' ? <FileText className="h-10 w-10 text-muted" aria-hidden /> : <ImageIcon className="h-10 w-10 text-muted" aria-hidden />}</span>}
                </a>
                <div className="flex items-start justify-between gap-1 p-2 text-xs">
                  <span className="min-w-0"><span className="block font-semibold">{KIND[f.kind]}</span><span className="block truncate text-muted">{fmtDate(f.created_at.slice(0, 10))} · {f.file_name}</span></span>
                  {canDelete && <button type="button" className="shrink-0 rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => delFile(f)} aria-label={`Padam fail ${f.file_name || ''}`}><Trash2 className="h-4 w-4" aria-hidden /></button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editP && <PatientModal initial={patient} onSave={savePatient} onClose={() => setEditP(false)} />}
      {visitModal && (
        <VisitModal title={visitModal.v ? `Ubah lawatan ${fmtDate(visitModal.v.visit_date)}` : 'Tambah lawatan'} initial={visitModal.v} heightCm={patient.height_cm}
          onSave={saveVisit(visitModal.v)} onClose={() => setVisitModal(null)} />
      )}
    </div>
  );
}
