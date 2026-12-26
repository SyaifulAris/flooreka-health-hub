'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { LogOut, Lock, Loader2, LayoutDashboard, Clock, BarChart3, Users, AlertCircle, Plus, Trash2, Save, ExternalLink, Database, CheckCircle2, UserPlus, KeyRound, Copy, Send, UserCog, FileText, AtSign, TrendingDown } from 'lucide-react';
import { getSupabase, supabaseConfigured } from '@/lib/supabase';
import { DAY_NAMES_MS } from '@/lib/clinic';
import type { WeeklyHours } from '@/lib/types';
import { RESOURCES, ROLE_LABEL, ROLE_HELP, isAdminRole, isManagerRole, type Role } from './resources';

import { SITE_URL } from '@/lib/clinic';
import { accountLabel, loginEmail, usernameOf, USERNAME_RE } from '@/lib/staff-account';
import { ResourceManager } from './ResourceManager';
import { DocumentsPanel } from './documents/DocumentsPanel';
import { MounjaroPanel } from './mounjaro/MounjaroPanel';
import { Icon } from '../ui/Icon';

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
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setInfo(null);
    if (Date.now() < lockUntil) { setErr(`Terlalu banyak percubaan. Cuba lagi dalam ${Math.ceil((lockUntil - Date.now()) / 1000)} saat.`); return; }
    if (mode === 'signup') {
      if (password.length < 8) { setErr('Kata laluan mesti sekurang-kurangnya 8 aksara.'); return; }
      if (password !== password2) { setErr('Pengesahan kata laluan tidak sepadan.'); return; }
      if (!code.trim()) { setErr('Sila masukkan kod jemputan.'); return; }
    }
    setBusy(true);
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email: loginEmail(email), password });
      setBusy(false);
      if (error) {
        const f = fails + 1;
        setFails(f);
        if (f >= 5) setLockUntil(Date.now() + 60_000 * Math.min(10, f - 4));
        setErr('Nama pengguna/emel atau kata laluan tidak sah.');
      }
      return;
    }
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { invite_code: code.trim().toUpperCase(), full_name: fullName.trim() } },
    });
    setBusy(false);
    if (error) {
      const f = fails + 1;
      setFails(f);
      if (f >= 5) setLockUntil(Date.now() + 60_000 * Math.min(10, f - 4));
      if (/already|registered|exists/i.test(error.message)) setErr('Emel ini sudah berdaftar. Sila log masuk.');
      else if (/database error|invite/i.test(error.message)) setErr('Kod jemputan tidak sah, telah digunakan atau telah tamat, atau emel tidak sepadan dengan jemputan. Minta superadmin menyemak jemputan anda.');
      else if (/password/i.test(error.message)) setErr('Kata laluan terlalu lemah. Gunakan sekurang-kurangnya 8 aksara dengan gabungan huruf dan nombor.');
      else setErr(error.message);
      return;
    }
    if (!data.session) setInfo('Pendaftaran berjaya. Sila semak emel anda untuk pengesahan, kemudian log masuk.');
  };
  const tab = (m: 'login' | 'signup', label: string) => (
    <button type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErr(null); setInfo(null); }}
      className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold ${mode === m ? 'bg-white shadow-soft dark:bg-ink-800' : 'text-muted'}`}>{label}</button>
  );
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md p-8" aria-labelledby="login-h">
      <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-900">{mode === 'login' ? <Lock className="h-6 w-6" aria-hidden /> : <UserPlus className="h-6 w-6" aria-hidden />}</span>
      <h1 id="login-h" className="mt-4 text-2xl">Portal Kakitangan</h1>
      <p className="text-sm text-muted">Untuk kakitangan Poliklinik Flooreka Teras Jernang yang diberi kuasa sahaja.</p>
      <div className="mt-5 flex gap-1 rounded-2xl bg-ink-100 p-1 dark:bg-ink-900" role="tablist" aria-label="Pilihan">
        {tab('login', 'Log masuk')}
        {tab('signup', 'Daftar (kod jemputan)')}
      </div>
      {mode === 'signup' && (
        <>
          <p className="mt-4 rounded-2xl bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">Gunakan emel dan kod jemputan yang diberikan oleh superadmin klinik.</p>
          <label className="mt-4 block"><span className="label">Nama penuh</span><input className="input" autoComplete="name" maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
        </>
      )}
      <label className="mt-4 block">
        <span className="label">{mode === 'login' ? 'Nama pengguna atau emel' : 'Emel'}</span>
        <input type={mode === 'login' ? 'text' : 'email'} className="input" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="mt-4 block"><span className="label">Kata laluan</span><input type="password" className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {mode === 'signup' && (
        <>
          <label className="mt-4 block"><span className="label">Sahkan kata laluan</span><input type="password" className="input" autoComplete="new-password" required minLength={8} value={password2} onChange={(e) => setPassword2(e.target.value)} /></label>
          <label className="mt-4 block"><span className="label">Kod jemputan</span><input className="input font-mono uppercase tracking-widest" autoComplete="one-time-code" required maxLength={20} value={code} onChange={(e) => setCode(e.target.value)} /></label>
        </>
      )}
      {err && <p className="mt-4 flex gap-2 text-sm text-rose-600" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {err}</p>}
      {info && <p className="mt-4 flex gap-2 text-sm text-emerald-700 dark:text-emerald-300" role="status"><CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> {info}</p>}
      <button className="btn-primary mt-6 w-full" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : mode === 'login' ? <Lock className="h-4 w-4" aria-hidden /> : <UserPlus className="h-4 w-4" aria-hidden />}
        {mode === 'login' ? 'Log masuk' : 'Daftar akaun'}
      </button>
      <p className="mt-4 text-xs text-muted">Lupa kata laluan? Minta superadmin klinik menetapkan kata laluan baharu untuk anda.</p>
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
    if (error) setMsg({ ok: false, text: /row-level/i.test(error.message) ? 'Hanya pendaftar, admin atau superadmin boleh mengemas kini tetapan.' : error.message });
    else { setMsg({ ok: true, text: 'Tetapan disimpan. Laman web dikemas kini serta-merta.' }); if (clear) { setHours({}); setConfigured(false); } else setConfigured(true); }
  };
  const disabled = !isManagerRole(role);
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
  ['review_click', 'Klik Ulasan Google'],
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
            <Top ev="review_click" title="Sumber klik Ulasan Google" />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------- Pengguna ------------------------------------- */
type Invite = { id: string; email: string | null; full_name: string | null; role: Role; code: string; expires_at: string; used_at: string | null };
const ROLES: Role[] = ['pendaftar', 'admin', 'klinikal', 'editor', 'superadmin'];
const fmtDT = (iso: string) => new Date(iso).toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function inviteText(inv: Invite) {
  return `Jemputan Portal Kakitangan Poliklinik Flooreka Teras Jernang\n\n1. Buka ${SITE_URL}/admin\n2. Pilih "Daftar (kod jemputan)"\n3. Emel: ${inv.email || '(emel anda)'}\n4. Kod jemputan: ${inv.code}\n5. Cipta kata laluan anda sendiri (sekurang-kurangnya 8 aksara)\n\nKod sah sehingga ${fmtDT(inv.expires_at)} dan hanya boleh digunakan sekali.`;
}

function UsersAdmin({ sb, me }: { sb: SupabaseClient; me: string }) {
  const [rows, setRows] = useState<Profile[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [form, setForm] = useState<{ full_name: string; email: string; role: Role }>({ full_name: '', email: '', role: 'pendaftar' });
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<Invite | null>(null);
  const [confirmDel, setConfirmDel] = useState<Profile | null>(null);
  const [acc, setAcc] = useState<{ username: string; full_name: string; role: Role; pw: string; pw2: string }>({ username: '', full_name: '', role: 'pendaftar', pw: '', pw2: '' });
  const [accBusy, setAccBusy] = useState(false);
  const [madeAcc, setMadeAcc] = useState<{ username: string; full_name: string; role: Role } | null>(null);
  const [pwFor, setPwFor] = useState<Profile | null>(null);
  const [newPw, setNewPw] = useState('');
  const load = useCallback(() => {
    sb.from('profiles').select('id,email,full_name,role').order('created_at').then(({ data }) => setRows((data as Profile[]) || []));
    sb.from('staff_invites').select('id,email,full_name,role,code,expires_at,used_at').is('used_at', null).order('created_at', { ascending: false }).then(({ data }) => setInvites((data as Invite[]) || []));
  }, [sb]);
  useEffect(load, [load]);
  const setRole = async (id: string, role: string) => {
    const { error } = await sb.from('profiles').update({ role: role || null }).eq('id', id);
    setMsg(error ? { ok: false, text: /superadmin diperlukan/i.test(error.message) ? 'Sekurang-kurangnya seorang superadmin diperlukan.' : error.message } : { ok: true, text: 'Peranan dikemas kini.' });
    load();
  };
  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) { setMsg({ ok: false, text: 'Sila masukkan emel yang sah.' }); return; }
    setBusy(true); setMsg(null);
    const { data, error } = await sb.from('staff_invites').insert({ email: form.email.trim().toLowerCase(), full_name: form.full_name.trim() || null, role: form.role }).select('id,email,full_name,role,code,expires_at,used_at').single();
    setBusy(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setCreated(data as Invite);
    setForm({ full_name: '', email: '', role: 'pendaftar' });
    load();
  };
  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = acc.username.trim().toLowerCase();
    if (!USERNAME_RE.test(u)) { setMsg({ ok: false, text: 'Nama pengguna 2–30 aksara: huruf, nombor, titik atau sengkang sahaja (tanpa ruang).' }); return; }
    if (acc.pw.length < 8) { setMsg({ ok: false, text: 'Kata laluan mesti sekurang-kurangnya 8 aksara.' }); return; }
    if (acc.pw !== acc.pw2) { setMsg({ ok: false, text: 'Pengesahan kata laluan tidak sepadan.' }); return; }
    setAccBusy(true); setMsg(null);
    const { error } = await sb.rpc('admin_create_staff_account', { p_username: u, p_full_name: acc.full_name.trim(), p_role: acc.role, p_password: acc.pw });
    setAccBusy(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMadeAcc({ username: u, full_name: acc.full_name.trim(), role: acc.role });
    setAcc({ username: '', full_name: '', role: 'pendaftar', pw: '', pw2: '' });
    load();
  };
  const savePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwFor) return;
    if (newPw.length < 8) { setMsg({ ok: false, text: 'Kata laluan mesti sekurang-kurangnya 8 aksara.' }); return; }
    const { error } = await sb.rpc('admin_set_staff_password', { target: pwFor.id, p_password: newPw });
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: `Kata laluan baharu ditetapkan untuk ${usernameOf(pwFor.email) || pwFor.email}.` });
    setPwFor(null); setNewPw('');
  };
  const accText = (a: { username: string }) => `Akaun Portal Kakitangan Poliklinik Flooreka Teras Jernang\n\n1. Buka ${SITE_URL}/admin\n2. Nama pengguna: ${a.username}\n3. Kata laluan: (diberikan secara berasingan)\n\nSelepas log masuk, tukar kata laluan di "Akaun Saya".`;
  const delInvite = async (id: string) => { await sb.from('staff_invites').delete().eq('id', id); if (created?.id === id) setCreated(null); load(); };
  const delUser = async () => {
    if (!confirmDel) return;
    const { error } = await sb.rpc('admin_delete_user', { target: confirmDel.id });
    setMsg(error ? { ok: false, text: /superadmin diperlukan/i.test(error.message) ? 'Sekurang-kurangnya seorang superadmin diperlukan.' : error.message } : { ok: true, text: `Akaun ${confirmDel.email} telah dipadam.` });
    setConfirmDel(null);
    load();
  };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); setMsg({ ok: true, text: 'Maklumat jemputan disalin.' }); } catch { setMsg({ ok: false, text: 'Tidak dapat menyalin. Sila salin secara manual.' }); } };
  return (
    <div className="space-y-6">
      {msg && <p className={`flex gap-2 rounded-2xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'}`} role="status">{msg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />} {msg.text}</p>}
      <form onSubmit={createAccount} className="card p-6" aria-labelledby="akaun-h">
        <h2 id="akaun-h" className="flex items-center gap-2 text-xl"><AtSign className="h-5 w-5 text-brand-600" aria-hidden /> Cipta akaun dengan nama pengguna</h2>
        <p className="mt-1 text-sm text-muted">Untuk kakitangan tanpa emel. Mereka log masuk di /admin dengan nama pengguna &amp; kata laluan ini, dan boleh menukar kata laluan sendiri di Akaun Saya.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block"><span className="label">Nama pengguna *</span><input className="input" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" maxLength={30} required value={acc.username} onChange={(e) => setAcc({ ...acc, username: e.target.value })} placeholder="cth: ain" /></label>
          <label className="block"><span className="label">Nama</span><input className="input" maxLength={120} value={acc.full_name} onChange={(e) => setAcc({ ...acc, full_name: e.target.value })} /></label>
          <label className="block"><span className="label">Peranan</span>
            <select className="input" value={acc.role} onChange={(e) => setAcc({ ...acc, role: e.target.value as Role })}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
          </label>
          <label className="block"><span className="label">Kata laluan *</span><input type="password" className="input" autoComplete="new-password" minLength={8} required value={acc.pw} onChange={(e) => setAcc({ ...acc, pw: e.target.value })} /></label>
          <label className="block"><span className="label">Sahkan kata laluan *</span><input type="password" className="input" autoComplete="new-password" minLength={8} required value={acc.pw2} onChange={(e) => setAcc({ ...acc, pw2: e.target.value })} /></label>
        </div>
        <p className="mt-2 text-xs text-muted">{ROLE_HELP[acc.role]}</p>
        <button className="btn-primary mt-4" disabled={accBusy}>{accBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <UserPlus className="h-4 w-4" aria-hidden />} Cipta akaun</button>
        {madeAcc && (
          <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100" role="status">
            <p className="font-bold">Akaun dicipta: {madeAcc.full_name || madeAcc.username} ({ROLE_LABEL[madeAcc.role]})</p>
            <p className="mt-1">Nama pengguna: <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-lg font-bold text-ink-900">{madeAcc.username}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-soft min-h-[40px] px-3 py-2 text-sm" onClick={() => copy(accText(madeAcc))}><Copy className="h-4 w-4" aria-hidden /> Salin arahan</button>
              <a className="btn-wa min-h-[40px] px-3 py-2 text-sm" href={`https://wa.me/?text=${encodeURIComponent(accText(madeAcc))}`} target="_blank" rel="noopener noreferrer"><Send className="h-4 w-4" aria-hidden /> Kongsi melalui WhatsApp</a>
            </div>
            <p className="mt-2 text-xs">Arahan tidak mengandungi kata laluan – beritahu kata laluan secara berasingan.</p>
          </div>
        )}
      </form>

      <form onSubmit={invite} className="card p-6" aria-labelledby="jemput-h">
        <h2 id="jemput-h" className="flex items-center gap-2 text-xl"><UserPlus className="h-5 w-5 text-brand-600" aria-hidden /> Jemput kakitangan (dengan emel)</h2>
        <p className="mt-1 text-sm text-muted">Sistem menjana kod jemputan (sah 7 hari, sekali guna). Kakitangan mendaftar sendiri di /admin dengan emel yang sama dan mencipta kata laluan mereka sendiri.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block"><span className="label">Nama</span><input className="input" maxLength={120} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
          <label className="block"><span className="label">Emel *</span><input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="block"><span className="label">Peranan</span>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">{ROLE_HELP[form.role]}</p>
        <button className="btn-primary mt-4" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />} Cipta jemputan</button>
        {created && (
          <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100" role="status">
            <p className="font-bold">Jemputan dicipta untuk {created.email}</p>
            <p className="mt-1">Kod jemputan: <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-lg font-bold tracking-widest text-ink-900">{created.code}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-soft min-h-[40px] px-3 py-2 text-sm" onClick={() => copy(inviteText(created))}><Copy className="h-4 w-4" aria-hidden /> Salin arahan</button>
              <a className="btn-wa min-h-[40px] px-3 py-2 text-sm" href={`https://wa.me/?text=${encodeURIComponent(inviteText(created))}`} target="_blank" rel="noopener noreferrer"><Send className="h-4 w-4" aria-hidden /> Kongsi melalui WhatsApp</a>
            </div>
          </div>
        )}
      </form>

      {invites.length > 0 && (
        <section aria-labelledby="pending-h">
          <h2 id="pending-h" className="mb-3 text-xl">Jemputan belum digunakan</h2>
          <ul className="divide-y overflow-hidden rounded-3xl border border-line divide-[rgb(var(--line))]">
            {invites.map((i) => {
              const expired = new Date(i.expires_at) < new Date();
              return (
                <li key={i.id} className="flex flex-col gap-2 bg-[rgb(var(--surface))] p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{i.full_name || i.email || 'Jemputan'} <span className="text-sm font-normal text-muted">· {ROLE_LABEL[i.role]}</span></p>
                    <p className="text-sm text-muted">{i.email} · Kod <span className="font-mono font-bold">{i.code}</span> · {expired ? <span className="text-rose-600">tamat</span> : `sah hingga ${fmtDT(i.expires_at)}`}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {!expired && <button className="btn-soft min-h-[40px] px-3 py-2 text-sm" onClick={() => copy(inviteText(i))}><Copy className="h-4 w-4" aria-hidden /> Salin</button>}
                    <button className="btn-ghost min-h-[40px] px-3 py-2 text-sm text-rose-600" onClick={() => delInvite(i.id)} aria-label={`Batal jemputan ${i.email}`}><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="users-h">
        <h2 id="users-h" className="mb-3 text-xl">Kakitangan berdaftar</h2>
        <ul className="divide-y overflow-hidden rounded-3xl border border-line divide-[rgb(var(--line))]">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 bg-[rgb(var(--surface))] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1"><p className="font-semibold">{p.full_name || usernameOf(p.email) || p.email}{p.id === me && <span className="chip ml-2 bg-brand-50 px-2 py-0 text-xs dark:bg-brand-900">Anda</span>}</p><p className="text-sm text-muted">{accountLabel(p.email)}</p></div>
              <select className="input w-auto" value={p.role || ''} disabled={p.id === me} onChange={(e) => setRole(p.id, e.target.value)} aria-label={`Peranan ${p.email}`}>
                <option value="">Tiada akses</option>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                {p.role && !ROLES.includes(p.role) && <option value={p.role}>{p.role === ('emr' as Role) ? 'Sistem EMR (Flooreka Klinik) sahaja' : p.role}</option>}
              </select>
              {p.id !== me && <button className="btn-ghost min-h-[40px] px-3 py-2 text-sm" onClick={() => { setPwFor(p); setNewPw(''); }} aria-label={`Tetapkan kata laluan baharu untuk ${usernameOf(p.email) || p.email}`}><KeyRound className="h-4 w-4" aria-hidden /></button>}
              {p.id !== me && <button className="btn-ghost min-h-[40px] px-3 py-2 text-sm text-rose-600" onClick={() => setConfirmDel(p)} aria-label={`Padam akaun ${p.email}`}><Trash2 className="h-4 w-4" aria-hidden /></button>}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Kakitangan lupa kata laluan: tekan ikon kunci untuk menetapkan kata laluan baharu.</p>
      </section>

      {pwFor && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="setpw-h">
          <form onSubmit={savePw} className="card w-full max-w-md p-6">
            <h3 id="setpw-h" className="text-xl">Kata laluan baharu</h3>
            <p className="mt-1 text-sm text-muted">{pwFor.full_name || usernameOf(pwFor.email) || pwFor.email} · {accountLabel(pwFor.email)}</p>
            <label className="mt-4 block"><span className="label">Kata laluan baharu (min. 8 aksara)</span><input type="password" className="input" autoComplete="new-password" minLength={8} required autoFocus value={newPw} onChange={(e) => setNewPw(e.target.value)} /></label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setPwFor(null)}>Batal</button>
              <button className="btn-primary"><KeyRound className="h-4 w-4" aria-hidden /> Tetapkan</button>
            </div>
          </form>
        </div>
      )}

      {confirmDel && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="deluser-h">
          <div className="card max-w-md p-6">
            <h3 id="deluser-h" className="text-xl">Padam akaun ini?</h3>
            <p className="mt-2 text-muted">Akaun {usernameOf(confirmDel.email) || confirmDel.email} akan dipadam secara kekal dan tidak lagi boleh log masuk. Kandungan yang telah dicipta tidak terjejas.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setConfirmDel(null)}>Batal</button>
              <button className="btn bg-rose-600 text-white hover:bg-rose-700" onClick={delUser}><Trash2 className="h-4 w-4" aria-hidden /> Padam akaun</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------- Akaun saya ------------------------------------- */
function Account({ sb, profile }: { sb: SupabaseClient; profile: Profile & { role: Role } }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) { setMsg({ ok: false, text: 'Kata laluan mesti sekurang-kurangnya 8 aksara.' }); return; }
    if (pw !== pw2) { setMsg({ ok: false, text: 'Pengesahan kata laluan tidak sepadan.' }); return; }
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    setMsg(error ? { ok: false, text: /same|different/i.test(error.message) ? 'Kata laluan baharu mesti berbeza daripada yang lama.' : error.message } : { ok: true, text: 'Kata laluan berjaya ditukar.' });
    if (!error) { setPw(''); setPw2(''); }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-6">
        <h2 className="text-xl">Maklumat akaun</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div><dt className="text-muted">Nama</dt><dd className="font-semibold">{profile.full_name || '—'}</dd></div>
          <div><dt className="text-muted">{usernameOf(profile.email) ? 'Nama pengguna' : 'Emel'}</dt><dd className="font-semibold">{usernameOf(profile.email) || profile.email}</dd></div>
          <div><dt className="text-muted">Peranan</dt><dd className="font-semibold">{ROLE_LABEL[profile.role]}</dd><dd className="text-muted">{ROLE_HELP[profile.role]}</dd></div>
        </dl>
      </div>
      <form onSubmit={save} className="card p-6" aria-labelledby="pw-h">
        <h2 id="pw-h" className="flex items-center gap-2 text-xl"><KeyRound className="h-5 w-5 text-brand-600" aria-hidden /> Tukar kata laluan</h2>
        <label className="mt-4 block"><span className="label">Kata laluan baharu</span><input type="password" className="input" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <label className="mt-4 block"><span className="label">Sahkan kata laluan baharu</span><input type="password" className="input" autoComplete="new-password" minLength={8} required value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
        {msg && <p className={`mt-4 flex gap-2 text-sm ${msg.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}`} role="status">{msg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />} {msg.text}</p>}
        <button className="btn-primary mt-5" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Simpan kata laluan</button>
      </form>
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
          {role !== 'editor' && <li><strong>Dokumen Klinik</strong> – surat rujukan, kuarantin, menjaga anak, laporan makmal & dadah urin, pemeriksaan kesihatan; cetak atau kongsi PDF melalui WhatsApp (maklumat pesakit tidak disimpan).</li>}
          <li><strong>Promosi & Pengumuman</strong> – tambah poster, harga, tarikh mula/tamat, atau hebahan cuti umum; yang tamat disembunyikan secara automatik{!isManagerRole(role) && ' (pendaftar/admin sahaja)'}.</li>
          <li><strong>Waktu Operasi & Tetapan</strong> – kemas kini waktu operasi dan hebahan kecemasan{!isManagerRole(role) && ' (pendaftar/admin sahaja)'}.</li>
          <li><strong>Artikel, Hebahan Kesihatan, Kuiz, Tip</strong> – simpan sebagai Draf → Untuk Semakan → admin (doktor) menerbitkan.</li>
          <li><strong>Perkhidmatan</strong> – tandakan “Disahkan” hanya selepas pengesahan pihak klinik.</li>
          {role === 'superadmin' && <li><strong>Pengguna & Jemputan</strong> – jemput pendaftar/kakitangan baharu dan urus peranan.</li>}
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
  const [section, setSection] = useState<string | null>(null);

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
        <p className="mt-2 text-muted">Akaun {usernameOf(session.user.email) || session.user.email} belum diberi peranan. Sila hubungi superadmin klinik.</p>
        <button className="btn-ghost mt-6" onClick={() => sb.auth.signOut()}><LogOut className="h-4 w-4" aria-hidden /> Log keluar</button>
      </div>
    );
  }
  const role = profile.role;
  const staffNav = role !== 'klinikal';
  const docNav = role === 'superadmin' || role === 'admin' || role === 'pendaftar' || role === 'klinikal';
  const dokumen = { id: 'dokumen', title: 'Dokumen Klinik', icon: <FileText className="h-5 w-5" aria-hidden /> };
  const mounjaro = { id: 'mounjaro', title: 'Program Mounjaro', icon: <TrendingDown className="h-5 w-5" aria-hidden /> };
  const resNav = (id: string) => {
    const r = RESOURCES.find((x) => x.id === id)!;
    return { id: r.id, title: r.title, icon: <Icon name={r.icon} className="h-5 w-5" /> };
  };
  const nav = [
    ...(staffNav
      ? [
          { id: 'ringkasan', title: 'Ringkasan', icon: <LayoutDashboard className="h-5 w-5" aria-hidden /> },
          ...(docNav ? [dokumen, mounjaro] : []),
          resNav('promosi'),
          { id: 'tetapan', title: 'Waktu Operasi & Tetapan', icon: <Clock className="h-5 w-5" aria-hidden /> },
          ...['ruang-menunggu', 'perkhidmatan', 'doktor', 'artikel', 'hebahan', 'kuiz', 'tip'].map(resNav),
          { id: 'statistik', title: 'Statistik Penggunaan', icon: <BarChart3 className="h-5 w-5" aria-hidden /> },
        ]
      : docNav ? [dokumen, mounjaro] : []),
    ...(role === 'superadmin' ? [{ id: 'pengguna', title: 'Pengguna & Jemputan', icon: <Users className="h-5 w-5" aria-hidden /> }] : []),
    { id: 'akaun', title: 'Akaun Saya', icon: <UserCog className="h-5 w-5" aria-hidden /> },
  ];
  // Bahagian awal: ?bahagian=<id> atau bahagian pertama yang dibenarkan
  const wanted = section ?? (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('bahagian') : null);
  const active = nav.find((n) => n.id === wanted)?.id ?? nav[0].id;
  const res = RESOURCES.find((r) => r.id === active);
  const current = nav.find((n) => n.id === active)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
      <aside className="space-y-3 lg:sticky lg:top-28 lg:self-start">
        <div className="card p-4">
          <p className="truncate font-bold">{profile.full_name || usernameOf(profile.email) || profile.email}</p>
          <p className="text-sm text-muted">{ROLE_LABEL[role]}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/" className="btn-ghost min-h-[40px] flex-1 px-3 py-2 text-sm" target="_blank"><ExternalLink className="h-4 w-4" aria-hidden /> Laman</Link>
            <button className="btn-ghost min-h-[40px] flex-1 px-3 py-2 text-sm" onClick={() => sb.auth.signOut()}><LogOut className="h-4 w-4" aria-hidden /> Keluar</button>
          </div>
        </div>
        <nav aria-label="Menu admin" className="card no-scrollbar flex gap-1 overflow-x-auto p-2 lg:flex-col">
          {nav.map((n) => (
            <button key={n.id} onClick={() => setSection(n.id)} aria-current={active === n.id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${active === n.id ? 'bg-brand-600 text-white' : 'hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
              {n.icon} {n.title}
            </button>
          ))}
        </nav>
      </aside>
      <section aria-labelledby="admin-h">
        <h1 id="admin-h" className="mb-5 text-3xl">{current.title}</h1>
        {active === 'ringkasan' && <Overview sb={sb} role={role} go={setSection} />}
        {active === 'tetapan' && <SettingsEditor sb={sb} role={role} />}
        {active === 'dokumen' && docNav && <DocumentsPanel sb={sb} canManage={isManagerRole(role)} />}
        {active === 'mounjaro' && docNav && <MounjaroPanel sb={sb} canDelete={isAdminRole(role)} />}
        {active === 'statistik' && <Stats sb={sb} />}
        {active === 'pengguna' && role === 'superadmin' && <UsersAdmin sb={sb} me={profile.id} />}
        {active === 'akaun' && <Account sb={sb} profile={{ ...profile, role }} />}
        {res && staffNav && <ResourceManager key={res.id} sb={sb} res={res} role={role} />}
      </section>
    </div>
  );
}
