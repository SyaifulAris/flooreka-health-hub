'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Plus, Pencil, Trash2, Search, X, Save, Upload, Loader2, AlertCircle } from 'lucide-react';
import { STATUS_OPTS, isAdminRole, isManagerRole, type Field, type Resource, type Role, type Row } from './resources';
import { invalidPriceLines } from '@/lib/promo-map';
import { Modal } from '../games/kit';

const slugify = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' dan ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '');
const STATUS_CHIP: Record<string, string> = {
  draft: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200',
  review: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
};

/** Tukar nilai baris pangkalan data kepada nilai borang (rentetan). */
function toForm(f: Field, v: unknown): unknown {
  if (f.type === 'list') return Array.isArray(v) ? v.join('\n') : '';
  if (f.type === 'refs') return Array.isArray(v) ? (v as { title: string; url?: string }[]).map((r) => (r.url ? `${r.title} | ${r.url}` : r.title)).join('\n') : '';
  if (f.type === 'bool') return Boolean(v);
  if (v === null || v === undefined) return '';
  return String(v);
}

function fromForm(f: Field, v: unknown): unknown {
  const s = typeof v === 'string' ? v.trim() : v;
  switch (f.type) {
    case 'list': return String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
    case 'refs': return String(s || '').split('\n').map((x) => x.trim()).filter(Boolean).map((line) => {
      const [title, url] = line.split('|').map((p) => p.trim());
      return url ? { title, url } : { title };
    });
    case 'bool': return Boolean(v);
    case 'number': case 'answer': return s === '' ? null : Number(s);
    case 'select': return f.key === 'level' ? Number(s) : s || null;
    case 'date': case 'image': return s || null;
    default: return s === '' ? null : s;
  }
}

function validate(fields: Field[], form: Record<string, unknown>): string | null {
  for (const f of fields) {
    const v = form[f.key];
    const str = typeof v === 'string' ? v.trim() : v;
    if (f.required && f.type !== 'bool' && (str === '' || str === null || str === undefined)) return `"${f.label}" wajib diisi.`;
    if (typeof str === 'string' && f.max && f.type !== 'list' && f.type !== 'refs' && str.length > f.max) return `"${f.label}" melebihi ${f.max} aksara.`;
    if (f.type === 'slug' && str && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(str))) return `"${f.label}" hanya boleh mengandungi huruf kecil, nombor dan sengkang.`;
    if (f.type === 'number' && str !== '' && str !== null && str !== undefined) {
      const n = Number(str);
      if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.maxNum !== undefined && n > f.maxNum)) return `"${f.label}" mesti antara ${f.min} dan ${f.maxNum}.`;
    }
    if ((f.key.endsWith('_url') || f.type === 'image') && str && !/^https:\/\//.test(String(str))) return `"${f.label}" mesti bermula dengan https://`;
    if (f.type === 'refs' && str) {
      for (const line of String(str).split('\n').filter((l) => l.trim())) {
        const url = line.split('|')[1]?.trim();
        if (url && !/^https?:\/\//.test(url)) return `Pautan rujukan tidak sah: ${url}`;
      }
    }
  }
  if (form.options !== undefined) {
    const opts = String(form.options).split('\n').filter((x) => x.trim());
    if (opts.length < 2 || opts.length > 6) return 'Soalan kuiz memerlukan 2 hingga 6 pilihan jawapan.';
    if (Number(form.answer) >= opts.length) return 'Sila pilih jawapan betul yang sah.';
  }
  if (form.start_date && form.end_date && String(form.end_date) < String(form.start_date)) return 'Tarikh tamat mesti selepas tarikh mula.';
  if (typeof form.prices === 'string' && form.prices.trim()) {
    const bad = invalidPriceLines(form.prices);
    if (bad.length) return `Format harga tidak sah: "${bad[0]}". Gunakan: Nama | harga | harga asal (pilihan).`;
  }
  if (typeof form.related === 'string' && form.related.trim()) {
    for (const line of form.related.split('\n').filter((l) => l.trim())) {
      const [label, href] = line.split('|').map((x) => x.trim());
      if (!label || !href || !/^\/[a-z0-9\-/]*$/i.test(href)) return `Bacaan berkaitan tidak sah: "${line}". Gunakan: Label | /pautan-dalaman`;
    }
  }
  return null;
}

function friendlyError(msg: string) {
  if (/row-level security|permission denied|violates row-level/i.test(msg)) return 'Anda tidak mempunyai kebenaran untuk tindakan ini (contoh: hanya admin/doktor boleh menerbitkan atau menyunting kandungan kesihatan yang telah diterbitkan).';
  if (/duplicate key/i.test(msg)) return 'Rekod dengan ID/slug yang sama sudah wujud.';
  if (/check constraint/i.test(msg)) return 'Sesetengah nilai tidak memenuhi syarat (panjang teks, format URL atau tarikh).';
  return msg;
}

export function ResourceManager({ sb, res, role }: { sb: SupabaseClient; res: Resource; role: Role }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState<{ isNew: boolean; form: Record<string, unknown>; original?: Row } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<Row | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const canWrite = res.access === 'manage' ? isManagerRole(role) : true;
  const canDelete = res.access === 'workflow' ? isAdminRole(role) : res.access === 'manage' ? isManagerRole(role) : true;
  const canPublish = isAdminRole(role);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const { data, error } = await sb.from(res.table).select('*').order(res.orderBy.col, { ascending: res.orderBy.asc }).limit(500);
    if (error) setError(friendlyError(error.message));
    setRows((data as Row[]) || []);
    setLoading(false);
  }, [sb, res]);
  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => rows.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!q) return true;
    return JSON.stringify(r).toLowerCase().includes(q.toLowerCase());
  }), [rows, q, statusFilter]);

  const openNew = () => {
    const form: Record<string, unknown> = {};
    res.fields.forEach((f) => (form[f.key] = toForm(f, res.defaults?.[f.key] ?? (f.type === 'bool' ? false : ''))));
    if (res.fields.some((f) => f.key === 'published_at')) form.published_at = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
    setFormError(null);
    setEditing({ isNew: true, form });
  };
  const openEdit = (r: Row) => {
    const form: Record<string, unknown> = {};
    res.fields.forEach((f) => (form[f.key] = toForm(f, r[f.key])));
    setFormError(null);
    setEditing({ isNew: false, form, original: r });
  };

  const save = async () => {
    if (!editing) return;
    const err = validate(res.fields, editing.form);
    if (err) { setFormError(err); return; }
    if (res.workflow && editing.form.status === 'published' && !canPublish) { setFormError('Hanya admin (doktor penyemak) boleh menerbitkan kandungan kesihatan.'); return; }
    const payload: Record<string, unknown> = { ...(res.defaults?.kind ? { kind: res.defaults.kind } : {}) };
    res.fields.forEach((f) => {
      if (f.createOnly && !editing.isNew) return;
      payload[f.key] = fromForm(f, editing.form[f.key]);
    });
    if (res.table === 'promotions' && !payload.slug && payload.title) payload.slug = slugify(String(payload.title)) || null;
    setSaving(true);
    const { error } = editing.isNew
      ? await sb.from(res.table).insert(payload)
      : await sb.from(res.table).update(payload).eq('id', editing.original!.id as string);
    setSaving(false);
    if (error) { setFormError(friendlyError(error.message)); return; }
    setEditing(null);
    void load();
  };

  const del = async () => {
    if (!confirmDel) return;
    const { error } = await sb.from(res.table).delete().eq('id', confirmDel.id as string);
    setConfirmDel(null);
    if (error) setError(friendlyError(error.message));
    void load();
  };

  const upload = async (key: string, file: File) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { setFormError('Hanya fail PNG, JPG atau WEBP dibenarkan.'); return; }
    if (file.size > 5 * 1024 * 1024) { setFormError('Saiz fail maksimum ialah 5 MB.'); return; }
    setUploading(key);
    const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
    const path = `${res.table}/${crypto.randomUUID()}.${ext}`;
    const { error } = await sb.storage.from('media').upload(path, file, { contentType: file.type, upsert: false });
    setUploading(null);
    if (error) { setFormError(friendlyError(error.message)); return; }
    const { data } = sb.storage.from('media').getPublicUrl(path);
    setEditing((e) => (e ? { ...e, form: { ...e.form, [key]: data.publicUrl } } : e));
  };

  const set = (k: string, v: unknown) => setEditing((e) => (e ? { ...e, form: { ...e.form, [k]: v } } : e));

  const renderField = (f: Field) => {
    if (!editing) return null;
    const v = editing.form[f.key];
    const id = `f-${res.id}-${f.key}`;
    const disabled = f.createOnly && !editing.isNew;
    let control: React.ReactNode;
    switch (f.type) {
      case 'textarea': case 'list': case 'refs':
        control = <textarea id={id} className="input min-h-[110px]" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)} maxLength={f.type === 'textarea' ? f.max : undefined} rows={f.type === 'textarea' ? 4 : 5} />;
        break;
      case 'select':
        control = <select id={id} className="input" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)}><option value="">— Pilih —</option>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
        break;
      case 'status':
        control = <select id={id} className="input" value={String(v ?? 'draft')} onChange={(e) => set(f.key, e.target.value)}>{STATUS_OPTS.filter((o) => canPublish || o.value !== 'published').map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
        break;
      case 'answer': {
        const opts = String(editing.form.options || '').split('\n').filter((x) => x.trim());
        control = <select id={id} className="input" value={String(v ?? '0')} onChange={(e) => set(f.key, e.target.value)}>{opts.length ? opts.map((o, i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}. {o}</option>) : <option value="0">Isi pilihan jawapan dahulu</option>}</select>;
        break;
      }
      case 'bool':
        return (
          <label key={f.key} className="flex min-h-[48px] cursor-pointer items-center gap-3 self-end rounded-2xl border px-4 border-line">
            <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={Boolean(v)} onChange={(e) => set(f.key, e.target.checked)} /> {f.label}
          </label>
        );
      case 'date':
        control = <input id={id} type="date" className="input" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)} />;
        break;
      case 'number':
        control = <input id={id} type="number" className="input" value={String(v ?? '')} min={f.min} max={f.maxNum} onChange={(e) => set(f.key, e.target.value)} />;
        break;
      case 'image':
        control = (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {v ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(v)} alt="Pratonton" className="h-20 w-20 rounded-xl object-cover ring-1 ring-black/10" />
            ) : null}
            <input id={id} className="input flex-1" placeholder="https://…" value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)} />
            <label className="btn-soft cursor-pointer">
              {uploading === f.key ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />} Muat naik
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(f.key, e.target.files[0])} />
            </label>
          </div>
        );
        break;
      default:
        control = <input id={id} className="input" value={String(v ?? '')} onChange={(e) => set(f.key, f.type === 'slug' ? e.target.value.toLowerCase() : e.target.value)} maxLength={f.max} disabled={disabled} />;
    }
    return (
      <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
        <label htmlFor={id} className="label">{f.label}{f.required && <span className="text-rose-500"> *</span>}</label>
        {control}
        {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {res.intro && <p className="rounded-2xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">{res.intro}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className="input pl-9" placeholder="Cari…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari rekod" />
        </div>
        {res.workflow && (
          <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Tapis status">
            <option value="">Semua status</option>
            {STATUS_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
        {canWrite && <button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" aria-hidden /> Tambah</button>}
      </div>
      {!canWrite && <p className="text-sm text-amber-700 dark:text-amber-300">Bahagian ini diurus oleh pendaftar, admin atau superadmin. Anda boleh melihat sahaja.</p>}
      {error && <p className="flex gap-2 rounded-2xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {error}</p>}

      {loading ? (
        <p className="flex items-center gap-2 text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuatkan…</p>
      ) : filtered.length === 0 ? (
        <p className="card p-8 text-center text-muted">Tiada rekod. {canWrite && 'Tekan "Tambah" untuk mencipta rekod pertama.'}</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-3xl border border-line divide-[rgb(var(--line))]">
          {filtered.map((r) => (
            <li key={String(r.id)} className="flex flex-col gap-2 bg-[rgb(var(--surface))] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-semibold">{res.listTitle(r)}</p>
                <p className="text-sm text-muted">{res.listSub?.(r)}</p>
              </div>
              {res.workflow && <span className={`chip shrink-0 text-xs ${STATUS_CHIP[String(r.status)] || ''}`}>{STATUS_OPTS.find((o) => o.value === r.status)?.label}</span>}
              <div className="flex shrink-0 gap-2">
                {canWrite && <button className="btn-soft min-h-[40px] px-3 py-2 text-sm" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" aria-hidden /> Sunting</button>}
                {canDelete && <button className="btn-ghost min-h-[40px] px-3 py-2 text-sm text-rose-600" onClick={() => setConfirmDel(r)} aria-label={`Padam ${res.listTitle(r)}`}><Trash2 className="h-4 w-4" aria-hidden /></button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-ink-950/50 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={editing.isNew ? 'Tambah rekod' : 'Sunting rekod'}>
          <div className="card mx-auto max-w-3xl p-5 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-xl">{editing.isNew ? 'Tambah' : 'Sunting'}: {res.title}</h3>
              <button className="grid h-11 w-11 place-items-center rounded-xl border border-line" onClick={() => setEditing(null)} aria-label="Tutup"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">{res.fields.map(renderField)}</div>
            {formError && <p className="mt-4 flex gap-2 rounded-2xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {formError}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setEditing(null)}>Batal</button>
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Simpan</button>
            </div>
          </div>
        </div>
      )}

      <Modal open={!!confirmDel} label="Sahkan padam" onClose={() => setConfirmDel(null)}>
        <h3 className="text-xl">Padam rekod ini?</h3>
        <p className="mt-2 text-muted">“{confirmDel ? res.listTitle(confirmDel) : ''}” akan dipadam secara kekal dan tidak boleh dikembalikan.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setConfirmDel(null)}>Batal</button>
          <button className="btn bg-rose-600 text-white hover:bg-rose-700" onClick={del}><Trash2 className="h-4 w-4" aria-hidden /> Padam</button>
        </div>
      </Modal>
    </div>
  );
}
