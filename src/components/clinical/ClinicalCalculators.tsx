'use client';
/**
 * KALKULATOR KLINIKAL – rujukan untuk anggota kesihatan (halaman awam /kalkulator/klinikal).
 * Diadaptasi daripada kalkulator Klinik Kesihatan Buloh Kasap (kkbulohkasap.com) dan
 * rujukan yang dinyatakan pada setiap kalkulator. Semua pengiraan dalam pelayar;
 * tiada input pesakit dihantar atau disimpan. Sahkan semua dos secara klinikal.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Activity, AlertTriangle, Baby, Ban, Droplet, FlaskConical, HeartPulse, Pill, ShieldAlert, Siren, Stethoscope, Syringe, Thermometer, Wind } from 'lucide-react';
import { Check, Choice, Field, Limits, Result, ScoreBar, num } from '../tools/calc-ui';
import { egfrCkdEpi2021, ckdStage, fib4, framingham2008, hollidaySegarHour, hollidaySegarDay, devineIbw, estWeightApls, estWeightOldApls, paedsDose, alertsFor, PAEDS_DRUGS, PAEDS_GROUPS, type PaedsGroup, type AgeAlert, SALB_STOCKS, IPRA_STOCKS, nebSalbutamolMg, nebIpraOptions, nebIpraDefault, nebMix, AGE_WARNINGS } from '@/lib/clinical-calc';

const r1 = (n: number) => (Math.round(n * 10) / 10).toString();
const r0 = (n: number) => Math.round(n).toString();

type Child = { years: string; months: string; weight: string };

/* ----------------------------- Panel pesakit kanak-kanak ----------------------------- */
function ChildPanel({ child, setChild }: { child: Child; setChild: (c: Child) => void }) {
  const [formula, setFormula] = useState<'baru' | 'lama'>('baru');
  const y = num(child.years) || 0, m = num(child.months) || 0;
  const totalM = y * 12 + m;
  const est = formula === 'baru' ? estWeightApls(totalM) : estWeightOldApls(totalM);
  return (
    <div className="rounded-2xl border border-line bg-brand-50/50 p-4 dark:bg-brand-950/40">
      <p className="mb-3 flex items-center gap-2 font-bold"><Baby className="h-5 w-5 text-brand-600" aria-hidden /> Pesakit kanak-kanak</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field id="ch-y" label="Umur (tahun)" value={child.years} onChange={(v) => setChild({ ...child, years: v })} min={0} max={18} step="1" />
        <Field id="ch-m" label="+ bulan" value={child.months} onChange={(v) => setChild({ ...child, months: v })} min={0} max={11} step="1" />
        <Field id="ch-w" label="Berat badan sebenar" unit="kg" value={child.weight} onChange={(v) => setChild({ ...child, weight: v })} min={0.5} max={120} hint="Gunakan berat yang ditimbang jika ada" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Tiada berat? Anggaran ikut umur:</span>
        <select className="input w-auto py-1.5 text-sm" value={formula} onChange={(e) => setFormula(e.target.value as 'baru' | 'lama')} aria-label="Formula anggaran berat">
          <option value="baru">APLS baharu (0–12 tahun)</option>
          <option value="lama">APLS lama / MPP 5th Ed (0–10 tahun)</option>
        </select>
        {est !== null && (child.years !== '' || child.months !== '') ? (
          <button type="button" className="btn-soft min-h-[40px] px-3 py-1.5 text-sm" onClick={() => setChild({ ...child, weight: r1(est) })}>
            Guna anggaran {r1(est)} kg
          </button>
        ) : (
          <span className="text-muted">{child.years || child.months ? 'Formula tidak sesuai untuk umur ini.' : 'Masukkan umur dahulu.'}</span>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------- Dos pediatrik ----------------------------------- */
function AlertLine({ a }: { a: AgeAlert }) {
  const stop = a.level === 'stop';
  return (
    <p className={`flex gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ${stop ? 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-100'}`}>
      {stop ? <Ban className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
      <span><span className="sr-only">{stop ? 'Jangan: ' : 'Berhati-hati: '}</span>{a.text}</span>
    </p>
  );
}

function PaedsDoses({ child }: { child: Child }) {
  const [group, setGroup] = useState<PaedsGroup | 'semua'>('semua');
  const w = num(child.weight);
  const ageM = (num(child.years) || 0) * 12 + (num(child.months) || 0);
  const hasAge = child.years !== '' || child.months !== '';
  const valid = w >= 0.5 && w <= 120;
  const list = PAEDS_DRUGS.filter((d) => group === 'semua' || d.groups.includes(group));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tapis kumpulan ubat">
        {[{ id: 'semua' as const, name: 'Semua' }, ...PAEDS_GROUPS].map((g) => (
          <button key={g.id} type="button" onClick={() => setGroup(g.id)} aria-pressed={group === g.id}
            className={`chip min-h-[40px] ${group === g.id ? 'bg-brand-600 text-white' : 'bg-[rgb(var(--surface))] ring-1 ring-[rgb(var(--line))]'}`}>{g.name}</button>
        ))}
      </div>
      {!valid && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Masukkan berat badan (atau guna anggaran) untuk mengira dos.</p>}
      {!hasAge && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Masukkan <strong>umur</strong> juga – sesetengah ubat ada had umur (contoh: tidak boleh bawah 2 tahun) dan dos tetap ikut umur.</p>}
      <ul className="space-y-3">
        {list.map((d) => {
          const out = valid ? paedsDose(d, w, hasAge ? ageM : null) : null;
          const alerts = alertsFor(d, hasAge ? ageM : null, valid ? w : null);
          const blocked = !!out?.warn || alerts.some((a) => a.level === 'stop');
          const ageLimits = !hasAge ? (d.alerts || []).filter((a) => a.level === 'stop' && a.toM !== undefined && a.fromM === undefined) : [];
          return (
            <li key={d.id} className={`rounded-2xl border p-4 ${blocked ? 'border-rose-300 dark:border-rose-800' : 'border-line'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-bold">{d.name} <span className="font-normal text-muted">· {d.indication}</span></p>
                <span className="text-xs text-muted">{d.rule}</span>
              </div>
              {out ? (
                <div className="mt-2 space-y-1.5">
                  {out.warn ? (
                    <AlertLine a={{ level: 'stop', text: out.warn }} />
                  ) : (
                    <>
                      <p className={`text-lg font-extrabold ${blocked ? 'text-ink-500 line-through decoration-rose-500 dark:text-ink-400' : 'text-brand-800 dark:text-brand-200'}`}>
                        {out.dose}{out.capped && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-xs font-bold text-amber-900 no-underline">dos maksimum</span>}
                      </p>
                      {out.volumes.length > 0 && <p className="text-sm">{out.volumes.join(' · ')}</p>}
                      {out.freq && <p className="text-sm text-muted">{out.freq}</p>}
                    </>
                  )}
                  {alerts.map((a, i) => <AlertLine key={i} a={a} />)}
                </div>
              ) : null}
              {ageLimits.length > 0 && <p className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">Had umur: {ageLimits.map((a) => a.text).join(' ')}</p>}
              {d.note && <p className="mt-1 text-xs text-muted">{d.note}</p>}
              {d.src && <p className="mt-0.5 text-xs text-muted">Sumber: {d.src}</p>}
            </li>
          );
        })}
      </ul>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Dos asas mengikut kalkulator Paediatric Dosing KK Buloh Kasap (MPP / APLS). Asma, nebuliser dan prednisolone dikemas kini mengikut <em>Paediatric Protocols for Malaysian Hospitals</em> 5th Ed (MPAeds 2026). Antihistamin dan ibuprofen mengikut label produk (SmPC).</li>
          <li>Semak indikasi, kontraindikasi, alahan, fungsi ginjal/hati dan sisipan produk yang digunakan sebelum preskripsi. Isipadu dibundarkan kepada 0.1 ml – pastikan kekuatan sirap sepadan dengan stok klinik.</li>
          <li>Amaran umur dipaparkan apabila umur dimasukkan. Lihat juga tab “Ubat Dielak Ikut Umur”.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* ----------------------------------- Campuran nebuliser ----------------------------------- */
function NebMix({ child }: { child: Child }) {
  const hasAge = child.years !== '' || child.months !== '';
  const ageM = (num(child.years) || 0) * 12 + (num(child.months) || 0);
  const [salbStock, setSalbStock] = useState<string>('resp');
  const [ipraStock, setIpraStock] = useState<string>('sol');
  const [salbMg, setSalbMg] = useState<number | null>(null);
  const [ipraMcg, setIpraMcg] = useState<number | null>(null);
  const [total, setTotal] = useState<number>(4);
  const sMg = salbMg ?? (hasAge ? nebSalbutamolMg(ageM) : 0);
  const iMcg = ipraMcg ?? (hasAge ? nebIpraDefault(ageM) : 0);
  const ss = SALB_STOCKS.find((x) => x.id === salbStock)!;
  const is = IPRA_STOCKS.find((x) => x.id === ipraStock)!;
  const mix = nebMix({ salbMg: sMg, salbMgPerMl: ss.mgPerMl, ipraMcg: iMcg, ipraMcgPerMl: is.mcgPerMl, totalMl: total });
  const ipraOpts = hasAge ? nebIpraOptions(ageM) : [125, 250, 500];
  const sDefault = hasAge ? nebSalbutamolMg(ageM) : null;
  return (
    <div className="space-y-4">
      {!hasAge && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Masukkan umur kanak-kanak – dos nebuliser ditentukan ikut umur (MPP 5th Ed).</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Choice name="neb-salb" legend="Salbutamol" hint={sDefault ? `Dos MPP untuk umur ini: ${sDefault} mg (≤ 5 thn 2.5 mg; > 5 thn 5 mg)` : '≤ 5 tahun 2.5 mg; > 5 tahun 5 mg'}
          options={[{ value: 2.5, label: '2.5 mg' }, { value: 5, label: '5 mg' }]} value={sMg || null} onChange={(v) => setSalbMg(v)} />
        <Choice name="neb-ipra" legend="Ipratropium bromide" hint={hasAge ? (ageM < 72 ? '< 6 tahun: 125–250 mcg' : '≥ 6 tahun: 250–500 mcg') : '< 6 thn 125–250 mcg; ≥ 6 thn 250–500 mcg'}
          options={[{ value: 0, label: 'Tiada' }, ...ipraOpts.map((m) => ({ value: m, label: `${m} mcg` }))]} value={iMcg} onChange={(v) => setIpraMcg(v)} cols={3} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-semibold">Stok salbutamol
          <select className="input mt-1" value={salbStock} onChange={(e) => setSalbStock(e.target.value)}>{SALB_STOCKS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
        </label>
        <label className="block text-sm font-semibold">Stok ipratropium
          <select className="input mt-1" value={ipraStock} onChange={(e) => setIpraStock(e.target.value)}>{IPRA_STOCKS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
        </label>
        <label className="block text-sm font-semibold">Isipadu akhir dalam bekas
          <select className="input mt-1" value={total} onChange={(e) => setTotal(Number(e.target.value))}>
            {[2.5, 3, 4].map((v) => <option key={v} value={v}>{v} ml</option>)}
          </select>
        </label>
      </div>
      {sMg > 0 && (
        <Result tone="info" title={<>Campuran: <span className="whitespace-nowrap">{mix.total} ml</span></>}>
          <ul className="mt-1 space-y-0.5 text-base">
            <li><strong>Salbutamol {sMg} mg</strong> = {mix.salbMl} ml ({ss.label})</li>
            {iMcg > 0 && <li><strong>Ipratropium {iMcg} mcg</strong> = {mix.ipraMl} ml ({is.label})</li>}
            <li><strong>Normal saline 0.9%</strong> = {mix.nsMl} ml{mix.nsMl === 0 ? ' (tidak perlu cairan tambahan)' : ''}</li>
          </ul>
          <p className="mt-2 text-sm">Nisbah {iMcg > 0 ? 'salbutamol : ipratropium : NS' : 'salbutamol : NS'} (ml) = <strong>{mix.ratio}</strong></p>
          <p className="mt-1 text-sm">Eksaserbasi: setiap 20 minit × 3 dalam jam pertama (ipratropium maks 3 dos dalam jam pertama), kemudian ikut respons – salbutamol 1–4 jam, ipratropium setiap 6 jam.</p>
        </Result>
      )}
      {hasAge && ageM < 24 && <AlertLine a={{ level: 'caution', text: 'Bronkiolitis (bawah 2 tahun): salbutamol dan bronkodilator lain tidak disyorkan (AAP 2014). Pastikan diagnosis ialah wheeze/asma, bukan bronkiolitis.' }} />}
      {hasAge && ageM < 18 && <AlertLine a={{ level: 'caution', text: 'Bawah 18 bulan: keberkesanan nebuliser salbutamol tidak pasti dan hipoksemia sementara boleh berlaku – pertimbangkan oksigen (label Ventolin).' }} />}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Dos: <em>Paediatric Protocols for Malaysian Hospitals</em> 5th Ed (MPAeds 2026), Bab Asma. MDI + spacer lebih efisien untuk eksaserbasi ringan–sederhana.</li>
          <li>Isipadu akhir: label Ventolin mencairkan dos 2.5 mg kepada 2–2.5 ml; banyak nebuliser jet memerlukan 3–4 ml. Ikut isipadu minimum nebuliser klinik anda. Larutan respirator 5 mg/ml mesti dicairkan.</li>
          <li>Jalankan nebuliser dengan oksigen 6–8 L/min jika SpO₂ &lt; 94% atau eksaserbasi teruk. Rujuk segera jika tiada respons selepas 3 dos.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* --------------------------- Rujukan ubat yang perlu dielak ikut umur --------------------------- */
function AgeWarningsRef({ child }: { child: Child }) {
  const hasAge = child.years !== '' || child.months !== '';
  const ageM = (num(child.years) || 0) * 12 + (num(child.months) || 0);
  const groups = [
    { title: 'Bawah 2 tahun', test: (m: number) => m === 24 },
    { title: 'Bawah 1 tahun', test: (m: number) => m === 12 },
    { title: 'Bawah 6 bulan', test: (m: number) => m < 12 },
    { title: 'Had umur lain (12–16 tahun)', test: (m: number) => m > 24 },
  ];
  const relevant = hasAge ? AGE_WARNINGS.filter((w) => ageM < w.belowM) : [];
  return (
    <div className="space-y-5">
      {hasAge && (
        <div className={`rounded-2xl p-4 ${relevant.length ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-100' : 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100'}`} role="status">
          <p className="flex items-center gap-2 font-bold"><ShieldAlert className="h-5 w-5" aria-hidden /> Untuk umur ini: {relevant.length} ubat/produk perlu dielak atau berhati-hati</p>
          {relevant.length > 0 && <p className="mt-1 text-sm">{relevant.map((w) => w.name).join(' · ')}</p>}
        </div>
      )}
      {groups.map((g) => {
        const items = AGE_WARNINGS.filter((w) => g.test(w.belowM));
        if (!items.length) return null;
        return (
          <section key={g.title} aria-label={g.title}>
            <h3 className="mb-2 text-lg font-extrabold">{g.title}</h3>
            <ul className="space-y-2">
              {items.map((w) => {
                const hit = hasAge && ageM < w.belowM;
                const stop = w.level === 'stop';
                return (
                  <li key={w.id} className={`rounded-2xl border p-3 ${hit ? (stop ? 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/40' : 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/40') : 'border-line'}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${stop ? 'bg-rose-600 text-white' : 'bg-amber-400 text-amber-950'}`}>{stop ? 'JANGAN' : 'BERHATI-HATI'}</span>
                      <p className="font-bold">{w.name}</p>
                      {hit && <span className="rounded-full bg-ink-900 px-2 py-0.5 text-xs font-bold text-white dark:bg-white dark:text-ink-900">Berkaitan umur ini</span>}
                    </div>
                    <p className="mt-1 text-sm font-semibold">{w.rule}</p>
                    {w.examples && <p className="text-sm text-muted">Contoh: {w.examples}</p>}
                    <p className="text-sm">{w.why}</p>
                    <p className="mt-0.5 text-xs text-muted">Sumber: {w.src}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Senarai ringkas untuk klinik primer, bukan senarai lengkap. Sentiasa baca sisipan produk – had umur boleh berbeza antara jenama.</li>
          <li>Untuk batuk/selsema kanak-kanak kecil: cecair yang cukup, titis hidung saline dan paracetamol untuk demam. Madu hanya untuk umur 1 tahun ke atas.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* ------------------------------ Resusitasi & saluran udara ------------------------------ */
function Resus({ child }: { child: Child }) {
  const w = num(child.weight);
  const ageY = (num(child.years) || 0) + (num(child.months) || 0) / 12;
  const hasAge = child.years !== '' || child.months !== '';
  const ok = w >= 0.5 && w <= 120;
  const rows: [string, string, string][] = ok
    ? [
        ['Adrenalin IV/IO 1:10,000', `${r1(Math.min(0.1 * w, 10))} ml (${Math.min(0.01 * w, 1).toFixed(2)} mg)`, '0.1 ml/kg (0.01 mg/kg), maks 10 ml (1 mg)'],
        ['Bolus cecair NaCl 0.9%', `${r0(20 * w)} ml`, '20 ml/kg dalam 5–20 minit; semak protokol (sesetengah keadaan 10 ml/kg)'],
        ['Amiodaron IV (henti jantung VF/pVT)', `${r0(Math.min(5 * w, 300))} mg`, '5 mg/kg, maks 300 mg'],
        ['Dekstrosa 10% (hipoglisemia)', `${r0(2 * w)} ml (APLS) – hingga ${r0(5 * w)} ml`, '2 ml/kg (APLS); rujukan asal hingga 5 ml/kg'],
        ['Defibrilasi', `${r0(4 * w)} J (4 J/kg)`, `APLS: 4 J/kg setiap kejutan · PALS: kejutan pertama 2 J/kg (${r0(2 * w)} J), seterusnya 4 J/kg; jangan melebihi dos dewasa`],
        ['Kardioversi segerak', `${r0(1 * w)} J → ${r0(2 * w)} J`, '1 J/kg, kemudian 2 J/kg'],
      ]
    : [];
  const ett = hasAge && ageY >= 1
    ? [
        ['Tiub ET tanpa kaf (ID)', `${(ageY / 4 + 4).toFixed(1)} mm`, 'umur/4 + 4'],
        ['Tiub ET berkaf (ID)', `${(ageY / 4 + 3.5).toFixed(1)} mm`, 'umur/4 + 3.5'],
        ['Kedalaman ET oral (di bibir)', `${(ageY / 2 + 12).toFixed(1)} cm`, 'umur/2 + 12'],
        ['Kedalaman ET nasal', `${(ageY / 2 + 15).toFixed(1)} cm`, 'umur/2 + 15'],
      ]
    : hasAge
      ? [['Tiub ET (bayi < 1 tahun)', 'Tanpa kaf 3.5–4.0 mm · berkaf 3.0–3.5 mm', 'Bayi cukup bulan; sediakan saiz ±0.5 mm']]
      : [];
  return (
    <div className="space-y-4">
      <div className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-900 dark:bg-rose-950 dark:text-rose-100" role="note">
        <Siren className="h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm">Rujukan pantas kecemasan pediatrik. Ikut algoritma APLS/PALS semasa dan aktifkan pasukan kecemasan / MERS 999.</p>
      </div>
      {!ok && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Masukkan berat badan (atau guna anggaran).</p>}
      {[...(rows.length ? [{ title: 'Ubat & tenaga', rows }] : []), ...(ett.length ? [{ title: 'Saluran udara', rows: ett as [string, string, string][] }] : [])].map((t) => (
        <table key={t.title} className="w-full text-left text-sm">
          <caption className="mb-2 text-left font-bold">{t.title}</caption>
          <thead className="sr-only"><tr><th>Perkara</th><th>Nilai</th><th>Rumus</th></tr></thead>
          <tbody className="divide-y divide-line">
            {t.rows.map(([a, b, c]) => (
              <tr key={a}>
                <th scope="row" className="py-2.5 pr-3 font-semibold">{a}</th>
                <td className="py-2.5 pr-3 text-base font-extrabold text-brand-800 dark:text-brand-200">{b}</td>
                <td className="py-2.5 text-xs text-muted">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
      <Limits>
        <p>Rujukan: APLS, PALS (AHA), Broselow, KK Buloh Kasap Paediatric Dosing Calculator. Sahkan dengan pita Broselow / carta resusitasi unit anda.</p>
      </Limits>
    </div>
  );
}

/* -------------------------------- Cecair penyelenggaraan -------------------------------- */
function Fluids({ child }: { child: Child }) {
  const w = num(child.weight);
  const ok = w >= 0.5 && w <= 120;
  return (
    <div className="space-y-4">
      {!ok && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">Masukkan berat badan.</p>}
      {ok && (
        <Result tone="info" title={<>{r0(hollidaySegarHour(w))} ml/jam · {r0(hollidaySegarDay(w))} ml/hari</>}>
          <p className="text-sm">Holliday-Segar: 4-2-1 ml/kg/jam dan 100-50-20 ml/kg/hari untuk berat {r1(w)} kg.</p>
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Kadar penyelenggaraan sahaja – tidak termasuk defisit, kehilangan berterusan atau bolus.</li>
          <li>Kurangkan kadar (contoh 2/3) dalam keadaan berisiko SIADH, penyakit ginjal/jantung, dan pantau natrium.</li>
          <li>Untuk denggi, gunakan regim cecair CPG Denggi (tab Denggi).</li>
        </ul>
      </Limits>
    </div>
  );
}

/* -------------------------------------- eGFR -------------------------------------- */
function Egfr() {
  const [sex, setSex] = useState<'L' | 'P' | null>(null);
  const [age, setAge] = useState('');
  const [cr, setCr] = useState('');
  const [unit, setUnit] = useState<'umol' | 'mgdl'>('umol');
  const a = num(age), c = num(cr);
  const crMg = unit === 'umol' ? c / 88.4 : c;
  const ok = sex && a >= 18 && a <= 110 && crMg >= 0.1 && crMg <= 25;
  const e = ok ? Math.round(egfrCkdEpi2021(crMg, a, sex === 'P')) : NaN;
  const st = Number.isFinite(e) ? ckdStage(e) : null;
  return (
    <div className="space-y-4">
      <Choice name="eg-sex" legend="Jantina" options={[{ value: 'L', label: 'Lelaki' }, { value: 'P', label: 'Perempuan' }]} value={sex} onChange={setSex} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="eg-age" label="Umur" unit="tahun" value={age} onChange={setAge} min={18} max={110} step="1" />
        <Field id="eg-cr" label="Kreatinin serum" unit={unit === 'umol' ? 'µmol/L' : 'mg/dL'} value={cr} onChange={setCr} min={unit === 'umol' ? 10 : 0.1} max={unit === 'umol' ? 2200 : 25} />
        <label className="block"><span className="label">Unit</span>
          <select className="input" value={unit} onChange={(e) => setUnit(e.target.value as 'umol' | 'mgdl')}><option value="umol">µmol/L</option><option value="mgdl">mg/dL</option></select>
        </label>
      </div>
      {st && (
        <Result tone={st.tone} title={<>eGFR {r0(e)} ml/min/1.73m² – {st.stage}</>}>
          <p>{st.text}</p>
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>CKD-EPI 2021 (tanpa pemboleh ubah kaum): 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^umur × 1.012 (perempuan).</li>
          <li>Tidak sah untuk AKI, kehamilan, jisim otot ekstrem, amputasi atau kanak-kanak. Peringkat CKD memerlukan bukti kerosakan/eGFR rendah ≥ 3 bulan dan kategori albuminuria.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* -------------------------------------- FIB-4 -------------------------------------- */
function Fib4() {
  const [age, setAge] = useState(''); const [ast, setAst] = useState(''); const [alt, setAlt] = useState(''); const [plt, setPlt] = useState('');
  const a = num(age), s = num(ast), l = num(alt), p = num(plt);
  const ok = a >= 18 && a <= 100 && s > 0 && s <= 5000 && l > 0 && l <= 5000 && p >= 5 && p <= 1500;
  const v = ok ? fib4(a, s, l, p) : NaN;
  const low = a >= 65 ? 2.0 : 1.3;
  const r = Number.isFinite(v)
    ? v < low ? { tone: 'good' as const, t: 'Risiko fibrosis lanjut rendah', x: 'Fibrosis lanjut tidak mungkin. Ulang penilaian berkala jika faktor risiko berterusan.' }
      : v > 2.67 ? { tone: 'bad' as const, t: 'Risiko fibrosis lanjut tinggi', x: 'Pertimbangkan rujukan kepada pakar gastroenterologi/hepatologi.' }
        : { tone: 'warn' as const, t: 'Tidak muktamad (indeterminate)', x: 'Pertimbangkan ujian lanjutan (contoh elastografi) mengikut laluan rujukan.' }
    : null;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="f4-age" label="Umur" unit="tahun" value={age} onChange={setAge} min={18} max={100} step="1" />
        <Field id="f4-plt" label="Platelet" unit="×10⁹/L" value={plt} onChange={setPlt} min={5} max={1500} />
        <Field id="f4-ast" label="AST" unit="U/L" value={ast} onChange={setAst} min={1} max={5000} />
        <Field id="f4-alt" label="ALT" unit="U/L" value={alt} onChange={setAlt} min={1} max={5000} />
      </div>
      {r && (
        <Result tone={r.tone} title={<>FIB-4 = {v.toFixed(2)} – {r.t}</>}>
          <p>{r.x}</p>
          {a < 35 && <p className="font-semibold">FIB-4 kurang tepat bagi umur bawah 35 tahun.</p>}
        </Result>
      )}
      <Limits>
        <p>FIB-4 = (umur × AST) ÷ (platelet × √ALT). Titik potong: &lt; 1.30 rendah (&lt; 2.00 jika umur ≥ 65), &gt; 2.67 tinggi.</p>
      </Limits>
    </div>
  );
}

/* ----------------------------------- Framingham ----------------------------------- */
function Framingham() {
  const [sex, setSex] = useState<'L' | 'P' | null>(null);
  const [age, setAge] = useState(''); const [tc, setTc] = useState(''); const [hdl, setHdl] = useState(''); const [sbp, setSbp] = useState('');
  const [trt, setTrt] = useState(false); const [smk, setSmk] = useState(false); const [dm, setDm] = useState(false); const [cvd, setCvd] = useState(false);
  const a = num(age), t = num(tc), h = num(hdl), s = num(sbp);
  const ok = sex && a >= 30 && a <= 74 && t >= 2 && t <= 15 && h >= 0.3 && h <= 4 && s >= 80 && s <= 250;
  const risk = ok ? framingham2008({ female: sex === 'P', age: a, tcMmol: t, hdlMmol: h, sbp: s, treated: trt, smoker: smk, diabetes: dm }) : NaN;
  const cat = Number.isFinite(risk) ? (risk < 10 ? { tone: 'good' as const, t: 'Rendah (< 10%)' } : risk <= 20 ? { tone: 'warn' as const, t: 'Sederhana (10–20%)' } : { tone: 'bad' as const, t: 'Tinggi (> 20%)' }) : null;
  return (
    <div className="space-y-4">
      <Choice name="fr-sex" legend="Jantina" options={[{ value: 'L', label: 'Lelaki' }, { value: 'P', label: 'Perempuan' }]} value={sex} onChange={setSex} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="fr-age" label="Umur" unit="tahun" value={age} onChange={setAge} min={30} max={74} step="1" hint="Sah untuk 30–74 tahun" />
        <Field id="fr-sbp" label="Tekanan darah sistolik" unit="mmHg" value={sbp} onChange={setSbp} min={80} max={250} step="1" />
        <Field id="fr-tc" label="Kolesterol total" unit="mmol/L" value={tc} onChange={setTc} min={2} max={15} />
        <Field id="fr-hdl" label="Kolesterol HDL" unit="mmol/L" value={hdl} onChange={setHdl} min={0.3} max={4} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Check id="fr-trt" checked={trt} onChange={setTrt}>Sedang mengambil ubat darah tinggi</Check>
        <Check id="fr-smk" checked={smk} onChange={setSmk}>Perokok semasa</Check>
        <Check id="fr-dm" checked={dm} onChange={setDm}>Diabetes</Check>
        <Check id="fr-cvd" checked={cvd} onChange={setCvd}>Penyakit vaskular sedia ada (CAD, strok, PAD)</Check>
      </div>
      {cvd ? (
        <Result tone="bad" title="Risiko TINGGI (pencegahan sekunder)">
          <p>Skor Framingham tidak sah untuk pesakit dengan penyakit kardiovaskular sedia ada. Anggap risiko tinggi tanpa mengira peratusan.</p>
        </Result>
      ) : cat ? (
        <Result tone={cat.tone} title={<>Risiko CVD 10 tahun: {risk.toFixed(1)}% – {cat.t}</>}>
          <ScoreBar value={Math.min(risk, 40)} max={40} bands={[{ upto: 10, color: '#22c55e' }, { upto: 20, color: '#facc15' }, { upto: 40, color: '#dc2626' }]} />
          <p className="text-sm">Faktor seperti CKD, kerosakan organ sasaran, sejarah keluarga CVD pramatang atau diabetes lama boleh meletakkan pesakit dalam kategori lebih tinggi. Rujuk CPG Pencegahan Penyakit Kardiovaskular dan CPG T2DM.</p>
        </Result>
      ) : null}
      <Limits>
        <p>Model general CVD Framingham 2008 (D&apos;Agostino et al., Circulation 2008). Kolesterol ditukar kepada mg/dL (× 38.67). Hasil mungkin berbeza ±1–2% daripada kalkulator lain.</p>
      </Limits>
    </div>
  );
}

/* --------------------------------------- AF --------------------------------------- */
function AfScores() {
  const [c, setC] = useState<Record<string, boolean>>({});
  const [ageBand, setAgeBand] = useState<0 | 1 | 2 | null>(null);
  const [female, setFemale] = useState<boolean | null>(null);
  const t = (k: string) => (v: boolean) => setC((p) => ({ ...p, [k]: v }));
  const chads = (c.chf ? 1 : 0) + (c.htn ? 1 : 0) + (ageBand ?? 0) + (c.dm ? 1 : 0) + (c.stroke ? 2 : 0) + (c.vasc ? 1 : 0) + (female ? 1 : 0);
  const hasbled = ['h_htn', 'h_renal', 'h_liver', 'h_stroke', 'h_bleed', 'h_inr', 'h_age', 'h_drug', 'h_alc'].reduce((s, k) => s + (c[k] ? 1 : 0), 0);
  const ready = ageBand !== null && female !== null;
  const nonSex = chads - (female ? 1 : 0);
  const rec = !ready ? null : nonSex >= 2 ? { tone: 'bad' as const, t: 'Antikoagulan oral disyorkan' } : nonSex === 1 ? { tone: 'warn' as const, t: 'Pertimbangkan antikoagulan oral' } : { tone: 'good' as const, t: 'Antikoagulan secara amnya tidak disyorkan' };
  return (
    <div className="space-y-6">
      <section aria-labelledby="chads-h" className="space-y-3">
        <h3 id="chads-h" className="text-lg">CHA₂DS₂-VASc (risiko strok, AF bukan valvular)</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Check id="af-chf" checked={!!c.chf} onChange={t('chf')}>Kegagalan jantung kongestif / disfungsi LV (+1)</Check>
          <Check id="af-htn" checked={!!c.htn} onChange={t('htn')}>Hipertensi (+1)</Check>
          <Check id="af-dm" checked={!!c.dm} onChange={t('dm')}>Diabetes (+1)</Check>
          <Check id="af-stroke" checked={!!c.stroke} onChange={t('stroke')}>Strok / TIA / tromboembolisme (+2)</Check>
          <Check id="af-vasc" checked={!!c.vasc} onChange={t('vasc')}>Penyakit vaskular: MI, PAD, plak aorta (+1)</Check>
        </div>
        <Choice name="af-age" legend="Umur" options={[{ value: 0, label: '< 65 tahun' }, { value: 1, label: '65–74 tahun (+1)' }, { value: 2, label: '≥ 75 tahun (+2)' }]} value={ageBand} onChange={(v) => setAgeBand(v as 0 | 1 | 2)} cols={3} />
        <Choice name="af-sex" legend="Jantina" options={[{ value: 0, label: 'Lelaki' }, { value: 1, label: 'Perempuan (+1)' }]} value={female === null ? null : female ? 1 : 0} onChange={(v) => setFemale(v === 1)} />
        {rec && (
          <Result tone={rec.tone} title={<>CHA₂DS₂-VASc {chads}/9 – {rec.t}</>}>
            <p className="text-sm">Tafsiran: lelaki ≥ 2 / perempuan ≥ 3 disyorkan; lelaki 1 / perempuan 2 pertimbangkan; lelaki 0 / perempuan 1 tidak disyorkan. Garis panduan ESC 2024 menggunakan CHA₂DS₂-VA (tanpa jantina) – nilai tanpa jantina: {nonSex}.</p>
          </Result>
        )}
      </section>
      <section aria-labelledby="hasbled-h" className="space-y-3">
        <h3 id="hasbled-h" className="text-lg">HAS-BLED (risiko pendarahan major 1 tahun)</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Check id="hb-htn" checked={!!c.h_htn} onChange={t('h_htn')}>Hipertensi tidak terkawal (SBP &gt; 160)</Check>
          <Check id="hb-renal" checked={!!c.h_renal} onChange={t('h_renal')}>Fungsi ginjal abnormal (dialisis, transplan, Cr &gt; 200 µmol/L)</Check>
          <Check id="hb-liver" checked={!!c.h_liver} onChange={t('h_liver')}>Fungsi hati abnormal (sirosis, bilirubin &gt; 2×, enzim &gt; 3×)</Check>
          <Check id="hb-stroke" checked={!!c.h_stroke} onChange={t('h_stroke')}>Sejarah strok</Check>
          <Check id="hb-bleed" checked={!!c.h_bleed} onChange={t('h_bleed')}>Sejarah / kecenderungan pendarahan (cth. anemia)</Check>
          <Check id="hb-inr" checked={!!c.h_inr} onChange={t('h_inr')}>INR labil (TTR &lt; 60%, jika warfarin)</Check>
          <Check id="hb-age" checked={!!c.h_age} onChange={t('h_age')}>Warga emas (&gt; 65 tahun)</Check>
          <Check id="hb-drug" checked={!!c.h_drug} onChange={t('h_drug')}>Ubat: antiplatelet atau NSAID</Check>
          <Check id="hb-alc" checked={!!c.h_alc} onChange={t('h_alc')}>Alkohol ≥ 8 unit seminggu</Check>
        </div>
        <Result tone={hasbled >= 3 ? 'bad' : 'good'} title={<>HAS-BLED {hasbled}/9 – {hasbled >= 3 ? 'Risiko pendarahan tinggi' : 'Risiko pendarahan rendah–sederhana'}</>}>
          <p className="text-sm">{hasbled >= 3 ? 'Tangani faktor yang boleh diubah dan susuli lebih kerap. Skor tinggi sahaja bukan sebab untuk tidak memberi antikoagulan.' : 'Teruskan menilai faktor risiko pendarahan yang boleh diubah.'}</p>
        </Result>
      </section>
    </div>
  );
}

/* ------------------------------------- Alvarado ------------------------------------- */
const ALV: [string, string, number][] = [
  ['mig', 'Sakit berpindah ke fossa iliak kanan', 1],
  ['ano', 'Anoreksia', 1],
  ['nv', 'Loya / muntah', 1],
  ['rif', 'Kesakitan (tenderness) di fossa iliak kanan', 2],
  ['reb', 'Rebound tenderness', 1],
  ['fev', 'Suhu ≥ 37.3°C', 1],
  ['wbc', 'Leukositosis (WBC > 10 × 10⁹/L)', 2],
  ['shift', 'Neutrofil > 75% (left shift)', 1],
];
function Alvarado() {
  const [c, setC] = useState<Record<string, boolean>>({});
  const score = ALV.reduce((s, [k, , p]) => s + (c[k] ? p : 0), 0);
  const r = score <= 4 ? { tone: 'good' as const, t: 'Apendisitis tidak mungkin' } : score <= 6 ? { tone: 'warn' as const, t: 'Mungkin (equivocal) – perlu pemerhatian / pengimejan' } : score <= 8 ? { tone: 'bad' as const, t: 'Berkemungkinan – rujuk surgeri' } : { tone: 'bad' as const, t: 'Sangat berkemungkinan – rujuk surgeri segera' };
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {ALV.map(([k, label, p]) => <Check key={k} id={`alv-${k}`} checked={!!c[k]} onChange={(v) => setC((x) => ({ ...x, [k]: v }))}>{label} (+{p})</Check>)}
      </div>
      <Result tone={r.tone} title={<>Skor Alvarado {score}/10 – {r.t}</>}>
        <ScoreBar value={score} max={10} bands={[{ upto: 5, color: '#22c55e' }, { upto: 7, color: '#facc15' }, { upto: 10, color: '#dc2626' }]} />
      </Result>
      <Limits>
        <p>Alvarado (MANTRELS): 1–4 tidak mungkin, 5–6 mungkin, 7–8 berkemungkinan, 9–10 sangat berkemungkinan. Kurang tepat pada kanak-kanak kecil, wanita mengandung dan warga emas; gunakan bersama penilaian klinikal.</p>
      </Limits>
    </div>
  );
}

/* -------------------------------------- Denggi -------------------------------------- */
const WS_ADULT = ['Sakit / kesakitan abdomen', 'Muntah atau cirit-birit berterusan', 'Pengumpulan cecair klinikal (asites, efusi pleura)', 'Pendarahan mukosa / spontan', 'Lesu, gelisah atau keliru', 'Hati membesar dan sakit', 'HCT meningkat dengan penurunan platelet yang cepat'];
const WS_CHILD = ['Sakit abdomen', 'Muntah berterusan', 'Pendarahan mukosa', 'Lesu atau gelisah', 'Hati membesar > 2 cm', 'Pengumpulan cecair klinikal', 'HCT meningkat dengan penurunan platelet yang cepat'];
function Dengue() {
  const [mode, setMode] = useState<'dewasa' | 'kanak'>('dewasa');
  const [ws, setWs] = useState<Record<string, boolean>>({});
  const [sbp, setSbp] = useState(''); const [dbp, setDbp] = useState(''); const [hr, setHr] = useState('');
  const [wt, setWt] = useState(''); const [ht, setHt] = useState(''); const [male, setMale] = useState(true);
  const [rate, setRate] = useState(''); const [dur, setDur] = useState('');
  const [useIbw, setUseIbw] = useState(false);
  useEffect(() => { setWs({}); setUseIbw(false); }, [mode]);
  const list = mode === 'dewasa' ? WS_ADULT : WS_CHILD;
  const anyWs = list.some((x) => ws[x]);
  const s = num(sbp), d = num(dbp), h = num(hr), w = num(wt), hgt = num(ht), rt = num(rate), du = num(dur);
  const pp = s > 0 && d > 0 && s > d ? s - d : NaN;
  const ibw = mode === 'dewasa' && hgt >= 130 && hgt <= 220 ? devineIbw(hgt, male) : NaN;
  const wUsed = useIbw && Number.isFinite(ibw) ? Math.min(ibw, w || ibw) : w;
  const okFluid = wUsed > 0 && wUsed <= 200 && rt > 0 && rt <= 30;
  return (
    <div className="space-y-5">
      <Choice name="dg-mode" legend="Pesakit" options={[{ value: 'dewasa', label: 'Dewasa' }, { value: 'kanak', label: 'Kanak-kanak' }]} value={mode} onChange={setMode} />
      <section aria-labelledby="ws-h" className="space-y-2">
        <h3 id="ws-h" className="text-lg">Tanda amaran</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {list.map((x) => <Check key={x} id={`ws-${x}`} checked={!!ws[x]} onChange={(v) => setWs((p) => ({ ...p, [x]: v }))}>{x}</Check>)}
        </div>
        {anyWs && (
          <Result tone="bad" title="Ada tanda amaran denggi">
            <p className="text-sm">Pesakit berisiko denggi teruk – rujuk / masukkan ke wad dan urus mengikut CPG. Jangan bergantung pada susulan WhatsApp.</p>
          </Result>
        )}
      </section>
      <section aria-labelledby="vit-h" className="space-y-2">
        <h3 id="vit-h" className="text-lg">Tanda vital</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="dg-sbp" label="Sistolik" unit="mmHg" value={sbp} onChange={setSbp} min={30} max={250} step="1" />
          <Field id="dg-dbp" label="Diastolik" unit="mmHg" value={dbp} onChange={setDbp} min={10} max={160} step="1" />
          <Field id="dg-hr" label="Kadar nadi" unit="/min" value={hr} onChange={setHr} min={20} max={250} step="1" />
        </div>
        {Number.isFinite(pp) && (
          <Result tone={pp <= 20 ? 'bad' : 'info'} title={<>Tekanan nadi {r0(pp)} mmHg{pp <= 20 ? ' – SEMPIT' : ''}</>}>
            {pp <= 20 && <p className="text-sm">Tekanan nadi ≤ 20 mmHg ialah tanda kejutan terkompensasi. Nilai perfusi (CRT, suhu anggota, output urin) dan urus sebagai kecemasan.</p>}
            {h > 0 && s > 0 && <p className="text-sm">Indeks kejutan (HR/SBP): {(h / s).toFixed(2)}</p>}
          </Result>
        )}
      </section>
      <section aria-labelledby="fl-h" className="space-y-2">
        <h3 id="fl-h" className="text-lg">Kadar cecair</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="dg-wt" label="Berat badan sebenar" unit="kg" value={wt} onChange={setWt} min={1} max={250} />
          {mode === 'dewasa' && <Field id="dg-ht" label="Tinggi (untuk IBW)" unit="cm" value={ht} onChange={setHt} min={130} max={220} />}
          <Field id="dg-rate" label="Kadar" unit="ml/kg/jam" value={rate} onChange={setRate} min={0.5} max={30} hint="Ikut fasa regim CPG" />
          <Field id="dg-dur" label="Tempoh" unit="jam" value={dur} onChange={setDur} min={0.5} max={48} />
        </div>
        {mode === 'dewasa' && (
          <div className="flex flex-wrap items-center gap-3">
            <Choice name="dg-sex" legend="Jantina (IBW)" options={[{ value: 1, label: 'Lelaki' }, { value: 0, label: 'Perempuan' }]} value={male ? 1 : 0} onChange={(v) => setMale(v === 1)} />
            <Check id="dg-ibw" checked={useIbw} onChange={setUseIbw}>Guna berat badan ideal (pesakit obes){Number.isFinite(ibw) ? ` – IBW ${r1(ibw)} kg` : ''}</Check>
          </div>
        )}
        {okFluid && (
          <Result tone="info" title={<>{r0(rt * wUsed)} ml/jam{du > 0 ? ` · jumlah ${r0(rt * wUsed * du)} ml dalam ${r1(du)} jam` : ''}</>}>
            <p className="text-sm">Berat digunakan: {r1(wUsed)} kg{useIbw ? ' (IBW, Devine)' : ''}.</p>
          </Result>
        )}
      </section>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Rujukan: CPG Management of Dengue Infection in Adults (3rd Ed.), CPG Management of Dengue Fever in Children (2nd Ed.), Paediatric Protocols for Malaysian Hospitals (5th Ed.).</li>
          <li>Kalkulator hanya mengira aritmetik kadar; pilihan regim, kadar dan pemantauan HCT mesti mengikut CPG dan respons klinikal.</li>
        </ul>
      </Limits>
    </div>
  );
}

/* ------------------------------------- Bekas ------------------------------------- */
const TABS: { id: string; name: string; icon: typeof Pill; group: string; paeds?: boolean }[] = [
  { id: 'dos-pediatrik', name: 'Dos Ubat Pediatrik', icon: Pill, group: 'Pediatrik', paeds: true },
  { id: 'nebuliser', name: 'Campuran Nebuliser', icon: Wind, group: 'Pediatrik', paeds: true },
  { id: 'amaran-umur', name: 'Ubat Dielak Ikut Umur', icon: Ban, group: 'Pediatrik', paeds: true },
  { id: 'resusitasi', name: 'Resusitasi & Saluran Udara', icon: Siren, group: 'Pediatrik', paeds: true },
  { id: 'cecair', name: 'Cecair Penyelenggaraan', icon: Droplet, group: 'Pediatrik', paeds: true },
  { id: 'denggi', name: 'Denggi', icon: Thermometer, group: 'Penyakit' },
  { id: 'egfr', name: 'eGFR (CKD-EPI 2021)', icon: FlaskConical, group: 'Penyakit' },
  { id: 'fib4', name: 'FIB-4 (fibrosis hati)', icon: Activity, group: 'Penyakit' },
  { id: 'framingham', name: 'Risiko CVD Framingham', icon: HeartPulse, group: 'Penyakit' },
  { id: 'af', name: 'AF: CHA₂DS₂-VASc & HAS-BLED', icon: Syringe, group: 'Penyakit' },
  { id: 'alvarado', name: 'Apendisitis (Alvarado)', icon: Stethoscope, group: 'Penyakit' },
];

/** Kalkulator dos pediatrik berdiri sendiri (untuk tab "Ubat Kanak-kanak" di /kalkulator). */
export function PaedsDoseCalculator() {
  const [child, setChild] = useState<Child>({ years: '', months: '', weight: '' });
  return (
    <div className="space-y-5">
      <ChildPanel child={child} setChild={setChild} />
      <PaedsDoses child={child} />
      <section className="space-y-4 border-t border-line pt-6" aria-labelledby="neb-title">
        <h3 id="neb-title" className="flex items-center gap-2 text-xl font-extrabold"><Wind className="h-6 w-6 text-brand-600" aria-hidden /> Campuran nebuliser (salbutamol + ipratropium + NS)</h3>
        <NebMix child={child} />
      </section>
      <section className="space-y-4 border-t border-line pt-6" aria-labelledby="amaran-title">
        <h3 id="amaran-title" className="flex items-center gap-2 text-xl font-extrabold"><Ban className="h-6 w-6 text-rose-600" aria-hidden /> Ubat yang perlu dielak ikut umur</h3>
        <AgeWarningsRef child={child} />
      </section>
    </div>
  );
}

const ACK_KEY = 'fhh-klinikal-faham';
/** Pengakuan ringkas sebelum memaparkan dos (bukan log masuk). Diingat untuk sesi pelayar ini. */
export function ClinicalAck({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem(ACK_KEY) === '1') setOk(true); } catch {}
  }, []);
  if (ok) return <>{children}</>;
  return (
    <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-50">
      <p className="flex items-center gap-2 text-lg font-extrabold"><AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> Sebelum meneruskan</p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
        <li>Kalkulator ini ialah rujukan untuk doktor dan anggota kesihatan. Ia tidak menggantikan pemeriksaan doktor.</li>
        <li>Dos antibiotik, steroid dan ubat kecemasan mesti ditentukan oleh doktor. Jangan beri ubat ini kepada anak tanpa preskripsi.</li>
        <li>Ibu bapa: ikut dos pada label ubat atau preskripsi, dan tanya doktor atau ahli farmasi jika ragu-ragu.</li>
        <li>Kecemasan (sukar bernafas, sawan, tidak sedarkan diri, terlebih dos): hubungi <strong>999</strong> segera.</li>
      </ul>
      <button type="button" className="btn-primary mt-5" onClick={() => { try { sessionStorage.setItem(ACK_KEY, '1'); } catch {} setOk(true); }}>
        Saya faham, teruskan
      </button>
    </div>
  );
}

export default function ClinicalCalculators() {
  const [tab, setTab] = useState('dos-pediatrik');
  const [child, setChild] = useState<Child>({ years: '', months: '', weight: '' });
  const cur = TABS.find((t) => t.id === tab)!;
  const body: Record<string, ReactNode> = useMemo(() => ({
    'dos-pediatrik': <PaedsDoses child={child} />,
    nebuliser: <NebMix child={child} />,
    'amaran-umur': <AgeWarningsRef child={child} />,
    resusitasi: <Resus child={child} />,
    cecair: <Fluids child={child} />,
    denggi: <Dengue />,
    egfr: <Egfr />,
    fib4: <Fib4 />,
    framingham: <Framingham />,
    af: <AfScores />,
    alvarado: <Alvarado />,
  }), [child]);
  return (
    <div className="space-y-5">
      <div className="flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-50" role="note">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
        <div className="text-sm">
          <p className="font-bold">Rujukan klinikal untuk doktor dan anggota kesihatan – bukan pengganti pemeriksaan dan pertimbangan klinikal.</p>
          <p>Sahkan setiap dos dengan rujukan rasmi (MPP 5th Ed, APLS, CPG KKM, sisipan produk). Input pesakit tidak disimpan; jangan masukkan nama atau nombor kad pengenalan. Diadaptasi daripada kalkulator Klinik Kesihatan Buloh Kasap.</p>
        </div>
      </div>
      <ClinicalAck>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Pilih kalkulator klinikal" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {TABS.map((t, i) => (
            <div key={t.id} className="contents">
              {(i === 0 || TABS[i - 1].group !== t.group) && <p className="hidden px-2 pt-3 text-xs font-bold uppercase tracking-wide text-muted first:pt-0 lg:block">{t.group}</p>}
              <button type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${tab === t.id ? 'bg-brand-600 text-white shadow-soft' : 'bg-[rgb(var(--surface))] ring-1 ring-[rgb(var(--line))] hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
                <t.icon className="h-5 w-5 shrink-0" aria-hidden /> {t.name}
              </button>
            </div>
          ))}
        </nav>
        <section className="card space-y-5 p-5 sm:p-7" aria-labelledby="clin-title">
          <h2 id="clin-title" className="flex items-center gap-3 text-2xl"><cur.icon className="h-7 w-7 text-brand-600" aria-hidden /> {cur.name}</h2>
          {cur.paeds && <ChildPanel child={child} setChild={setChild} />}
          {body[tab]}
        </section>
      </div>
      </ClinicalAck>
    </div>
  );
}
