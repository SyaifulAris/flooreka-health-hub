'use client';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Scale, Ruler, Activity, Cake, Baby, HeartPulse, Info, AlertTriangle, ShieldCheck } from 'lucide-react';

const TABS = [
  { id: 'bmi', name: 'BMI Dewasa', icon: Scale },
  { id: 'berat-rujukan', name: 'Berat Badan Rujukan', icon: Ruler },
  { id: 'whtr', name: 'Nisbah Pinggang-Tinggi', icon: Activity },
  { id: 'umur', name: 'Kalkulator Umur', icon: Cake },
  { id: 'tarikh-bersalin', name: 'Tarikh Jangkaan Bersalin', icon: Baby },
  { id: 'tekanan-darah', name: 'Kategori Tekanan Darah', icon: HeartPulse },
] as const;
type TabId = (typeof TABS)[number]['id'];

const num = (v: string) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) ? n : NaN; };

function Field({ label, unit, value, onChange, min, max, step = 'any', id, hint }: { label: string; unit?: string; value: string; onChange: (v: string) => void; min: number; max: number; step?: string; id: string; hint?: string }) {
  const n = num(value);
  const invalid = value !== '' && (!Number.isFinite(n) || n < min || n > max);
  return (
    <label htmlFor={id} className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input id={id} inputMode="decimal" type="number" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)}
          className={`input pr-16 text-lg ${invalid ? 'border-rose-400 focus:border-rose-500' : ''}`} aria-invalid={invalid} aria-describedby={`${id}-h`} />
        {unit && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">{unit}</span>}
      </div>
      <span id={`${id}-h`} className={`mt-1 block text-xs ${invalid ? 'text-rose-600' : 'text-muted'}`}>{invalid ? `Masukkan nilai antara ${min} dan ${max}.` : hint}</span>
    </label>
  );
}

function Result({ tone, title, children }: { tone: 'good' | 'warn' | 'bad' | 'info'; title: ReactNode; children?: ReactNode }) {
  const cls = { good: 'bg-emerald-50 text-emerald-950 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-50 dark:ring-emerald-800', warn: 'bg-amber-50 text-amber-950 ring-amber-200 dark:bg-amber-950 dark:text-amber-50 dark:ring-amber-800', bad: 'bg-rose-50 text-rose-950 ring-rose-200 dark:bg-rose-950 dark:text-rose-50 dark:ring-rose-800', info: 'bg-brand-50 text-brand-950 ring-brand-200 dark:bg-brand-950 dark:text-brand-50 dark:ring-brand-800' }[tone];
  return <div className={`mt-5 animate-fadeup rounded-2xl p-5 ring-1 ${cls}`} role="status" aria-live="polite"><div className="text-xl font-extrabold">{title}</div>{children && <div className="mt-2 space-y-1">{children}</div>}</div>;
}

function Limits({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 rounded-2xl border border-line p-4 text-sm text-muted">
      <p className="mb-1 flex items-center gap-2 font-bold text-[rgb(var(--text))]"><Info className="h-4 w-4" aria-hidden /> Batasan penggunaan</p>
      {children}
    </div>
  );
}

/* --------------------------------- BMI --------------------------------- */
const BMI_CATS = [
  { max: 18.5, name: 'Kurang berat badan', tone: 'warn' as const, color: '#60a5fa' },
  { max: 23.0, name: 'Normal', tone: 'good' as const, color: '#22c55e' },
  { max: 27.5, name: 'Berat badan berlebihan', tone: 'warn' as const, color: '#facc15' },
  { max: 35.0, name: 'Obes Kelas I', tone: 'bad' as const, color: '#fb923c' },
  { max: 40.0, name: 'Obes Kelas II', tone: 'bad' as const, color: '#f87171' },
  { max: Infinity, name: 'Obes Kelas III', tone: 'bad' as const, color: '#dc2626' },
];
function BMI() {
  const [w, setW] = useState(''); const [h, setH] = useState(''); const [ok, setOk] = useState(false);
  const wn = num(w), hn = num(h) / 100;
  const valid = wn >= 20 && wn <= 300 && hn >= 1.0 && hn <= 2.5 && ok;
  const bmi = valid ? wn / (hn * hn) : NaN;
  const cat = BMI_CATS.find((c) => bmi < c.max)!;
  const pos = Math.min(100, Math.max(0, ((bmi - 14) / (42 - 14)) * 100));
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="bmi-w" label="Berat badan" unit="kg" value={w} onChange={setW} min={20} max={300} hint="Contoh: 65" />
        <Field id="bmi-h" label="Tinggi" unit="cm" value={h} onChange={setH} min={100} max={250} hint="Contoh: 160" />
      </div>
      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 border-line">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-brand-600" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        <span>Saya berumur <strong>18 tahun ke atas</strong> dan <strong>tidak mengandung</strong>.</span>
      </label>
      {!ok && (w || h) && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">Klasifikasi BMI dewasa tidak sesuai untuk kanak-kanak, remaja bawah 18 tahun atau wanita mengandung. Sila rujuk doktor atau petugas kesihatan.</p>}
      {valid && (
        <Result tone={cat.tone} title={<>BMI anda: {bmi.toFixed(1)} kg/m² – {cat.name}</>}>
          <div className="relative mt-3 h-4 overflow-hidden rounded-full" style={{ background: 'linear-gradient(90deg,#60a5fa 0 16%,#22c55e 16% 32%,#facc15 32% 48%,#fb923c 48% 75%,#f87171 75% 93%,#dc2626 93%)' }} aria-hidden>
            <span className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded bg-ink-900 ring-2 ring-white" style={{ left: `${pos}%` }} />
          </div>
          <p className="text-sm">Julat berat badan rujukan bagi tinggi anda: <strong>{(18.5 * hn * hn).toFixed(1)} – {(22.9 * hn * hn).toFixed(1)} kg</strong> (BMI 18.5–22.9).</p>
          {cat.tone !== 'good' && <p className="text-sm">Bincang dengan doktor untuk penilaian risiko kesihatan yang lebih menyeluruh.</p>}
        </Result>
      )}
      <table className="mt-5 w-full text-sm">
        <caption className="mb-2 text-left font-bold">Klasifikasi BMI dewasa Malaysia (CPG Pengurusan Obesiti, KKM)</caption>
        <tbody>
          {[['Kurang berat badan', '< 18.5'], ['Normal', '18.5 – 22.9'], ['Berat badan berlebihan', '23.0 – 27.4'], ['Obes Kelas I', '27.5 – 34.9'], ['Obes Kelas II', '35.0 – 39.9'], ['Obes Kelas III', '≥ 40.0']].map(([n, r]) => (
            <tr key={n} className="border-b border-line"><td className="py-1.5">{n}</td><td className="py-1.5 text-right tabular-nums">{r}</td></tr>
          ))}
        </tbody>
      </table>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>BMI ialah alat saringan, bukan diagnosis. Ia tidak membezakan otot dan lemak.</li>
          <li>Tidak sesuai untuk kanak-kanak dan remaja (gunakan carta BMI-mengikut-umur), wanita mengandung, atlet berotot atau individu dengan bengkak badan.</li>
          <li>Titik potong ini khusus untuk populasi Asia/Malaysia.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* ---------------------------- BERAT RUJUKAN ---------------------------- */
function RefWeight() {
  const [h, setH] = useState('');
  const hn = num(h) / 100;
  const valid = hn >= 1.0 && hn <= 2.5;
  return (
    <div>
      <div className="max-w-sm"><Field id="rw-h" label="Tinggi (dewasa 18 tahun ke atas)" unit="cm" value={h} onChange={setH} min={100} max={250} hint="Contoh: 165" /></div>
      {valid && (
        <Result tone="info" title={<>Berat badan rujukan: {(18.5 * hn * hn).toFixed(1)} – {(22.9 * hn * hn).toFixed(1)} kg</>}>
          <p className="text-sm">Julat ini sepadan dengan BMI 18.5–22.9 kg/m² (julat normal bagi orang dewasa Malaysia). Titik tengah: {(20.7 * hn * hn).toFixed(1)} kg.</p>
        </Result>
      )}
      <Limits>
        <p>Berat badan rujukan ialah panduan umum bagi orang dewasa sahaja. Sasaran berat badan individu perlu ditentukan bersama doktor atau pegawai dietetik, terutamanya bagi warga emas, individu berpenyakit kronik dan wanita mengandung.</p>
      </Limits>
    </div>
  );
}

/* --------------------------------- WHtR --------------------------------- */
function WHtR() {
  const [waist, setWaist] = useState(''); const [h, setH] = useState(''); const [sex, setSex] = useState<'L' | 'P' | ''>('');
  const wn = num(waist), hn = num(h);
  const valid = wn >= 40 && wn <= 200 && hn >= 100 && hn <= 250;
  const r = valid ? wn / hn : NaN;
  const wcLimit = sex === 'L' ? 90 : sex === 'P' ? 80 : null;
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="wh-w" label="Lilit pinggang" unit="cm" value={waist} onChange={setWaist} min={40} max={200} hint="Ukur di pertengahan antara rusuk terbawah dan tulang pinggul" />
        <Field id="wh-h" label="Tinggi" unit="cm" value={h} onChange={setH} min={100} max={250} />
        <fieldset>
          <legend className="label">Jantina (pilihan)</legend>
          <div className="flex gap-2">
            {[['L', 'Lelaki'], ['P', 'Perempuan']].map(([v, l]) => (
              <button key={v} type="button" aria-pressed={sex === v} onClick={() => setSex(sex === v ? '' : (v as 'L' | 'P'))} className={`min-h-[48px] flex-1 rounded-2xl font-semibold ${sex === v ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100'}`}>{l}</button>
            ))}
          </div>
        </fieldset>
      </div>
      {valid && (
        <Result tone={r >= 0.6 ? 'bad' : r >= 0.5 ? 'warn' : 'good'} title={<>Nisbah pinggang-tinggi: {r.toFixed(2)}</>}>
          <p>{r >= 0.5 ? 'Nisbah 0.5 atau lebih menunjukkan pengumpulan lemak di perut dan risiko kardiometabolik yang lebih tinggi.' : 'Nisbah kurang daripada 0.5 – sasaran umum ialah lilit pinggang kurang separuh daripada tinggi.'}</p>
          {wcLimit && <p className="text-sm">Lilit pinggang: {wn} cm {wn >= wcLimit ? `– melebihi had ${wcLimit} cm bagi ${sex === 'L' ? 'lelaki' : 'wanita'} dewasa Malaysia (obesiti abdomen).` : `– di bawah had ${wcLimit} cm bagi ${sex === 'L' ? 'lelaki' : 'wanita'} dewasa Malaysia.`}</p>}
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Sesuai untuk orang dewasa. Tidak sesuai untuk wanita mengandung.</li>
          <li>Ketepatan bergantung pada teknik pengukuran lilit pinggang (ukur selepas menghembus nafas secara biasa).</li>
          <li>Had lilit pinggang Malaysia: lelaki ≥ 90 cm, wanita ≥ 80 cm.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* --------------------------------- UMUR --------------------------------- */
function diffYMD(a: Date, b: Date) {
  let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
  if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}
const todayLocal = () => { const s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }); const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const parseDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return y && m && d ? new Date(y, m - 1, d) : null; };
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmtD = (d: Date) => d.toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function Age() {
  const [dob, setDob] = useState('');
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(todayLocal()), []);
  const b = parseDate(dob);
  const valid = b && today && b <= today && today.getFullYear() - b.getFullYear() <= 130;
  const r = valid ? diffYMD(b!, today!) : null;
  const days = valid ? Math.round((today!.getTime() - b!.getTime()) / 86400000) : 0;
  let next: Date | null = null;
  if (valid) { next = new Date(today!.getFullYear(), b!.getMonth(), b!.getDate()); if (next < today!) next.setFullYear(next.getFullYear() + 1); }
  return (
    <div>
      <label className="block max-w-sm"><span className="label">Tarikh lahir</span><input type="date" className="input text-lg" value={dob} onChange={(e) => setDob(e.target.value)} max={today ? ymd(today) : undefined} /></label>
      {dob && !valid && <p className="mt-2 text-sm text-rose-600">Sila masukkan tarikh lahir yang sah (tidak melebihi hari ini).</p>}
      {r && (
        <Result tone="info" title={<>Umur: {r.y} tahun, {r.m} bulan, {r.d} hari</>}>
          <p className="text-sm">Jumlah hari: {days.toLocaleString('ms-MY')} hari · Jumlah bulan: {r.y * 12 + r.m} bulan</p>
          {next && <p className="text-sm">Hari jadi seterusnya: {fmtD(next)} ({Math.round((next.getTime() - today!.getTime()) / 86400000) || 'hari ini! 🎂'}{Math.round((next.getTime() - today!.getTime()) / 86400000) ? ' hari lagi' : ''})</p>}
        </Result>
      )}
      <Limits><p>Tarikh lahir tidak disimpan atau dihantar ke mana-mana pelayan. Pengiraan menggunakan tarikh semasa waktu Malaysia.</p></Limits>
    </div>
  );
}

/* ---------------------------- TARIKH BERSALIN ---------------------------- */
function EDD() {
  const [lmp, setLmp] = useState(''); const [cycle, setCycle] = useState('28');
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(todayLocal()), []);
  const l = parseDate(lmp); const c = num(cycle);
  const ageDays = l && today ? Math.round((today.getTime() - l.getTime()) / 86400000) : -1;
  const valid = l && today && c >= 21 && c <= 35 && ageDays >= 0 && ageDays <= 44 * 7;
  const edd = valid ? new Date(l!.getTime() + (280 + (c - 28)) * 86400000) : null;
  const ga = valid ? ageDays - (c - 28) : 0;
  const weeks = Math.floor(Math.max(0, ga) / 7), days = Math.max(0, ga) % 7;
  const tri = weeks < 14 ? 'Trimester pertama' : weeks < 28 ? 'Trimester kedua' : 'Trimester ketiga';
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Hari pertama haid terakhir (LMP)</span><input type="date" className="input text-lg" value={lmp} onChange={(e) => setLmp(e.target.value)} max={today ? ymd(today) : undefined} /></label>
        <Field id="edd-c" label="Purata panjang kitaran haid" unit="hari" value={cycle} onChange={setCycle} min={21} max={35} step="1" hint="Biasanya 28 hari" />
      </div>
      {lmp && !valid && <p className="mt-2 text-sm text-rose-600">Sila semak tarikh (dalam tempoh 44 minggu lepas) dan kitaran haid (21–35 hari).</p>}
      {edd && (
        <Result tone="info" title={<>Anggaran tarikh bersalin: {fmtD(edd)}</>}>
          <p className="text-sm">Anggaran usia kandungan hari ini: <strong>{weeks} minggu {days} hari</strong> ({tri}).</p>
          <p className="text-sm">Kaedah: Peraturan Naegele (LMP + 280 hari), diselaraskan mengikut panjang kitaran haid.</p>
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Hanya anggaran. Kebanyakan bayi dilahirkan antara minggu ke-37 hingga ke-42.</li>
          <li>Kurang tepat jika kitaran haid tidak teratur, tidak pasti tarikh LMP, atau baru berhenti pil perancang.</li>
          <li>Tarikh jangkaan bersalin rasmi ditentukan oleh doktor, biasanya disahkan melalui imbasan ultrabunyi awal.</li>
          <li>Daftar pemeriksaan antenatal secepat mungkin selepas mengetahui anda hamil.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* ---------------------------- TEKANAN DARAH ---------------------------- */
const BP_CATS = [
  { name: 'Optimum', s: 120, d: 80, tone: 'good' as const, text: 'Teruskan gaya hidup sihat dan ukur tekanan darah secara berkala.' },
  { name: 'Normal', s: 130, d: 85, tone: 'good' as const, text: 'Teruskan gaya hidup sihat dan ukur semula sekurang-kurangnya setahun sekali.' },
  { name: 'Normal tinggi', s: 140, d: 90, tone: 'warn' as const, text: 'Amalkan gaya hidup sihat dan bincang dengan doktor tentang pemantauan berkala.' },
  { name: 'Hipertensi Peringkat 1', s: 160, d: 100, tone: 'bad' as const, text: 'Bacaan ini perlu disahkan oleh doktor melalui beberapa bacaan pada hari berbeza.' },
  { name: 'Hipertensi Peringkat 2', s: 180, d: 110, tone: 'bad' as const, text: 'Sila berjumpa doktor untuk penilaian dalam masa terdekat.' },
  { name: 'Hipertensi Peringkat 3', s: Infinity, d: Infinity, tone: 'bad' as const, text: 'Sila dapatkan penilaian doktor dengan segera.' },
];
function BP() {
  const [s, setS] = useState(''); const [d, setD] = useState('');
  const sn = num(s), dn = num(d);
  const valid = sn >= 60 && sn <= 260 && dn >= 30 && dn <= 160 && sn > dn;
  const idx = valid ? Math.max(BP_CATS.findIndex((c) => sn < c.s), BP_CATS.findIndex((c) => dn < c.d)) : -1;
  const cat = BP_CATS[idx];
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="bp-s" label="Sistolik (nombor atas)" unit="mmHg" value={s} onChange={setS} min={60} max={260} step="1" />
        <Field id="bp-d" label="Diastolik (nombor bawah)" unit="mmHg" value={d} onChange={setD} min={30} max={160} step="1" />
      </div>
      {s && d && !valid && <p className="mt-2 text-sm text-rose-600">Sila semak bacaan. Sistolik mesti lebih tinggi daripada diastolik.</p>}
      {cat && (
        <Result tone={cat.tone} title={<>{sn}/{dn} mmHg – {cat.name}</>}>
          <p>{cat.text}</p>
          {sn >= 180 || dn >= 110 ? (
            <p className="flex gap-2 font-semibold"><AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> Jika disertai sakit dada, sesak nafas, sakit kepala teruk, kelemahan anggota, pertuturan pelat atau penglihatan kabur – hubungi 999 atau pergi ke Jabatan Kecemasan segera.</p>
          ) : null}
        </Result>
      )}
      <table className="mt-5 w-full text-sm">
        <caption className="mb-2 text-left font-bold">Klasifikasi tekanan darah dewasa (CPG Pengurusan Hipertensi, KKM 2018)</caption>
        <thead><tr className="border-b border-line text-left"><th className="py-1.5">Kategori</th><th className="py-1.5 text-right">Sistolik</th><th className="py-1.5 text-right">Diastolik</th></tr></thead>
        <tbody>
          {[['Optimum', '< 120', '< 80'], ['Normal', '120 – 129', '80 – 84'], ['Normal tinggi', '130 – 139', '85 – 89'], ['Peringkat 1', '140 – 159', '90 – 99'], ['Peringkat 2', '160 – 179', '100 – 109'], ['Peringkat 3', '≥ 180', '≥ 110']].map(([n, a, b]) => (
            <tr key={n} className="border-b border-line"><td className="py-1.5">{n}</td><td className="py-1.5 text-right tabular-nums">{a}</td><td className="py-1.5 text-right tabular-nums">{b}</td></tr>
          ))}
        </tbody>
      </table>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Panduan interpretasi untuk orang dewasa sahaja. Jika sistolik dan diastolik jatuh dalam kategori berbeza, kategori yang lebih tinggi digunakan.</li>
          <li>Diagnosis hipertensi memerlukan beberapa bacaan pada hari berbeza oleh petugas kesihatan. Satu bacaan tidak mencukupi.</li>
          <li>Ukur selepas duduk berehat 5 minit, kaki tidak bersilang dan lengan disokong paras jantung.</li>
          <li>Kalkulator ini tidak memberi diagnosis atau cadangan ubat.</li>
        </ul>
      </Limits>
    </div>
  );
}

const COMP: Record<TabId, () => React.JSX.Element> = { bmi: BMI, 'berat-rujukan': RefWeight, whtr: WHtR, umur: Age, 'tarikh-bersalin': EDD, 'tekanan-darah': BP };

export function Calculators() {
  const [tab, setTab] = useState<TabId>('bmi');
  useEffect(() => {
    const h = window.location.hash.slice(1) as TabId;
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const choose = (id: TabId) => { setTab(id); history.replaceState(null, '', `#${id}`); };
  const C = useMemo(() => COMP[tab], [tab]);
  const current = TABS.find((t) => t.id === tab)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <nav aria-label="Pilih kalkulator" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => choose(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left font-semibold transition ${tab === t.id ? 'bg-brand-600 text-white shadow-soft' : 'bg-[rgb(var(--surface))] ring-1 ring-[rgb(var(--line))] hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
            <t.icon className="h-5 w-5 shrink-0" aria-hidden /> {t.name}
          </button>
        ))}
        <p className="hidden items-start gap-2 rounded-2xl bg-brand-50 p-4 text-xs text-brand-900 dark:bg-brand-950 dark:text-brand-100 lg:flex">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden /> Semua pengiraan dibuat dalam peranti anda. Tiada data dihantar atau disimpan.
        </p>
      </nav>
      <section className="card p-6 sm:p-8" aria-labelledby="calc-title">
        <h2 id="calc-title" className="mb-5 flex items-center gap-3 text-2xl"><current.icon className="h-7 w-7 text-brand-600" aria-hidden /> {current.name}</h2>
        <C key={tab} />
      </section>
    </div>
  );
}
