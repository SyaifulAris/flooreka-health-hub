'use client';
/**
 * Dokumen Klinik – senarai templat, doktor penandatangan & kepala surat.
 * Hanya untuk kakitangan log masuk (superadmin, admin, pendaftar, anggota klinikal).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, ChevronRight, Loader2, Plus, Save, ShieldCheck, Stethoscope, Trash2, Building2 } from 'lucide-react';
import { DEFAULT_SETTINGS, TEMPLATES, type DocSettings, type DocTemplate } from './templates';
import { DocumentEditor, type DocDoctor } from './DocumentEditor';

type Msg = { ok: boolean; text: string } | null;
const Note = ({ m }: { m: Msg }) =>
  m ? (
    <p className={`flex gap-2 rounded-2xl p-3 text-sm ${m.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'}`} role="status">
      {m.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />} {m.text}
    </p>
  ) : null;

/* ---------------------------- Doktor penandatangan ---------------------------- */
function DoctorsAdmin({ sb, doctors, reload }: { sb: SupabaseClient; doctors: DocDoctor[]; reload: () => void }) {
  const [name, setName] = useState('');
  const [mmc, setMmc] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Record<string, { name: string; mmc_no: string }>>({});
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) { setMsg({ ok: false, text: 'Sila masukkan nama doktor.' }); return; }
    setBusy(true);
    const { error } = await sb.from('document_doctors').insert({ name: name.trim(), mmc_no: mmc.trim() || null, sort: doctors.length + 1 });
    setBusy(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Doktor ditambah.' });
    if (!error) { setName(''); setMmc(''); reload(); }
  };
  const save = async (d: DocDoctor) => {
    const e = edit[d.id];
    if (!e) return;
    const { error } = await sb.from('document_doctors').update({ name: e.name.trim(), mmc_no: e.mmc_no.trim() || null }).eq('id', d.id);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Maklumat doktor dikemas kini.' });
    if (!error) { setEdit(({ [d.id]: _, ...rest }) => rest); reload(); }
  };
  const toggle = async (d: DocDoctor) => {
    const { error } = await sb.from('document_doctors').update({ active: !d.active }).eq('id', d.id);
    if (error) setMsg({ ok: false, text: error.message });
    reload();
  };
  const del = async (d: DocDoctor) => {
    if (!window.confirm(`Buang ${d.name} daripada senarai doktor dokumen?`)) return;
    const { error } = await sb.from('document_doctors').delete().eq('id', d.id);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Doktor dibuang.' });
    reload();
  };
  return (
    <div className="card p-6">
      <h2 className="flex items-center gap-2 text-xl"><Stethoscope className="h-5 w-5 text-brand-600" aria-hidden /> Doktor penandatangan</h2>
      <p className="mt-1 text-sm text-muted">Nama &amp; No. MMC yang boleh dipilih dalam dokumen. Hanya kelihatan kepada kakitangan log masuk (tidak dipaparkan di laman awam).</p>
      <ul className="mt-4 space-y-2">
        {doctors.map((d) => {
          const e = edit[d.id];
          return (
            <li key={d.id} className="flex flex-col gap-2 rounded-2xl border border-line p-3 sm:flex-row sm:items-center">
              {e ? (
                <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_8rem]">
                  <input className="input" aria-label="Nama doktor" maxLength={120} value={e.name} onChange={(ev) => setEdit({ ...edit, [d.id]: { ...e, name: ev.target.value } })} />
                  <input className="input" aria-label="No. MMC" maxLength={40} value={e.mmc_no} onChange={(ev) => setEdit({ ...edit, [d.id]: { ...e, mmc_no: ev.target.value } })} />
                </div>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${d.active ? '' : 'text-muted line-through'}`}>{d.name}</p>
                  <p className="text-sm text-muted">{d.mmc_no ? `MMC ${d.mmc_no}` : 'Tiada No. MMC'}{!d.active && ' · tidak aktif'}</p>
                </div>
              )}
              <div className="flex shrink-0 flex-wrap gap-2">
                {e ? (
                  <>
                    <button type="button" className="btn-primary min-h-[40px] px-3 py-2 text-sm" onClick={() => save(d)}><Save className="h-4 w-4" aria-hidden /> Simpan</button>
                    <button type="button" className="btn-ghost min-h-[40px] px-3 py-2 text-sm" onClick={() => setEdit(({ [d.id]: _, ...rest }) => rest)}>Batal</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn-ghost min-h-[40px] px-3 py-2 text-sm" onClick={() => setEdit({ ...edit, [d.id]: { name: d.name, mmc_no: d.mmc_no || '' } })}>Ubah</button>
                    <button type="button" className="btn-ghost min-h-[40px] px-3 py-2 text-sm" onClick={() => toggle(d)}>{d.active ? 'Nyahaktif' : 'Aktifkan'}</button>
                    <button type="button" className="btn-ghost min-h-[40px] px-3 py-2 text-sm text-rose-600" onClick={() => del(d)} aria-label={`Buang ${d.name}`}><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </>
                )}
              </div>
            </li>
          );
        })}
        {!doctors.length && <li className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">Belum ada doktor. Tambah di bawah.</li>}
      </ul>
      <form onSubmit={add} className="mt-4 grid gap-2 sm:grid-cols-[1fr_9rem_auto] sm:items-end">
        <label className="block"><span className="label">Nama doktor</span><input className="input" maxLength={120} placeholder="DR. NAMA PENUH" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block"><span className="label">No. MMC</span><input className="input" maxLength={40} value={mmc} onChange={(e) => setMmc(e.target.value)} /></label>
        <button className="btn-soft min-h-[48px]" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />} Tambah</button>
      </form>
      <div className="mt-3"><Note m={msg} /></div>
    </div>
  );
}

/* ------------------------------- Kepala surat ------------------------------- */
function LetterheadAdmin({ sb, settings, reload }: { sb: SupabaseClient; settings: DocSettings; reload: () => void }) {
  const [f, setF] = useState<DocSettings>(settings);
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setF(settings), [settings]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.clinic_name.trim() || !f.address.trim()) { setMsg({ ok: false, text: 'Nama klinik dan alamat diperlukan.' }); return; }
    setBusy(true);
    const { error } = await sb.from('document_settings').update({ clinic_name: f.clinic_name.trim(), address: f.address.trim(), phone: f.phone?.trim() || null, email: f.email?.trim() || null }).eq('id', 1);
    setBusy(false);
    setMsg(error ? { ok: false, text: /row-level/i.test(error.message) ? 'Hanya pendaftar, admin atau superadmin boleh mengubah kepala surat.' : error.message } : { ok: true, text: 'Kepala surat dikemas kini untuk semua dokumen.' });
    if (!error) reload();
  };
  return (
    <form onSubmit={save} className="card p-6">
      <h2 className="flex items-center gap-2 text-xl"><Building2 className="h-5 w-5 text-brand-600" aria-hidden /> Kepala surat</h2>
      <p className="mt-1 text-sm text-muted">Dipaparkan di bahagian atas semua dokumen, di sebelah logo rasmi Poliklinik Flooreka.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="label">Nama klinik</span><input className="input" maxLength={120} value={f.clinic_name} onChange={(e) => setF({ ...f, clinic_name: e.target.value })} /></label>
        <label className="block sm:col-span-2"><span className="label">Alamat</span><input className="input" maxLength={250} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>
        <label className="block"><span className="label">No. telefon</span><input className="input" maxLength={80} value={f.phone || ''} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
        <label className="block"><span className="label">Emel</span><input className="input" maxLength={120} value={f.email || ''} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      </div>
      <button className="btn-primary mt-4" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Simpan kepala surat</button>
      <div className="mt-3"><Note m={msg} /></div>
    </form>
  );
}

/* --------------------------------- Panel --------------------------------- */
export function DocumentsPanel({ sb, canManage }: { sb: SupabaseClient; canManage: boolean }) {
  const [doctors, setDoctors] = useState<DocDoctor[]>([]);
  const [settings, setSettings] = useState<DocSettings>(DEFAULT_SETTINGS);
  const [open, setOpen] = useState<DocTemplate | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const lastBtn = useRef<HTMLButtonElement | null>(null);
  const load = useCallback(() => {
    sb.from('document_doctors').select('id,name,mmc_no,active').order('sort').order('name').then(({ data, error }) => {
      if (error) setLoadErr(true);
      setDoctors((data as DocDoctor[]) || []);
    });
    sb.from('document_settings').select('clinic_name,address,phone,email').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setSettings({ ...DEFAULT_SETTINGS, ...(data as DocSettings) });
    });
  }, [sb]);
  useEffect(load, [load]);

  const close = () => { setOpen(null); setTimeout(() => lastBtn.current?.focus(), 0); };

  return (
    <div className="space-y-6">
      <div className="card flex gap-3 p-5">
        <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" aria-hidden />
        <div className="text-sm">
          <p className="font-bold">Isi → semak pratonton → cetak, simpan PDF atau kongsi melalui WhatsApp.</p>
          <p className="mt-1 text-muted">Maklumat pesakit diproses dalam pelayar ini sahaja dan <strong>tidak disimpan</strong> di pelayan. Ia hilang apabila dokumen ditutup, jadi cetak atau kongsi dahulu. Gunakan peranti klinik dan log keluar selepas digunakan.</p>
        </div>
      </div>
      {loadErr && <Note m={{ ok: false, text: 'Senarai doktor tidak dapat dimuatkan. Anda masih boleh menaip nama doktor secara manual.' }} />}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Templat dokumen">
        {TEMPLATES.map((tpl) => (
          <li key={tpl.id}>
            <button
              type="button"
              className="card card-hover flex h-full w-full items-start gap-3 p-4 text-left"
              onClick={(e) => { lastBtn.current = e.currentTarget; setOpen(tpl); }}
            >
              <span className="icon-tile shrink-0 bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-100"><tpl.icon className="h-6 w-6" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{tpl.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{tpl.desc}</span>
                <span className="chip mt-2 bg-ink-100 px-2 py-0 text-xs dark:bg-ink-800">{tpl.lang === 'ms' ? 'Bahasa Melayu' : 'English'}</span>
              </span>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {canManage && (
        <div className="grid max-w-4xl gap-6">
          <DoctorsAdmin sb={sb} doctors={doctors} reload={load} />
          <LetterheadAdmin sb={sb} settings={settings} reload={load} />
        </div>
      )}

      {open && <DocumentEditor key={open.id} tpl={open} settings={settings} doctors={doctors} onClose={close} />}
    </div>
  );
}
