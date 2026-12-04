'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { LogOut, Lock, Loader2, LayoutDashboard, Clock, BarChart3, Users, AlertCircle, Plus, Trash2, Save, ExternalLink, Database, CheckCircle2 } from 'lucide-react';
import { getSupabase, supabaseConfigured } from '@/lib/supabase';
import { DAY_NAMES_MS } from '@/lib/clinic';
import type { WeeklyHours } from '@/lib/types';
import { RESOURCES } from './resources';
import { ResourceManager } from './ResourceManager';
import { Icon } from '../ui/Icon';

type Role = 'admin' | 'editor';
type Profile = { id: string; email: string | null; full_name: string | null; role: Role | null };

/* ------------------------------ Belum dikonfigurasi ------------------------------ */
function NotConfigured() {
  return (
    <div className="card mx-auto max-w-3xl p-8">
      <Database className="h-10 w-10 text-brand-600" aria-hidden />
      <h1 className="mt-3 text-3xl">Backend belum dikonfigurasi</h1>
      <p className="mt-2 text-muted">Laman awam berfungsi sepenuhnya menggunakan kandungan statik. Untuk mengaktifkan portal admin (promosi, waktu operasi, artikel, statistik):</p>
      <ol className="mt-5 list-decimal space-y-2 pl-5">
        <li>Cipta projek percuma di <strong>supabase.com</strong> (rantau: Singapore).</li>
        <li>Buka <strong>SQL Editor</strong>, tampal kandungan fail <code className="rounded bg-ink-100 px-1.5 dark:bg-ink-800">supabase/schema.sql</code> dan tekan <strong>Run</strong>.</li>
        <li>Salin <strong>Project URL</strong> dan <strong>anon public key</strong> (Project Settings → API) ke pemboleh ubah persekitaran <code className="rounded bg-ink-100 px-1.5 dark:bg-ink-800">NEXT_PUBLIC_SUPABASE_URL</code> dan <code className="rounded bg-ink-100 px-1.5 dark:bg-ink-800">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di Vercel.</li>
        <li>Cipta pengguna di Authentication → Users, kemudian tetapkan peranan admin (rujuk bahagian 10 dalam schema.sql).</li>
        <li>Deploy semula laman web.</li>
      </ol>
      <p className="mt-5 text-sm text-muted">Panduan penuh: README.md dan docs/DEPLOYMENT.md.</p>
    </div>
  );
}

/* ------------------------------------- Log masuk ------------------------------------- */
function Login({ sb }: { sb: SupabaseClient }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Date.now() < lockUntil) { setErr(`Terlalu banyak percubaan. Cuba lagi dalam ${Math.ceil((lockUntil - Date.now()) / 1000)} saat.`); return; }
    setBusy(true); setErr(null);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      const f = fails + 1;
      setFails(f);
      if (f >= 5) { setLockUntil(Date.now() + 60_000 * Math.min(10, f - 4)); }
      setErr('Emel atau kata laluan tidak sah.');
    }
  };
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md p-8" aria-labelledby="login-h">
      <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-900"><Lock className="h-6 w-6" aria-hidden /></span>
      <h1 id="login-h" className="mt-4 text-2xl">Portal Kakitangan</h1>
      <p className="text-sm text-muted">Untuk kakitangan Poliklinik Flooreka Teras Jernang yang diberi kuasa sahaja.</p>
      <label className="mt-6 block"><span className="label">Emel</span><input type="email" className="input" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="mt-4 block"><span className="label">Kata laluan</span><input type="password" className="input" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {err && <p className="mt-4 flex gap-2 text-sm text-rose-600" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {err}</p>}
      <button className="btn-primary mt-6 w-full" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Lock className="h-4 w-4" aria-hidden />} Log masuk</button>
      <p className="mt-4 text-xs text-muted">Lupa kata laluan? Minta admin menetapkan semula melalui Supabase.</p>
    </form>
  );
}

/* ---------------------------------- Waktu operasi ---------------------------------- */
const ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
function SettingsEditor({ sb, role }: { sb: SupabaseClient; role: Role }) {
  const [hours, setHours] = useState<WeeklyHours>({});
  const [note, setNote] = useState('');
  const [banner, setBanner] = useState('');
  const [bannerOn, setBannerOn] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(false);
  useEffect(() => {
    sb.from('clinic_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (!data) return;
      setConfigured(!!data.operating_hours);
      setHours((data.operating_hours as WeeklyHours) || {});
      setNote(data.hours_note || ''); setBanner(data.emergency_banner || ''); setBannerOn(!!data.emergency_active);
    });
  }, [sb]);
  const day = (d: number) => hours[d as 0] || { closed: true, sessions: [] };
  const upd = (d: number, v: { closed: boolean; sessions: { open: string; close: string }[] }) => setHours((h) => ({ ...h, [d]: v }));
  const valid = ORDER.every((d) => day(d).closed || day(d).sessions.every((s) => /^\d{2}:\d{2}$/.test(s.open) && /^\d{2}:\d{2}$/.test(s.close)));
  const save = async (clear = false) => {
    if (!clear && !valid) { setMsg({ ok: false, text: 'Sila lengkapkan masa buka dan tutup bagi setiap sesi.' }); return; }
    setBusy(true);
    const { error } = await sb.from('clinic_settings').update({
      operating_hours: clear ? null : hours, hours_note: note.trim() || null, emergency_banner: banner.trim() || null, emergency_active: bannerOn && !!banner.trim(),
    }).eq('id', 1);
    setBusy(false);
    if (error) setMsg({ ok: false, text: /row-level/i.test(error.message) ? 'Hanya admin boleh mengemas kini tetapan.' : error.message });
    else { setMsg({ ok: true, text: 'Tetapan disimpan. Laman web dikemas kini serta-merta.' }); if (clear) { setHours({}); setConfigured(false); } else setConfigured(true); }
  };
  const disabled = role !== 'admin';
  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="text-xl">Waktu Operasi</h3>
        <p className="mt-1 text-sm text-muted">{configured ? 'Waktu operasi dipaparkan kepada umum dan digunakan untuk status "Dibuka/Ditutup".' : 'Belum ditetapkan – laman web memaparkan "Hubungi untuk waktu operasi".'} Gunakan format 24 jam. Sesi yang melepasi tengah malam disokong.</p>
        <div className="mt-5 space-y-3">
          {ORDER.map((d) => {
            const h = day(d);
            return (
              <div key={d} className="flex flex-col gap-2 rounded-2xl border p-3 border-line sm:flex-row sm:items-center">
                <p className="w-28 font-bold">{DAY_NAMES_MS[d]}</p>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-rose-600" disabled={disabled} checked={h.closed} onChange={(e) => upd(d, { closed: e.target.checked, sessions: e.target.checked ? [] : [{ open: '', close: '' }] })} /> Tutup</label>
                {!h.closed && (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {h.sessions.map((s, i) => (
                      <span key={i} className="flex items-center gap-1">
                        <input type="time" className="input w-32 py-2" disabled={disabled} value={s.open} onChange={(e) => upd(d, { ...h, sessions: h.sessions.map((x, j) => (j === i ? { ...x, open: e.target.value } : x)) })} aria-label={`${DAY_NAMES_MS[d]} buka sesi ${i + 1}`} />
                        –
                        <input type="time" className="input w-32 py-2" disabled={disabled} value={s.close} onChange={(e) => upd(d, { ...h, sessions: h.sessions.map((x, j) => (j === i ? { ...x, close: e.target.value } : x)) })} aria-label={`${DAY_NAMES_MS[d]} tutup sesi ${i + 1}`} />
                        {h.sessions.length > 1 && <button className="grid h-10 w-10 place-items-center rounded-xl text-rose-600" disabled={disabled} onClick={() => upd(d, { ...h, sessions: h.sessions.filter((_, j) => j !== i) })} aria-label="Buang sesi"><Trash2 className="h-4 w-4" aria-hidden /></button>}
                      </span>
                    ))}
                    {h.sessions.length < 3 && <button className="btn-soft min-h-[40px] px-3 py-2 text-sm" disabled={disabled} onClick={() => upd(d, { ...h, sessions: [...h.sessions, { open: '', close: '' }] })}><Plus className="h-4 w-4" aria-hidden /> Sesi</button>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <label className="mt-4 block"><span className="label">Nota waktu operasi (cth: cuti umum)</span><input className="input" maxLength={500} disabled={disabled} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      </div>
      <div className="card p-6">
        <h3 className="text-xl">Hebahan Kecemasan (bar merah di atas semua halaman)</h3>
        <textarea className="input mt-3 min-h-[80px]" maxLength={300} disabled={disabled} value={banner} onChange={(e) => setBanner(e.target.value)} placeholder="Contoh: Klinik ditutup sementara pada … kerana …" />
        <label className="mt-3 flex items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-rose-600" disabled={disabled} checked={bannerOn} onChange={(e) => setBannerOn(e.target.checked)} /> Paparkan hebahan kecemasan</label>
      </div>
      {msg && <p className={`flex gap-2 rounded-2xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'}`} role="status">{msg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />} {msg.text}</p>}
      {!disabled && (
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => save()} disabled={busy}><Save className="h-4 w-4" aria-hidden /> Simpan tetapan</button>
          <button className="btn-ghost" onClick={() => save(true)} disabled={busy}>Kosongkan waktu operasi</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------- Statistik ------------------------------------- */
type Summary = { totals: Record<string, number>; quiz_avg: number | null; top: Record<string, { target: string; count: number }[]>; daily: { day: string; views: number }[] };
const KPI: [string, string][] = [
  ['page_view', 'Paparan halaman'], ['article_view', 'Artikel dibaca'], ['search', 'Carian'], ['game_play', 'Permainan dimainkan'],
  ['quiz_complete', 'Kuiz diselesaikan'], ['whatsapp_click', 'Klik WhatsApp'], ['call_click', 'Klik telefon'], ['navigation_click', 'Klik navigasi'], ['promo_click', 'Klik promosi'],
];
function Stats({ sb }: { sb: SupabaseClient }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [promoNames, setPromoNames] = useState<Record<string, string>>({});
  useEffect(() => {
    setData(null); setErr(null);
    sb.rpc('analytics_summary', { days }).then(({ data, error }) => { if (error) setErr(error.message); else setData(data as Summary); });
    sb.from('promotions').select('id,title').then(({ data }) => setPromoNames(Object.fromEntries((data || []).map((p) => [p.id, p.title]))));
  }, [sb, days]);
  const empty = data && Object.keys(data.totals || {}).length === 0;
  const maxDaily = Math.max(1, ...(data?.daily || []).map((d) => d.views));
  const Top = ({ ev, title, map }: { ev: string; title: string; map?: (t: string) => string }) => (
    <div className="card p-5">
      <h4 className="font-bold">{title}</h4>
      {data?.top?.[ev]?.length ? (
        <ol className="mt-3 space-y-1.5 text-sm">{data.top[ev].map((t) => <li key={t.target} className="flex justify-between gap-3"><span className="truncate">{map ? map(t.target) : t.target}</span><span className="font-bold tabular-nums">{t.count}</span></li>)}</ol>
      ) : <p className="mt-3 text-sm text-muted">Tiada data lagi.</p>}
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Statistik agregat tanpa maklumat peribadi. “Paparan halaman” bukan bilangan individu unik.</p>
        <select className="input w-auto" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Tempoh">
          {[7, 30, 90, 365].map((d) => <option key={d} value={d}>{d} hari lepas</option>)}
        </select>
      </div>
      {err && <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-800">{err}</p>}
      {!data && !err && <p className="flex items-center gap-2 text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuatkan…</p>}
      {empty && <p className="card p-8 text-center text-muted">Belum ada data penggunaan untuk tempoh ini. Statistik akan muncul selepas laman web digunakan oleh orang ramai.</p>}
      {data && !empty && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {KPI.map(([k, label]) => (
              <div key={k} className="card p-4"><p className="text-xs text-muted">{label}</p><p className="text-2xl font-extrabold tabular-nums">{(data.totals[k] || 0).toLocaleString('ms-MY')}</p></div>
            ))}
            <div className="card p-4"><p className="text-xs text-muted">Purata skor kuiz</p><p className="text-2xl font-extrabold tabular-nums">{data.quiz_avg ?? '—'}{data.quiz_avg !== null ? '%' : ''}</p></div>
          </div>
          {data.daily.length > 0 && (
            <div className="card p-5">
              <h4 className="font-bold">Paparan halaman harian</h4>
              <div className="mt-4 flex h-40 items-end gap-1" role="img" aria-label="Carta paparan halaman harian">
                {data.daily.map((d) => <div key={d.day} title={`${d.day}: ${d.views}`} className="flex-1 rounded-t bg-brand-500" style={{ height: `${(d.views / maxDaily) * 100}%`, minHeight: 2 }} />)}
              </div>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Top ev="article_view" title="Artikel paling popular" />
            <Top ev="search" title="Topik paling banyak dicari" />
            <Top ev="game_play" title="Permainan paling banyak dimainkan" />
            <Top ev="promo_click" title="Prestasi promosi (klik)" map={(t) => promoNames[t] || t} />
            <Top ev="whatsapp_click" title="Sumber klik WhatsApp" />
            <Top ev="page_view" title="Halaman paling dilawati" />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------- Pengguna ------------------------------------- */
function UsersAdmin({ sb, me }: { sb: SupabaseClient; me: string }) {
  const [rows, setRows] = useState<Profile[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(() => { sb.from('profiles').select('id,email,full_name,role').order('created_at').then(({ data }) => setRows((data as Profile[]) || [])); }, [sb]);
  useEffect(load, [load]);
  const setRole = async (id: string, role: string) => {
    const { error } = await sb.from('profiles').update({ role: role || null }).eq('id', id);
    setMsg(error ? error.message : 'Peranan dikemas kini.');
    load();
  };
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">
        Untuk menambah kakitangan: Supabase → Authentication → Users → <strong>Add user</strong> (atau Invite). Pengguna baharu muncul di sini tanpa akses; tetapkan peranan <strong>Editor</strong> (sedia draf) atau <strong>Admin</strong> (terbit & tetapan).
      </p>
      {msg && <p className="text-sm text-muted" role="status">{msg}</p>}
      <ul className="divide-y overflow-hidden rounded-3xl border border-line divide-[rgb(var(--line))]">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-col gap-2 bg-[rgb(var(--surface))] p-4 sm:flex-row sm:items-center">
            <div className="flex-1"><p className="font-semibold">{p.full_name || p.email}</p><p className="text-sm text-muted">{p.email}</p></div>
            <select className="input w-auto" value={p.role || ''} disabled={p.id === me} onChange={(e) => setRole(p.id, e.target.value)} aria-label={`Peranan ${p.email}`}>
              <option value="">Tiada akses</option><option value="editor">Editor</option><option value="admin">Admin</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------- Ringkasan ------------------------------------- */
function Overview({ sb, role, go }: { sb: SupabaseClient; role: Role; go: (id: string) => void }) {
  const [pending, setPending] = useState<{ table: string; id: string; n: number }[]>([]);
  useEffect(() => {
    Promise.all(RESOURCES.filter((r) => r.workflow).map(async (r) => {
      const { count } = await sb.from(r.table).select('id', { count: 'exact', head: true }).eq('status', 'review');
      return { table: r.title, id: r.id, n: count || 0 };
    })).then(setPending);
  }, [sb]);
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pending.map((p) => (
          <button key={p.id} onClick={() => go(p.id)} className="card card-hover p-5 text-left">
            <p className="text-sm text-muted">{p.table} menunggu semakan</p>
            <p className={`text-3xl font-extrabold ${p.n ? 'text-amber-600' : ''}`}>{p.n}</p>
          </button>
        ))}
      </div>
      <div className="card p-6">
        <h3 className="text-xl">Panduan ringkas</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
          <li><strong>Waktu Operasi & Tetapan</strong> – kemas kini waktu operasi dan hebahan kecemasan{role !== 'admin' && ' (admin sahaja)'}.</li>
          <li><strong>Promosi</strong> – tambah poster, tetapkan tarikh mula/tamat; promosi tamat disembunyikan secara automatik.</li>
          <li><strong>Artikel, Hebahan, Kuiz, Tip</strong> – simpan sebagai Draf → Untuk Semakan → admin (doktor) menerbitkan.</li>
          <li><strong>Perkhidmatan</strong> – tandakan “Disahkan” hanya selepas pengesahan pihak klinik.</li>
          <li>Panduan lengkap: <em>docs/MAINTENANCE.md</em>.</li>
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------- Aplikasi ------------------------------------- */
export default function AdminApp() {
  const sb = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState('ringkasan');

  useEffect(() => {
    if (!sb) { setReady(true); return; }
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [sb]);
  useEffect(() => {
    if (!sb || !session) { setProfile(null); return; }
    sb.from('profiles').select('id,email,full_name,role').eq('id', session.user.id).maybeSingle().then(({ data }) => setProfile((data as Profile) || { id: session.user.id, email: session.user.email || null, full_name: null, role: null }));
  }, [sb, session]);

  if (!supabaseConfigured || !sb) return <NotConfigured />;
  if (!ready) return <p className="flex items-center justify-center gap-2 py-20 text-muted"><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Memuatkan…</p>;
  if (!session) return <Login sb={sb} />;
  if (!profile) return <p className="flex items-center justify-center gap-2 py-20 text-muted"><Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Menyemak akses…</p>;
  if (!profile.role) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <Lock className="mx-auto h-10 w-10 text-amber-500" aria-hidden />
        <h1 className="mt-3 text-2xl">Akaun belum diberi akses</h1>
        <p className="mt-2 text-muted">Akaun {session.user.email} belum diberi peranan. Sila hubungi admin klinik.</p>
        <button className="btn-ghost mt-6" onClick={() => sb.auth.signOut()}><LogOut className="h-4 w-4" aria-hidden /> Log keluar</button>
      </div>
    );
  }
  const role = profile.role;
  const nav = [
    { id: 'ringkasan', title: 'Ringkasan', icon: <LayoutDashboard className="h-5 w-5" aria-hidden /> },
    { id: 'tetapan', title: 'Waktu Operasi & Tetapan', icon: <Clock className="h-5 w-5" aria-hidden /> },
    ...RESOURCES.map((r) => ({ id: r.id, title: r.title, icon: <Icon name={r.icon} className="h-5 w-5" /> })),
    { id: 'statistik', title: 'Statistik Penggunaan', icon: <BarChart3 className="h-5 w-5" aria-hidden /> },
    ...(role === 'admin' ? [{ id: 'pengguna', title: 'Pengguna & Peranan', icon: <Users className="h-5 w-5" aria-hidden /> }] : []),
  ];
  const res = RESOURCES.find((r) => r.id === section);
  const current = nav.find((n) => n.id === section)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
      <aside className="space-y-3 lg:sticky lg:top-28 lg:self-start">
        <div className="card p-4">
          <p className="truncate font-bold">{profile.full_name || profile.email}</p>
          <p className="text-sm text-muted">{role === 'admin' ? 'Admin' : 'Editor'}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/" className="btn-ghost min-h-[40px] flex-1 px-3 py-2 text-sm" target="_blank"><ExternalLink className="h-4 w-4" aria-hidden /> Laman</Link>
            <button className="btn-ghost min-h-[40px] flex-1 px-3 py-2 text-sm" onClick={() => sb.auth.signOut()}><LogOut className="h-4 w-4" aria-hidden /> Keluar</button>
          </div>
        </div>
        <nav aria-label="Menu admin" className="card no-scrollbar flex gap-1 overflow-x-auto p-2 lg:flex-col">
          {nav.map((n) => (
            <button key={n.id} onClick={() => setSection(n.id)} aria-current={section === n.id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${section === n.id ? 'bg-brand-600 text-white' : 'hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
              {n.icon} {n.title}
            </button>
          ))}
        </nav>
      </aside>
      <section aria-labelledby="admin-h">
        <h1 id="admin-h" className="mb-5 text-3xl">{current.title}</h1>
        {section === 'ringkasan' && <Overview sb={sb} role={role} go={setSection} />}
        {section === 'tetapan' && <SettingsEditor sb={sb} role={role} />}
        {section === 'statistik' && <Stats sb={sb} />}
        {section === 'pengguna' && role === 'admin' && <UsersAdmin sb={sb} me={profile.id} />}
        {res && <ResourceManager key={res.id} sb={sb} res={res} role={role} />}
      </section>
    </div>
  );
}
