/**
 * Templat Dokumen Klinik – berdasarkan templat Word/PDF rasmi Poliklinik Flooreka.
 * Setiap templat: medan borang (untuk kakitangan) + paparan kertas A4.
 * Medan kosong dicetak sebagai garisan kosong supaya boleh ditulis tangan.
 */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Baby, ClipboardCheck, Droplets, FileSignature, FileWarning, FlaskConical, HandHeart, HeartPulse, House, Microscope, Send } from 'lucide-react';
import { bmi, daysInclusive, fmtDate, fmtTime } from './doc-utils';

export type Lang = 'ms' | 'en';
export type Values = Record<string, string>;
export type DocSettings = { clinic_name: string; address: string; phone: string | null; email: string | null };
export type DocCtx = { s: DocSettings; sig: string | null; sigs?: Record<string, string | null> };
export type Opt = { value: string; label: string };
export type FieldKind = 'text' | 'textarea' | 'date' | 'time' | 'ic' | 'choice' | 'multi' | 'number' | 'doctor';
export type DocField = {
  key: string;
  label: string;
  kind: FieldKind;
  max?: number;
  rows?: number;
  placeholder?: string;
  help?: string;
  options?: Opt[];
  unit?: string;
  half?: boolean;
};
export type DocSection = { title: string; fields: DocField[] };
export type DocTemplate = {
  id: string;
  title: string;
  desc: string;
  lang: Lang;
  icon: LucideIcon;
  fileStem: string;
  nameKey: string;
  sections: DocSection[];
  /** Medan tarikh yang diisi tarikh hari ini secara automatik */
  today?: string[];
  /** Medan masa yang diisi masa sekarang */
  now?: string[];
  defaults?: Values;
  /** Warna dakwat tandatangan digital (lalai biru pen) */
  ink?: string;
  /** Tandatangan digital tambahan (selain doktor), cth pesakit & saksi */
  signatures?: { key: string; label: string }[];
  /** Butang isi pantas (cth "Semua negatif") – hanya mengisi medan yang disenaraikan */
  quickFill?: { label: string; values: Values }[];
  /** Ubah suai nilai lain apabila satu medan berubah (cth tukar bahasa surat) */
  onChange?: (key: string, next: Values, prev: Values) => Values;
  /** Isi automatik daripada No. MyKad: tarikh lahir, jantina, umur (pada tarikh rujukan) */
  auto?: { ic: string; dob?: string; sex?: string; sexValues?: [string, string]; age?: string; ref?: string };
  render: (v: Values, c: DocCtx) => ReactNode;
};

export const DEFAULT_SETTINGS: DocSettings = {
  clinic_name: 'POLIKLINIK FLOOREKA TERAS JERNANG',
  address: 'No. 43 (GF), Jalan Jernang Jaya 1, Taman Jernang Jaya, 43000 Kajang, Selangor',
  phone: '+6017-402 9984',
  email: 'poliklinikflooreka.tj@gmail.com',
};

/* ------------------------------------------------------------------ */
/* Komponen kertas                                                     */
/* ------------------------------------------------------------------ */
const t = (s?: string) => (s ?? '').trim();
/** Nilai medan, atau garisan kosong untuk tulisan tangan. */
function V({ v, w = 45, up, date, time, lang = 'en' }: { v?: string; w?: number; up?: boolean; date?: boolean; time?: boolean; lang?: Lang }) {
  const x = date ? fmtDate(v) : time ? fmtTime(v, lang) : t(v);
  return x ? <span className={`fd-v${up ? ' fd-up' : ''}`}>{x}</span> : <span className="fd-b" style={{ width: `${w}mm` }} />;
}
/** Tambah unit jika pengguna hanya menaip nombor (cth "120/80" → "120/80 mmHg"). */
const withUnit = (v: string | undefined, unit: string) => {
  const x = t(v);
  return x && !/[a-z%]/i.test(x) ? `${x} ${unit}` : x;
};
function KV({ rows, lw, plain }: { rows: [ReactNode, ReactNode][]; lw?: number; plain?: boolean }) {
  return (
    <div className={`fd-kv${plain ? ' fd-plain' : ''}`} style={lw ? ({ '--lw': `${lw}mm` } as CSSProperties) : undefined}>
      {rows.map(([k, v], i) => (
        <Fragment key={i}>
          <div className="fd-k">{k}</div>
          <div>:</div>
          <div>{v}</div>
        </Fragment>
      ))}
    </div>
  );
}
function Tick({ size }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="fd-tk" src="/dokumen/tanda.png" alt="✓" style={size ? { width: `${size}mm`, height: `${size}mm` } : undefined} />;
}
function CB({ on, label }: { on: boolean; label: ReactNode }) {
  return (
    <span className="fd-opt">
      <span className="fd-cb">{on && <Tick />}</span>
      {label}
    </span>
  );
}
function Block({ label, v, w = 120 }: { label: string; v?: string; w?: number }) {
  return (
    <div className="fd-p">
      <b>{label} :</b> {t(v) ? <span className="fd-v" style={{ fontWeight: 400 }}>{t(v)}</span> : <V w={w} />}
    </div>
  );
}
function Roman({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="fd-roman">
      <span>{n}</span>
      <span>{children}</span>
    </div>
  );
}

/* Jalur & lengkung kepala surat sebagai PNG (berfungsi dalam cetakan, PDF dan semua pelayar) */
function Band() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="fd-band" src="/dokumen/jalur-atas.png" alt="" aria-hidden />;
}
function Foot() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="fd-foot" src="/dokumen/lengkung-bawah.png" alt="" aria-hidden />;
}
function Letterhead({ s }: { s: DocSettings }) {
  const contact = [t(s.phone ?? '') && `Tel: ${t(s.phone ?? '')}`, t(s.email ?? '') && `Emel: ${t(s.email ?? '')}`].filter(Boolean) as string[];
  return (
    <div className="fd-lh">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="fd-logo" src="/dokumen/logo-poliklinik-flooreka.png" alt="Poliklinik Flooreka" />
      <div className="fd-lhi">
        <b>{t(s.clinic_name) || DEFAULT_SETTINGS.clinic_name}</b>
        <div>{t(s.address) || DEFAULT_SETTINGS.address}</div>
        {contact.length > 0 && <div>{contact.map((x) => <span key={x} style={{ whiteSpace: 'nowrap', marginRight: '3mm', display: 'inline-block' }}>{x}</span>)}</div>}
      </div>
    </div>
  );
}
export function Page({ c, children }: { c: DocCtx; children: ReactNode }) {
  return (
    <div className="fd-page">
      <Band />
      <div className="fd-inner">
        <Letterhead s={c.s} />
        {children}
      </div>
      <Foot />
    </div>
  );
}
function Sign({ v, c, lang, label, date, stamp = true }: { v: Values; c: DocCtx; lang: Lang; label?: string; date?: string; stamp?: boolean }) {
  const L = lang === 'ms'
    ? { n: 'Nama Doktor', m: 'No. Pendaftaran MMC', s: 'Cop Rasmi Klinik', d: 'Tarikh' }
    : { n: "Doctor's Name", m: 'MMC No.', s: 'Official Clinic Stamp', d: 'Date' };
  return (
    <div className="fd-sign">
      <div className="fd-sigbox">
        {label && <div className="fd-small" style={{ marginBottom: '1mm' }}>{label}</div>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {c.sig && <img className="fd-sigimg" src={c.sig} alt="" />}
        <div className="fd-sigline">
          <div>{L.n}: <V v={v.doctorName} up w={45} /></div>
          <div>{L.m}: <V v={v.doctorMmc} w={28} /></div>
          {date !== undefined && <div>{L.d}: <V v={date} date w={28} /></div>}
        </div>
      </div>
      {stamp && <div className="fd-stamp">{L.s}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pilihan & medan dikongsi                                            */
/* ------------------------------------------------------------------ */
const o = (...xs: [string, string][]): Opt[] => xs.map(([value, label]) => ({ value, label }));
const RES = o(['NEGATIVE', 'Negatif'], ['POSITIVE', 'Positif'], ['INVALID', 'Tidak sah'], ['NOT TESTED', 'Tidak diuji']);
const RES2 = o(['NEGATIVE', 'Negatif'], ['POSITIVE', 'Positif']);
const SEX_EN = o(['MALE', 'Lelaki'], ['FEMALE', 'Perempuan']);
const label = (opts: Opt[], v?: string) => opts.find((x) => x.value === v)?.value ?? '';
const has = (v: string | undefined, x: string) => (v || '').split('|').includes(x);

const DOCTOR: DocField = { key: 'doctorName', label: 'Doktor', kind: 'doctor' };
const resultCell = (v?: string, placeholder = 'NEGATIVE / POSITIVE') =>
  t(v) ? <b className={v === 'POSITIVE' ? 'fd-pos' : undefined}>{v}</b> : <span style={{ color: '#666' }}>{placeholder}</span>;

/* ------------------------------------------------------------------ */
/* 1. Surat Rujukan                                                    */
/* ------------------------------------------------------------------ */
const RUJUKAN: DocTemplate = {
  id: 'rujukan', title: 'Surat Rujukan', desc: 'Referral letter ke hospital / pakar', lang: 'en', icon: Send,
  fileStem: 'Surat_Rujukan', nameKey: 'name', today: ['date'],
  auto: { ic: 'ic', age: 'age', ref: 'date' },
  sections: [
    { title: 'Rujukan', fields: [
      { key: 'to', label: 'Kepada (To)', kind: 'textarea', rows: 3, max: 250, placeholder: 'cth: Pegawai Perubatan, Jabatan Kecemasan, Hospital Kajang' },
      { key: 'date', label: 'Tarikh', kind: 'date', half: true },
    ] },
    { title: 'Maklumat pesakit', fields: [
      { key: 'name', label: 'Nama pesakit', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP / MyKid / Pasport', kind: 'ic', max: 30, half: true },
      { key: 'age', label: 'Umur', kind: 'text', max: 30, half: true },
    ] },
    { title: 'Klinikal', fields: [
      { key: 'medHx', label: 'Medical history', kind: 'textarea', rows: 2, max: 400 },
      { key: 'surgHx', label: 'Surgical history', kind: 'textarea', rows: 2, max: 300 },
      { key: 'complaint', label: 'Complaint', kind: 'textarea', rows: 3, max: 600 },
      { key: 'bp', label: 'BP', kind: 'text', max: 20, unit: 'mmHg', half: true, placeholder: '120/80' },
      { key: 'hr', label: 'HR', kind: 'text', max: 10, unit: 'bpm', half: true },
      { key: 'spo2', label: 'SpO₂', kind: 'text', max: 10, unit: '%', half: true },
      { key: 'temp', label: 'Suhu', kind: 'text', max: 10, unit: '°C', half: true },
      { key: 'lungs', label: 'Lungs', kind: 'text', max: 150 },
      { key: 'cvs', label: 'CVS', kind: 'text', max: 150 },
      { key: 'others', label: 'Others', kind: 'textarea', rows: 2, max: 300 },
      { key: 'inv', label: 'Investigation', kind: 'textarea', rows: 2, max: 400 },
      { key: 'dx', label: 'Diagnosis', kind: 'textarea', rows: 2, max: 250 },
    ] },
    { title: 'Doktor', fields: [DOCTOR] },
  ],
  render: (v, c) => (
    <Page c={c}>
      <div className="fd-ttl"><span>REFERRAL LETTER</span></div>
      <div className="fd-two fd-p" style={{ gridTemplateColumns: '1fr 52mm' }}>
        <div style={{ display: 'flex', gap: '2mm' }}><b>To :</b>{t(v.to) ? <span className="fd-v" style={{ fontWeight: 400 }}>{t(v.to)}</span> : <V w={90} />}</div>
        <div className="fd-right"><b>Date :</b> <V v={v.date} date w={30} /></div>
      </div>
      <div className="fd-h">Patient&apos;s Details :</div>
      <KV lw={54} plain rows={[['Name', <V key="n" v={v.name} up w={90} />], ['IC No / MyKid No / Passport No', <V key="i" v={v.ic} w={55} />], ['Age', <V key="a" v={v.age} w={30} />]]} />
      <p className="fd-p">Dear Doctor,<br />Thank you for seeing this patient.</p>
      <Block label="Medical History" v={v.medHx} />
      <Block label="Surgical History" v={v.surgHx} />
      <Block label="Complaint" v={v.complaint} />
      <div className="fd-h fd-mb0">Examination :</div>
      <KV lw={20} plain rows={[
        ['BP', <V key="bp" v={withUnit(v.bp, 'mmHg')} w={30} />],
        ['HR', <V key="hr" v={withUnit(v.hr, 'bpm')} w={30} />],
        ['SpO₂', <V key="sp" v={withUnit(v.spo2, '%')} w={30} />],
        ...(t(v.temp) ? [['Temp', <V key="tp" v={withUnit(v.temp, '°C')} />] as [string, ReactNode]] : []),
        ['Lungs', <V key="l" v={v.lungs} w={100} />],
        ['CVS', <V key="c" v={v.cvs} w={100} />],
        ['Others', <V key="o" v={v.others} w={100} />],
      ]} />
      <Block label="Investigation" v={v.inv} />
      <Block label="Diagnosis" v={v.dx} />
      <p className="fd-p">Thank you.</p>
      <div className="fd-grow" />
      <Sign v={v} c={c} lang="en" label="Yours sincerely," />
    </Page>
  ),
};

/* ------------------------------------------------------------------ */
/* 2. Perakuan Cuti Kuarantin                                          */
/* ------------------------------------------------------------------ */
const DX_KUARANTIN = o(
  ['hfmd', 'Penyakit Tangan, Kaki dan Mulut (Hand, Foot, and Mouth Disease, HFMD)'],
  ['denggi', 'Demam denggi dan demam denggi berdarah'],
  ['campak', 'Campak (measles)'],
  ['chickenpox', 'Chickenpox'],
  ['difteria', 'Difteria'],
  ['malaria', 'Malaria'],
  ['influenza', 'Influenza A/B'],
  ['covid', 'Covid-19'],
);
const KUARANTIN: DocTemplate = {
  id: 'kuarantin', title: 'Perakuan Cuti Kuarantin', desc: 'Penjagaan / kuarantin di rumah (HFMD, denggi, influenza…)', lang: 'ms', icon: House,
  fileStem: 'Perakuan_Cuti_Kuarantin', nameKey: 'name', today: ['start', 'date'],
  sections: [
    { title: 'I. Butiran anak / pesakit', fields: [
      { key: 'name', label: 'Nama', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. Kad Pengenalan / MyKid', kind: 'ic', max: 30 },
    ] },
    { title: 'II. Ibu bapa / penjaga (jika relevan)', fields: [
      { key: 'father', label: 'Nama bapa', kind: 'text', max: 120 },
      { key: 'fatherIc', label: 'No. KP bapa', kind: 'ic', max: 30 },
      { key: 'mother', label: 'Nama ibu', kind: 'text', max: 120 },
      { key: 'motherIc', label: 'No. KP ibu', kind: 'ic', max: 30 },
    ] },
    { title: 'III. Diagnosis', fields: [
      { key: 'dx', label: 'Tandakan diagnosis', kind: 'multi', options: DX_KUARANTIN },
      { key: 'dxOther', label: 'Lain-lain (pilihan)', kind: 'text', max: 100 },
    ] },
    { title: 'IV. Pengesahan doktor', fields: [
      { key: 'start', label: 'Tarikh mula penjagaan', kind: 'date', half: true },
      { key: 'end', label: 'Tarikh akhir penjagaan', kind: 'date', half: true },
      { key: 'date', label: 'Tarikh surat', kind: 'date', half: true },
      DOCTOR,
    ] },
  ],
  render: (v, c) => {
    const days = daysInclusive(v.start, v.end);
    return (
      <Page c={c}>
        <div className="fd-ttl"><span>PERAKUAN CUTI KUARANTIN</span></div>
        <Roman n="I.">BUTIRAN ANAK/PESAKIT</Roman>
        <KV lw={50} plain rows={[['1.  Nama', <V key="n" v={v.name} up w={95} />], ['2.  No. Kad Pengenalan', <V key="i" v={v.ic} w={55} />]]} />
        <Roman n="II.">BUTIRAN IBU-BAPA/PENJAGA <span style={{ fontWeight: 400 }}>(Sila isi, sekiranya relevan)</span></Roman>
        <KV lw={50} plain rows={[
          ['1.  Nama Bapa', <V key="f" v={v.father} up w={95} />],
          ['2.  No. Kad Pengenalan', <V key="fi" v={v.fatherIc} w={55} />],
          ['3.  Nama Ibu', <V key="m" v={v.mother} up w={95} />],
          ['4.  No. Kad Pengenalan', <V key="mi" v={v.motherIc} w={55} />],
        ]} />
        <Roman n="III.">DIAGNOSIS</Roman>
        <table className="fd-tbl">
          <tbody>
            {DX_KUARANTIN.map((d, i) => (
              <tr key={d.value}>
                <td className="fd-num">{i + 1}.</td>
                <td>{d.label}</td>
                <td className="fd-tick">{has(v.dx, d.value) && <Tick size={4.6} />}</td>
              </tr>
            ))}
            {t(v.dxOther) && (
              <tr>
                <td className="fd-num">9.</td>
                <td>Lain-lain: <b>{t(v.dxOther)}</b></td>
                <td className="fd-tick"><Tick size={4.6} /></td>
              </tr>
            )}
          </tbody>
        </table>
        <Roman n="IV.">PENGESAHAN DOKTOR</Roman>
        <p className="fd-p">Saya dengan ini mengesahkan bahawa pesakit di atas menghidap penyakit seperti dinyatakan di atas. Dengan ini, pesakit ini memerlukan penjagaan/kuarantin di rumah.</p>
        <p className="fd-p">
          Tarikh mula penjagaan : <V v={v.start} date w={28} />
          <span style={{ display: 'inline-block', width: '8mm' }} />
          Tarikh akhir penjagaan : <V v={v.end} date w={28} />
          {days && <span> ({days} hari)</span>}
        </p>
        <div className="fd-grow" />
        <Sign v={v} c={c} lang="ms" label="Tandatangan dan Cop Pegawai Perubatan" date={v.date} />
      </Page>
    );
  },
};

/* ------------------------------------------------------------------ */
/* 3. Surat Pengesahan Menjaga Anak Yang Sakit                         */
/* ------------------------------------------------------------------ */
const MENJAGA: DocTemplate = {
  id: 'menjaga-anak', title: 'Pengesahan Menjaga Anak Sakit', desc: 'Untuk majikan ibu / bapa / penjaga', lang: 'ms', icon: Baby,
  fileStem: 'Surat_Pengesahan_Menjaga_Anak', nameKey: 'child', today: ['date', 'visit', 'from'],
  sections: [
    { title: 'Kanak-kanak (pesakit)', fields: [
      { key: 'child', label: 'Nama pesakit (kanak-kanak)', kind: 'text', max: 120 },
      { key: 'childIc', label: 'No. Kad Pengenalan / MyKid', kind: 'ic', max: 30 },
    ] },
    { title: 'Ibu / bapa / penjaga', fields: [
      { key: 'parent', label: 'Nama ibu / bapa / penjaga', kind: 'text', max: 120 },
      { key: 'parentIc', label: 'No. Kad Pengenalan', kind: 'ic', max: 30 },
    ] },
    { title: 'Penilaian & tempoh', fields: [
      { key: 'visit', label: 'Tarikh pemeriksaan', kind: 'date', half: true },
      { key: 'date', label: 'Tarikh surat', kind: 'date', half: true },
      { key: 'condition', label: 'Masalah kesihatan', kind: 'textarea', rows: 2, max: 250, placeholder: 'cth: demam dan jangkitan kuman pada tonsil', help: 'Ayat dalam surat: "pesakit didapati mengalami masalah kesihatan …"' },
      { key: 'from', label: 'Dari', kind: 'date', half: true },
      { key: 'to', label: 'Hingga', kind: 'date', half: true },
      DOCTOR,
    ] },
  ],
  render: (v, c) => (
    <Page c={c}>
      <div className="fd-ttl"><span>SURAT PENGESAHAN MENJAGA ANAK YANG SAKIT</span></div>
      <p className="fd-p">Tarikh: <V v={v.date} date w={28} /></p>
      <p className="fd-p">Kepada pihak yang berkenaan,</p>
      <p className="fd-p"><b><span style={{ borderBottom: '0.3mm solid #111' }}>PERKARA: PENGESAHAN KEPERLUAN MENJAGA ANAK YANG SAKIT</span></b></p>
      <p className="fd-p">Dengan ini disahkan bahawa:</p>
      <KV lw={64} plain rows={[
        ['Nama Pesakit (Kanak-kanak)', <V key="c" v={v.child} up w={85} />],
        ['No. Kad Pengenalan / MyKid', <V key="ci" v={v.childIc} w={50} />],
        ['Nama Ibu / Bapa / Penjaga', <V key="p" v={v.parent} up w={85} />],
        ['No. Kad Pengenalan', <V key="pi" v={v.parentIc} w={50} />],
      ]} />
      <p className="fd-p">Telah mendapatkan pemeriksaan dan rawatan di Poliklinik Flooreka Teras Jernang pada tarikh <V v={v.visit} date w={28} />.</p>
      <p className="fd-p">Berdasarkan penilaian klinikal, pesakit didapati mengalami masalah kesihatan <V v={v.condition} w={80} /> dan memerlukan penjagaan serta pemantauan oleh ibu/bapa/penjaga di rumah.</p>
      <p className="fd-p">Sehubungan itu, pihak klinik mengesahkan bahawa kehadiran ibu/bapa/penjaga diperlukan bagi menguruskan penjagaan pesakit untuk tempoh:</p>
      <p className="fd-p">Dari: <V v={v.from} date w={28} /><span style={{ display: 'inline-block', width: '8mm' }} />Hingga: <V v={v.to} date w={28} />{daysInclusive(v.from, v.to) && <span> ({daysInclusive(v.from, v.to)} hari)</span>}</p>
      <p className="fd-p">Surat ini dikeluarkan atas permintaan ibu/bapa/penjaga untuk tujuan pengesahan kepada pihak majikan.</p>
      <p className="fd-p">Sekian, terima kasih.</p>
      <p className="fd-p">Yang benar,</p>
      <div className="fd-grow" />
      <Sign v={v} c={c} lang="ms" />
    </Page>
  ),
};

/* ------------------------------------------------------------------ */
/* 4. Clinical Laboratory Report (Influenza A/B & COVID-19)           */
/* ------------------------------------------------------------------ */
const LAB: DocTemplate = {
  id: 'lab-influenza-covid', title: 'Laporan Makmal Influenza & COVID-19', desc: 'Clinical laboratory report – ujian pantas Influenza A/B & COVID-19', lang: 'en', icon: FlaskConical,
  fileStem: 'Laporan_Influenza_COVID', nameKey: 'name', today: ['sampleDate'],
  auto: { ic: 'ic', sex: 'sex', sexValues: ['MALE', 'FEMALE'], age: 'age', ref: 'sampleDate' },
  sections: [
    { title: 'Pesakit', fields: [
      { key: 'name', label: 'Nama', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP / Pasport', kind: 'ic', max: 30, half: true },
      { key: 'age', label: 'Umur', kind: 'text', max: 30, half: true },
      { key: 'sex', label: 'Jantina', kind: 'choice', options: SEX_EN },
      { key: 'attending', label: 'Doktor yang merawat', kind: 'text', max: 120, help: 'Kosongkan untuk guna nama doktor di bawah.' },
      { key: 'sampleDate', label: 'Tarikh sampel diambil', kind: 'date', half: true },
    ] },
    { title: 'Keputusan', fields: [
      { key: 'fluA', label: 'Influenza A antigen', kind: 'choice', options: RES },
      { key: 'fluB', label: 'Influenza B antigen', kind: 'choice', options: RES },
      { key: 'covid', label: 'COVID-19 (SARS-CoV-2)', kind: 'choice', options: RES },
    ] },
    { title: 'Dilaporkan oleh', fields: [DOCTOR] },
  ],
  render: (v, c) => (
    <Page c={c}>
      <div className="fd-rule" style={{ marginTop: 0 }} />
      <div className="fd-ttl" style={{ margin: '1mm 0 1mm' }}>CLINICAL LABORATORY REPORT</div>
      <div className="fd-rule" style={{ marginBottom: '4mm' }} />
      <KV lw={52} rows={[
        ['NAME', <V key="n" v={v.name} up w={90} />],
        ['I/C NUMBER', <V key="i" v={v.ic} w={55} />],
        ['AGE', <V key="a" v={v.age} w={30} />],
        ['GENDER', <V key="g" v={label(SEX_EN, v.sex)} w={30} />],
        ['ATTENDING DOCTOR', <V key="d" v={t(v.attending) || v.doctorName} up w={80} />],
        ['DATE OF SAMPLE TAKEN', <V key="s" v={v.sampleDate} date w={30} />],
      ]} />
      <div className="fd-rule" />
      <table className="fd-tbl" style={{ marginTop: '3mm' }}>
        <thead><tr><th className="fd-c">RAPID ANTIGEN TEST</th><th className="fd-c">RESULT</th></tr></thead>
        <tbody>
          <tr><td>INFLUENZA A ANTIGEN</td><td className="fd-c">{resultCell(v.fluA, '')}</td></tr>
          <tr><td>INFLUENZA B ANTIGEN</td><td className="fd-c">{resultCell(v.fluB, '')}</td></tr>
          <tr><td>COVID-19 (SARS-CoV-2)</td><td className="fd-c">{resultCell(v.covid, '')}</td></tr>
        </tbody>
      </table>
      <div className="fd-rule" style={{ marginTop: '4mm' }} />
      <p className="fd-p"><b>REPORTED BY:</b> {t(v.doctorName) ? <b className="fd-up">{t(v.doctorName)}{t(v.doctorMmc) && ` (MMC ${t(v.doctorMmc)})`}</b> : <V w={90} />}</p>
      <div className="fd-grow" />
      <Sign v={v} c={c} lang="en" />
    </Page>
  ),
};

/* ------------------------------------------------------------------ */
/* 6. Urine Drug Report                                                */
/* ------------------------------------------------------------------ */
const DRUGS: [string, string][] = [
  ['opiates', 'OPIATES (OPIUM / HEROIN / MORPHINE)'],
  ['meth', 'METHAMPHETAMINE'],
  ['thc', 'CANNABIS (THC)'],
  ['mdma', 'MDMA (ECSTASY)'],
  ['amph', 'AMPHETAMINE'],
];
function drugSummary(v: Values): { result: string; conclusion: string } {
  const done = DRUGS.every(([k]) => v[k]);
  const pos = DRUGS.filter(([k]) => v[k] === 'POSITIVE').map(([, n]) => n.replace(/ \(.*\)$/, ''));
  if (pos.length) return { result: 'POSITIVE', conclusion: `Positive for ${pos.join(', ')}.` };
  return done ? { result: 'NEGATIVE', conclusion: 'Negative for all drugs tested.' } : { result: '', conclusion: '' };
}
const URINE: DocTemplate = {
  id: 'urine-drug', title: 'Laporan Ujian Dadah Urin', desc: 'Urine drug report (5 jenis dadah)', lang: 'en', icon: Microscope,
  fileStem: 'Laporan_Ujian_Dadah_Urin', nameKey: 'name', today: ['date'],
  sections: [
    { title: 'Pesakit', fields: [
      { key: 'name', label: 'Nama', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP / Pasport', kind: 'ic', max: 30, half: true },
      { key: 'date', label: 'Tarikh', kind: 'date', half: true },
    ] },
    { title: 'Keputusan', fields: [
      ...DRUGS.map(([key, n]) => ({ key, label: n, kind: 'choice' as const, options: RES2 })),
      { key: 'conclusion', label: 'Kesimpulan', kind: 'textarea' as const, rows: 2, max: 200, help: 'Kosongkan untuk kesimpulan automatik (cth "Negative for all drugs tested.").' },
    ] },
    { title: 'Dilaporkan oleh', fields: [DOCTOR] },
  ],
  render: (v, c) => {
    const s = drugSummary(v);
    return (
      <Page c={c}>
        <div className="fd-rule" style={{ marginTop: 0 }} />
        <div className="fd-ttl" style={{ margin: '1mm 0 1mm' }}>URINE DRUG REPORT</div>
        <div className="fd-rule" style={{ marginBottom: '4mm' }} />
        <KV lw={36} rows={[
          ['NAME', <V key="n" v={v.name} up w={90} />],
          ['I/C NUMBER', <V key="i" v={v.ic} w={55} />],
          ['DATE', <V key="d" v={v.date} date w={30} />],
          ['RESULT', s.result ? <b key="r" className={s.result === 'POSITIVE' ? 'fd-pos' : undefined}>{s.result}</b> : <V key="r" w={40} />],
        ]} />
        <div className="fd-rule" />
        <table className="fd-tbl" style={{ marginTop: '3mm' }}>
          <thead><tr><th className="fd-c">URINE DRUG TEST</th><th className="fd-c">RESULT</th></tr></thead>
          <tbody>{DRUGS.map(([k, n]) => <tr key={k}><td className="fd-c">{n}</td><td className="fd-c">{resultCell(v[k])}</td></tr>)}</tbody>
        </table>
        <p className="fd-p"><b>CONCLUSION:</b> <V v={t(v.conclusion) || s.conclusion} w={130} /></p>
        <div className="fd-rule" />
        <p className="fd-p"><b>REPORTED BY:</b> {t(v.doctorName) ? <b className="fd-up">{t(v.doctorName)}{t(v.doctorMmc) && ` (MMC ${t(v.doctorMmc)})`}</b> : <V w={90} />}</p>
        <div className="fd-grow" />
        <Sign v={v} c={c} lang="en" />
      </Page>
    );
  },
};

/* ------------------------------------------------------------------ */
/* 7. Medical Check-Up Form                                            */
/* ------------------------------------------------------------------ */
const MEDICAL: DocTemplate = {
  id: 'medical-checkup', title: 'Borang Pemeriksaan Kesihatan', desc: 'Medical check-up form – kelayakan bekerja (FIT / UNFIT)', lang: 'en', icon: HeartPulse,
  fileStem: 'Medical_Check_Up', nameKey: 'name', today: ['date'],
  auto: { ic: 'ic', dob: 'dob', sex: 'sex', sexValues: ['MALE', 'FEMALE'] },
  sections: [
    { title: 'Pesakit', fields: [
      { key: 'name', label: 'Nama', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP', kind: 'ic', max: 30, half: true },
      { key: 'dob', label: 'Tarikh lahir', kind: 'date', half: true },
      { key: 'sex', label: 'Jantina', kind: 'choice', options: SEX_EN },
      { key: 'lmp', label: 'LMP (wanita)', kind: 'text', max: 30, half: true, placeholder: 'dd/mm/yyyy atau N/A' },
      { key: 'medHx', label: 'Sejarah perubatan', kind: 'textarea', rows: 2, max: 300 },
    ] },
    { title: 'Pemeriksaan fizikal', fields: [
      { key: 'height', label: 'Tinggi', kind: 'number', unit: 'cm', half: true },
      { key: 'weight', label: 'Berat', kind: 'number', unit: 'kg', half: true },
      { key: 'sys', label: 'Sistolik', kind: 'number', unit: 'mmHg', half: true },
      { key: 'dia', label: 'Diastolik', kind: 'number', unit: 'mmHg', half: true },
      { key: 'pulse', label: 'Nadi', kind: 'number', unit: 'bpm', half: true },
    ] },
    { title: 'Pemeriksaan sistemik', fields: [
      { key: 'cvs', label: 'Cardiovascular system', kind: 'text', max: 80, placeholder: 'cth: Normal' },
      { key: 'rs', label: 'Respiratory system', kind: 'text', max: 80 },
      { key: 'gis', label: 'Gastrointestinal system', kind: 'text', max: 80 },
      { key: 'cns', label: 'Nervous system & mental status', kind: 'text', max: 80 },
      { key: 'gus', label: 'Genitourinary system', kind: 'text', max: 80 },
    ] },
    { title: 'Ujian penglihatan & makmal', fields: [
      { key: 'vur', label: 'Tanpa cermin mata – Kanan', kind: 'text', max: 10, half: true, placeholder: '6/6' },
      { key: 'vul', label: 'Tanpa cermin mata – Kiri', kind: 'text', max: 10, half: true },
      { key: 'var', label: 'Dengan cermin mata – Kanan', kind: 'text', max: 10, half: true },
      { key: 'val', label: 'Dengan cermin mata – Kiri', kind: 'text', max: 10, half: true },
      { key: 'urine', label: 'Urine examination', kind: 'text', max: 80 },
      { key: 'urineDrug', label: 'Urine drug test', kind: 'text', max: 80 },
    ] },
    { title: 'Pengesahan', fields: [
      { key: 'fit', label: 'Keputusan', kind: 'choice', options: o(['FIT', 'FIT'], ['UNFIT', 'UNFIT']) },
      { key: 'date', label: 'Tarikh', kind: 'date', half: true },
      DOCTOR,
    ] },
  ],
  render: (v, c) => {
    const pron = v.sex === 'MALE' ? 'he' : v.sex === 'FEMALE' ? 'she' : 'he / she';
    const b = bmi(v.height, v.weight);
    return (
      <Page c={c}>
        <div className="fd-ttl"><span>MEDICAL CHECK UP FORM</span></div>
        <div className="fd-two fd-p" style={{ gridTemplateColumns: '1.35fr 1fr' }}>
          <div><b>NAME :</b> <V v={v.name} up w={70} /></div>
          <div><b>IC NO :</b> <V v={v.ic} w={42} /></div>
          <div><b>D.O.B :</b> <V v={v.dob} date w={30} /></div>
          <div><b>LMP :</b> <V v={v.lmp} w={30} /></div>
        </div>
        <Block label="MEDICAL HISTORY" v={v.medHx} w={130} />
        <div className="fd-h fd-u"><span>PHYSICAL EXAMINATION:</span></div>
        <p className="fd-p">
          HEIGHT : <V v={v.height} w={16} /> cm<span style={{ display: 'inline-block', width: '6mm' }} />
          WEIGHT : <V v={v.weight} w={16} /> kg<span style={{ display: 'inline-block', width: '6mm' }} />
          BMI : <V v={b} w={16} />{b && ' kg/m²'}
        </p>
        <p className="fd-p">
          BLOOD PRESSURE : Systolic <V v={v.sys} w={16} /> / Diastolic <V v={v.dia} w={16} /> mmHg
          <span style={{ display: 'inline-block', width: '6mm' }} />PULSE : <V v={v.pulse} w={16} /> bpm
        </p>
        <div className="fd-h fd-u"><span>SYSTEMIC EXAMINATION:</span></div>
        <KV lw={74} plain rows={[
          ['Cardiovascular system', <V key="1" v={v.cvs} w={60} />],
          ['Respiratory system', <V key="2" v={v.rs} w={60} />],
          ['Gastrointestinal system', <V key="3" v={v.gis} w={60} />],
          ['Nervous System and Mental Status', <V key="4" v={v.cns} w={60} />],
          ['Genitourinary System', <V key="5" v={v.gus} w={60} />],
        ]} />
        <div className="fd-h fd-u"><span>VISION TEST</span></div>
        <KV lw={74} plain rows={[
          ['Unaided', <span key="u">R <V v={v.vur} w={14} /> / L <V v={v.vul} w={14} /></span>],
          ['Aided', <span key="a">R <V v={v.var} w={14} /> / L <V v={v.val} w={14} /></span>],
        ]} />
        <div className="fd-h fd-u"><span>LABORATORY FINDING</span></div>
        <KV lw={74} plain rows={[['Urine Examination', <V key="u" v={v.urine} w={60} />], ['Urine Drug Test', <V key="d" v={v.urineDrug} w={60} />]]} />
        <p className="fd-p" style={{ marginTop: '2mm' }}>
          I therefore certify that {pron} is {v.fit ? <b className={v.fit === 'UNFIT' ? 'fd-pos' : undefined}>{v.fit}</b> : <b>FIT / UNFIT</b>} for employment.
        </p>
        <div className="fd-grow" />
        <Sign v={v} c={c} lang="en" date={v.date} />
      </Page>
    );
  },
};

/* ------------------------------------------------------------------ */
/* 8. Surat Am berkepala surat                                         */
/* ------------------------------------------------------------------ */
const AM_TEXT = {
  ms: { salutation: 'Tuan/Puan,', closing: 'Sekian, terima kasih.', signoff: 'Yang benar,' },
  en: { salutation: 'Dear Sir/Madam,', closing: 'Thank you.', signoff: 'Yours sincerely,' },
};
const AM: DocTemplate = {
  id: 'surat-am', title: 'Surat Am (Kepala Surat)', desc: 'Surat bebas dengan kepala surat rasmi klinik', lang: 'ms', icon: FileSignature,
  fileStem: 'Surat', nameKey: 'subject', today: ['date'],
  defaults: { language: 'ms', ...AM_TEXT.ms },
  onChange: (key, next, prev) => {
    if (key !== 'language' || next.language === prev.language) return next;
    const from = AM_TEXT[prev.language === 'en' ? 'en' : 'ms'];
    const to = AM_TEXT[next.language === 'en' ? 'en' : 'ms'];
    const out = { ...next };
    (Object.keys(to) as (keyof typeof to)[]).forEach((k) => { if (!t(out[k]) || out[k] === from[k]) out[k] = to[k]; });
    return out;
  },
  sections: [
    { title: 'Surat', fields: [
      { key: 'language', label: 'Bahasa surat', kind: 'choice', options: o(['ms', 'Bahasa Melayu'], ['en', 'English']) },
      { key: 'date', label: 'Tarikh', kind: 'date', half: true },
      { key: 'ref', label: 'No. rujukan (pilihan)', kind: 'text', max: 40, half: true },
      { key: 'to', label: 'Kepada', kind: 'textarea', rows: 3, max: 250, placeholder: 'Nama / jawatan\nAlamat' },
      { key: 'salutation', label: 'Sapaan', kind: 'text', max: 60 },
      { key: 'subject', label: 'Perkara', kind: 'text', max: 150 },
      { key: 'body', label: 'Isi surat', kind: 'textarea', rows: 10, max: 2600 },
      { key: 'closing', label: 'Penutup', kind: 'text', max: 80 },
      { key: 'signoff', label: 'Akhiran', kind: 'text', max: 40 },
    ] },
    { title: 'Penandatangan', fields: [DOCTOR] },
  ],
  render: (v, c) => {
    const en = v.language === 'en';
    return (
      <Page c={c}>
        <div className="fd-two fd-p" style={{ gridTemplateColumns: '1fr auto' }}>
          <div>{t(v.ref) && <>{en ? 'Our ref.' : 'Rujukan kami'}: {t(v.ref)}</>}</div>
          <div className="fd-right">{en ? 'Date' : 'Tarikh'}: <V v={v.date} date w={28} /></div>
        </div>
        {t(v.to) && <p className="fd-p" style={{ whiteSpace: 'pre-wrap' }}>{t(v.to)}</p>}
        <p className="fd-p">{t(v.salutation) || (en ? 'Dear Sir/Madam,' : 'Tuan/Puan,')}</p>
        <p className="fd-p"><b><span style={{ borderBottom: '0.3mm solid #111' }} className="fd-up">{t(v.subject) ? `${en ? 'RE' : 'PERKARA'}: ${t(v.subject)}` : (en ? 'RE:' : 'PERKARA:')}</span></b></p>
        <div className="fd-p" style={{ whiteSpace: 'pre-wrap', textAlign: 'justify' }}>{t(v.body)}</div>
        {t(v.closing) && <p className="fd-p">{t(v.closing)}</p>}
        {t(v.signoff) && <p className="fd-p">{t(v.signoff)}</p>}
        <div className="fd-grow" />
        <Sign v={v} c={c} lang={en ? 'en' : 'ms'} />
      </Page>
    );
  },
};


/* ------------------------------------------------------------------ */
/* 9. UFEME (Urine FEME – dipstik 11 parameter)                        */
/* ------------------------------------------------------------------ */
const G = (...xs: string[]) => xs.map((x) => ({ value: x, label: x === 'NEGATIVE' ? 'Negatif' : x === 'NORMAL' ? 'Normal' : x === 'POSITIVE' ? 'Positif' : x === 'TRACE' ? 'Surih (trace)' : x }));
type UfemeRow = { key: string; name: string; opts: Opt[]; ref: string; normal: (v: string) => boolean };
const qual = (...ok: string[]) => (v: string) => ok.includes(v);
const UFEME_ROWS: UfemeRow[] = [
  { key: 'leu', name: 'Leucocyte', opts: G('NEGATIVE', 'TRACE', '1+', '2+', '3+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'nit', name: 'Nitrite', opts: G('NEGATIVE', 'POSITIVE'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'uro', name: 'Urobilinogen', opts: G('NORMAL', '1+', '2+', '3+'), ref: 'Normal', normal: qual('NORMAL') },
  { key: 'pro', name: 'Protein', opts: G('NEGATIVE', 'TRACE', '1+', '2+', '3+', '4+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'ph', name: 'pH', opts: G('5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'), ref: '5.0 – 8.0', normal: (v) => Number(v) >= 5 && Number(v) <= 8 },
  { key: 'bld', name: 'Blood', opts: G('NEGATIVE', 'TRACE', '1+', '2+', '3+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'sg', name: 'Specific Gravity', opts: G('1.000', '1.005', '1.010', '1.015', '1.020', '1.025', '1.030'), ref: '1.005 – 1.030', normal: (v) => Number(v) >= 1.005 && Number(v) <= 1.03 },
  { key: 'asc', name: 'Ascorbic Acid', opts: G('NEGATIVE', '1+', '2+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'ket', name: 'Ketone', opts: G('NEGATIVE', 'TRACE', '1+', '2+', '3+', '4+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'bil', name: 'Bilirubin', opts: G('NEGATIVE', '1+', '2+', '3+'), ref: 'Negative', normal: qual('NEGATIVE') },
  { key: 'glu', name: 'Glucose', opts: G('NEGATIVE', 'TRACE', '1+', '2+', '3+', '4+'), ref: 'Negative', normal: qual('NEGATIVE') },
];
const UFEME: DocTemplate = {
  id: 'ufeme', title: 'Laporan UFEME', desc: 'Urine FEME – keputusan dipstik 11 parameter', lang: 'en', icon: Droplets,
  fileStem: 'Laporan_UFEME', nameKey: 'name', today: ['date'], now: ['time'],
  defaults: { specimen: 'MIDSTREAM URINE' },
  auto: { ic: 'ic', sex: 'sex', sexValues: ['MALE', 'FEMALE'], age: 'age', ref: 'date' },
  quickFill: [{ label: 'Isi semua negatif / normal (pH & SG diisi sendiri)', values: Object.fromEntries(UFEME_ROWS.filter((r) => r.key !== 'ph' && r.key !== 'sg').map((r) => [r.key, r.opts[0].value])) }],
  sections: [
    { title: 'Pesakit', fields: [
      { key: 'name', label: 'Nama', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP / Pasport', kind: 'ic', max: 30, half: true },
      { key: 'age', label: 'Umur', kind: 'text', max: 30, half: true },
      { key: 'sex', label: 'Jantina', kind: 'choice', options: SEX_EN },
      { key: 'date', label: 'Tarikh ujian', kind: 'date', half: true },
      { key: 'time', label: 'Masa', kind: 'time', half: true },
      { key: 'specimen', label: 'Spesimen', kind: 'text', max: 40 },
    ] },
    { title: 'Keputusan dipstik', fields: UFEME_ROWS.map((r) => ({ key: r.key, label: `${r.name} (normal: ${r.ref})`, kind: 'choice' as const, options: r.opts })) },
    { title: 'Ulasan & doktor', fields: [
      { key: 'comment', label: 'Ulasan / tafsiran (pilihan)', kind: 'textarea', rows: 2, max: 250 },
      DOCTOR,
    ] },
  ],
  render: (v, c) => {
    const abn = UFEME_ROWS.filter((r) => v[r.key] && !r.normal(v[r.key]));
    const done = UFEME_ROWS.every((r) => v[r.key]);
    return (
      <Page c={c}>
        <div className="fd-rule" style={{ marginTop: 0 }} />
        <div className="fd-ttl" style={{ margin: '1mm 0 1mm' }}>URINE FEME REPORT</div>
        <div className="fd-rule" style={{ marginBottom: '3.5mm' }} />
        <div className="fd-two fd-p" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
          <div><b>NAME :</b> <V v={v.name} up w={65} /></div>
          <div><b>I/C NO :</b> <V v={v.ic} w={40} /></div>
          <div><b>AGE :</b> <V v={v.age} w={22} />&nbsp;&nbsp; <b>GENDER :</b> <V v={label(SEX_EN, v.sex)} w={22} /></div>
          <div><b>DATE :</b> <V v={v.date} date w={24} />&nbsp; <b>TIME :</b> <V v={v.time} time w={16} /></div>
          <div style={{ gridColumn: '1 / -1' }}><b>SPECIMEN :</b> <V v={v.specimen} up w={50} /></div>
        </div>
        <table className="fd-tbl" style={{ marginTop: '2mm' }}>
          <thead><tr><th style={{ width: '8mm' }} className="fd-c">No.</th><th>PARAMETER</th><th className="fd-c">RESULT</th><th className="fd-c">REFERENCE</th></tr></thead>
          <tbody>
            {UFEME_ROWS.map((r, i) => {
              const val = v[r.key];
              const bad = !!val && !r.normal(val);
              return (
                <tr key={r.key}>
                  <td className="fd-c">{i + 1}.</td>
                  <td>{r.key === 'ph' ? 'pH' : r.name.toUpperCase()}</td>
                  <td className="fd-c">{val ? <b className={bad ? 'fd-pos' : undefined}>{val}{bad ? ' *' : ''}</b> : <V w={24} />}</td>
                  <td className="fd-c">{r.ref.toUpperCase()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="fd-small fd-p">* Outside reference range.{v.asc && v.asc !== 'NEGATIVE' ? ' Ascorbic acid may cause false-negative blood, glucose, nitrite and bilirubin results.' : ''}</p>
        <p className="fd-p"><b>COMMENT :</b> <V v={t(v.comment) || (done && !abn.length ? 'All parameters within reference range.' : '')} w={130} /></p>
        <div className="fd-rule" />
        <p className="fd-p"><b>REPORTED BY:</b> {t(v.doctorName) ? <b className="fd-up">{t(v.doctorName)}{t(v.doctorMmc) && ` (MMC ${t(v.doctorMmc)})`}</b> : <V w={90} />}</p>
        <div className="fd-grow" />
        <Sign v={v} c={c} lang="en" />
      </Page>
    );
  },
};


/* ------------------------------------------------------------------ */
/* Pembantu dwibahasa                                                  */
/* ------------------------------------------------------------------ */
const En = ({ children }: { children: ReactNode }) => <span className="fd-en">{children}</span>;
function SigBox({ img, lines, width = 72 }: { img?: string | null; lines: ReactNode[]; width?: number }) {
  return (
    <div style={{ minWidth: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {img ? <img className="fd-sigimg" src={img} alt="" style={{ height: '13mm' }} /> : <div style={{ height: '13mm' }} />}
      <div style={{ borderTop: '0.3mm solid #111', width: `${width}mm`, paddingTop: '0.8mm' }}>
        {lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Surat Jaga Anak (Sijil Penjaga) – dwibahasa                    */
/* ------------------------------------------------------------------ */
const RELATION = o(['IBU', 'Ibu'], ['BAPA', 'Bapa'], ['PENJAGA', 'Penjaga']);
const REL_EN: Record<string, string> = { IBU: 'Mother', BAPA: 'Father', PENJAGA: 'Guardian' };
const JAGA: DocTemplate = {
  id: 'surat-jaga-anak', title: 'Surat Jaga Anak (Sijil Penjaga)', desc: 'Sijil ringkas dwibahasa untuk majikan – tempoh & bilangan hari, diagnosis boleh dirahsiakan', lang: 'ms', icon: HandHeart,
  fileStem: 'Surat_Jaga_Anak', nameKey: 'child', today: ['visit', 'from', 'date'],
  defaults: { dxMode: 'nyata' },
  auto: { ic: 'childIc', age: 'age', ref: 'visit' },
  sections: [
    { title: 'Kanak-kanak (pesakit)', fields: [
      { key: 'child', label: 'Nama kanak-kanak', kind: 'text', max: 120 },
      { key: 'childIc', label: 'No. MyKid / Sijil Lahir', kind: 'ic', max: 30, half: true },
      { key: 'age', label: 'Umur', kind: 'text', max: 30, half: true },
      { key: 'visit', label: 'Tarikh pemeriksaan', kind: 'date', half: true },
      { key: 'dxMode', label: 'Diagnosis pada sijil', kind: 'choice', options: o(['nyata', 'Nyatakan'], ['rahsia', 'Rahsiakan']) },
      { key: 'dx', label: 'Diagnosis', kind: 'text', max: 120, placeholder: 'cth: Demam virus / Tonsilitis', help: 'Pilih "Rahsiakan" jika ibu bapa tidak mahu diagnosis dinyatakan kepada majikan.' },
    ] },
    { title: 'Ibu / bapa / penjaga', fields: [
      { key: 'parent', label: 'Nama ibu / bapa / penjaga', kind: 'text', max: 120 },
      { key: 'parentIc', label: 'No. Kad Pengenalan', kind: 'ic', max: 30, half: true },
      { key: 'relation', label: 'Hubungan', kind: 'choice', options: RELATION },
      { key: 'employer', label: 'Majikan / tempat kerja (pilihan)', kind: 'text', max: 120 },
    ] },
    { title: 'Tempoh penjagaan', fields: [
      { key: 'from', label: 'Dari', kind: 'date', half: true },
      { key: 'to', label: 'Hingga', kind: 'date', half: true },
      { key: 'date', label: 'Tarikh sijil', kind: 'date', half: true },
      DOCTOR,
    ] },
  ],
  render: (v, c) => {
    const days = daysInclusive(v.from, v.to);
    const dx = v.dxMode === 'rahsia' ? <span>Dirahsiakan atas permintaan <En>(Confidential)</En></span> : <V v={v.dx} w={80} />;
    return (
      <Page c={c}>
        <div className="fd-ttl" style={{ marginBottom: '0.5mm' }}><span>SIJIL MENJAGA ANAK SAKIT</span></div>
        <p className="fd-center" style={{ marginBottom: '4mm' }}><En>Certificate for Parent / Guardian Caring for a Sick Child</En></p>
        <p className="fd-p">Disahkan bahawa kanak-kanak di bawah telah diperiksa di klinik ini dan memerlukan penjagaan serta pemantauan oleh ibu/bapa/penjaga di rumah.<br /><En>This is to certify that the child below was examined at this clinic and requires care and supervision by a parent/guardian at home.</En></p>
        <table className="fd-tbl">
          <tbody>
            <tr><th style={{ width: '62mm' }}>Nama kanak-kanak <En>/ Child&apos;s name</En></th><td><V v={v.child} up w={80} /></td></tr>
            <tr><th>No. MyKid / Sijil Lahir <En>/ ID no.</En></th><td><V v={v.childIc} w={50} /></td></tr>
            <tr><th>Umur <En>/ Age</En></th><td><V v={v.age} w={30} /></td></tr>
            <tr><th>Tarikh pemeriksaan <En>/ Date examined</En></th><td><V v={v.visit} date w={30} /></td></tr>
            <tr><th>Diagnosis</th><td>{dx}</td></tr>
          </tbody>
        </table>
        <table className="fd-tbl">
          <tbody>
            <tr><th style={{ width: '62mm' }}>Nama ibu / bapa / penjaga <En>/ Parent / guardian</En></th><td><V v={v.parent} up w={80} /></td></tr>
            <tr><th>No. Kad Pengenalan <En>/ IC no.</En></th><td><V v={v.parentIc} w={50} /></td></tr>
            <tr><th>Hubungan <En>/ Relationship</En></th><td>{v.relation ? <b>{v.relation} <En>/ {REL_EN[v.relation]}</En></b> : <span>IBU / BAPA / PENJAGA</span>}</td></tr>
            {t(v.employer) && <tr><th>Majikan <En>/ Employer</En></th><td><b>{t(v.employer)}</b></td></tr>}
          </tbody>
        </table>
        <div style={{ border: '0.45mm solid #1F3864', borderRadius: '1.5mm', padding: '2.5mm 3.5mm', margin: '1mm 0 2.6mm' }}>
          <b>Tempoh penjagaan</b> <En>/ Care period</En>: {days ? <b style={{ fontSize: '1.15em' }}>{days} hari <En>/ {days === 1 ? 'day' : 'days'}</En></b> : <V w={18} />}
          <div style={{ marginTop: '1mm' }}>Dari <En>/ From</En> <V v={v.from} date w={28} />&nbsp;&nbsp; hingga <En>/ to</En> <V v={v.to} date w={28} /></div>
        </div>
        <p className="fd-small fd-p">Sijil ini mengesahkan keperluan penjagaan sahaja; kelulusan cuti adalah tertakluk kepada majikan.<br /><En>This certificate confirms the need for care only; leave approval is at the employer&apos;s discretion.</En></p>
        <div className="fd-grow" />
        <Sign v={v} c={c} lang="ms" date={v.date} />
      </Page>
    );
  },
};

/* ------------------------------------------------------------------ */
/* 11. Akuan Discaj Atas Risiko Sendiri (AOR)                          */
/* ------------------------------------------------------------------ */
const AOR_OPTS = ['rujukan', 'wad', 'ambulans', 'rawatan', 'ujian'] as const;
const AOR_TXT = {
  ms: {
    title: 'AKUAN DISCAJ ATAS RISIKO SENDIRI (AOR)', A: 'A. BUTIRAN PESAKIT', B: 'B. MAKLUMAT KLINIKAL', C: 'C. AKUAN PESAKIT / WAKIL', D: 'D. PENGESAHAN DOKTOR',
    name: 'Nama', ic: 'No. KP', age: 'Umur', sex: 'Jantina', tel: 'Tel.', date: 'Tarikh', time: 'Masa', addr: 'Alamat',
    dx: 'Diagnosis / tanggapan klinikal', refused: 'Rawatan / tindakan yang disyorkan tetapi DITOLAK', detail: 'Butiran', risks: 'Risiko yang telah diterangkan', advice: 'Nasihat semasa keluar', reason: 'Sebab penolakan', lang: 'Bahasa penerangan',
    opts: { rujukan: 'Rujukan ke hospital / pakar', wad: 'Kemasukan ke wad', ambulans: 'Pemindahan dengan ambulans', rawatan: 'Rawatan / prosedur yang disyorkan', ujian: 'Ujian / penyiasatan lanjut' } as Record<string, string>,
    sigP: 'Tandatangan pesakit', sigR: 'Tandatangan wakil', sigW: 'Tandatangan saksi', sigD: 'Tandatangan & cop doktor', dt: 'Tarikh / masa', role: 'Jawatan',
    doc: 'Saya telah menerangkan keadaan pesakit, rawatan yang disyorkan dan risiko penolakannya dalam bahasa yang difahami oleh pesakit / wakil.',
    sexes: { LELAKI: 'LELAKI', PEREMPUAN: 'PEREMPUAN' } as Record<string, string>,
    langs: { 'BAHASA MELAYU': 'BAHASA MELAYU', ENGLISH: 'BAHASA INGGERIS', 'LAIN-LAIN': 'LAIN-LAIN' } as Record<string, string>,
  },
  en: {
    title: 'DISCHARGE AT OWN RISK (AOR) DECLARATION', A: 'A. PATIENT DETAILS', B: 'B. CLINICAL INFORMATION', C: 'C. PATIENT / REPRESENTATIVE DECLARATION', D: "D. DOCTOR'S CONFIRMATION",
    name: 'Name', ic: 'IC / Passport', age: 'Age', sex: 'Sex', tel: 'Tel.', date: 'Date', time: 'Time', addr: 'Address',
    dx: 'Diagnosis / clinical impression', refused: 'Recommended treatment / action DECLINED', detail: 'Details', risks: 'Risks explained', advice: 'Advice on leaving', reason: 'Reason for declining', lang: 'Language of explanation',
    opts: { rujukan: 'Referral to hospital / specialist', wad: 'Hospital admission', ambulans: 'Ambulance transfer', rawatan: 'Recommended treatment / procedure', ujian: 'Further tests / investigations' } as Record<string, string>,
    sigP: 'Patient signature', sigR: 'Representative signature', sigW: 'Witness signature', sigD: "Doctor's signature & stamp", dt: 'Date / time', role: 'Position',
    doc: 'I have explained the patient\u2019s condition, the recommended treatment and the risks of declining it in a language the patient / representative understands.',
    sexes: { LELAKI: 'MALE', PEREMPUAN: 'FEMALE' } as Record<string, string>,
    langs: { 'BAHASA MELAYU': 'MALAY', ENGLISH: 'ENGLISH', 'LAIN-LAIN': 'OTHER' } as Record<string, string>,
  },
};
const AOR: DocTemplate = {
  id: 'aor', title: 'Akuan Discaj Atas Risiko Sendiri (AOR)', desc: 'Pesakit menolak rujukan / rawatan & keluar atas risiko sendiri – BM atau English, tandatangan pesakit, saksi & doktor', lang: 'ms', icon: FileWarning,
  fileStem: 'Akuan_Discaj_AOR', nameKey: 'name', today: ['date'], now: ['time'],
  ink: '#111111',
  defaults: {
    formLang: 'ms',
    risks: 'Keadaan kesihatan bertambah teruk, komplikasi serius, kecacatan kekal atau kematian.',
    advice: 'Dapatkan rawatan segera di hospital terdekat atau hubungi 999 jika keadaan bertambah teruk.',
    language: 'BAHASA MELAYU',
  },
  onChange: (key, next, prev) => {
    if (key !== 'formLang' || next.formLang === prev.formLang) return next;
    const T = {
      ms: { risks: 'Keadaan kesihatan bertambah teruk, komplikasi serius, kecacatan kekal atau kematian.', advice: 'Dapatkan rawatan segera di hospital terdekat atau hubungi 999 jika keadaan bertambah teruk.' },
      en: { risks: 'Worsening of the condition, serious complications, permanent disability or death.', advice: 'Seek urgent treatment at the nearest hospital or call 999 if the condition worsens.' },
    };
    const from = T[prev.formLang === 'en' ? 'en' : 'ms'], to = T[next.formLang === 'en' ? 'en' : 'ms'];
    const out = { ...next };
    (['risks', 'advice'] as const).forEach((k) => { if (!t(out[k]) || out[k] === from[k]) out[k] = to[k]; });
    return out;
  },
  auto: { ic: 'ic', sex: 'sex', sexValues: ['LELAKI', 'PEREMPUAN'], age: 'age', ref: 'date' },
  signatures: [
    { key: 'patient', label: 'Tandatangan pesakit / wakil' },
    { key: 'witness', label: 'Tandatangan saksi' },
  ],
  sections: [
    { title: 'Bahasa borang', fields: [
      { key: 'formLang', label: 'Borang dicetak dalam', kind: 'choice', options: o(['ms', 'Bahasa Melayu'], ['en', 'English']) },
    ] },
    { title: 'A. Butiran pesakit', fields: [
      { key: 'name', label: 'Nama pesakit', kind: 'text', max: 120 },
      { key: 'ic', label: 'No. KP / MyKid / Pasport', kind: 'ic', max: 30, half: true },
      { key: 'phone', label: 'No. telefon', kind: 'text', max: 20, half: true },
      { key: 'age', label: 'Umur', kind: 'text', max: 30, half: true },
      { key: 'sex', label: 'Jantina', kind: 'choice', options: o(['LELAKI', 'Lelaki'], ['PEREMPUAN', 'Perempuan']) },
      { key: 'address', label: 'Alamat', kind: 'textarea', rows: 2, max: 200 },
      { key: 'date', label: 'Tarikh', kind: 'date', half: true },
      { key: 'time', label: 'Masa', kind: 'time', half: true },
    ] },
    { title: 'B. Maklumat klinikal (doktor)', fields: [
      { key: 'dx', label: 'Diagnosis / tanggapan klinikal', kind: 'textarea', rows: 2, max: 250 },
      { key: 'refused', label: 'Rawatan / tindakan yang disyorkan tetapi DITOLAK', kind: 'multi', options: AOR_OPTS.map((k) => ({ value: k, label: AOR_TXT.ms.opts[k] })) },
      { key: 'refusedDetail', label: 'Butiran (pilihan)', kind: 'text', max: 160, placeholder: 'cth: Rujukan ke Jabatan Kecemasan, Hospital Kajang' },
      { key: 'risks', label: 'Risiko yang telah diterangkan', kind: 'textarea', rows: 2, max: 300 },
      { key: 'advice', label: 'Nasihat semasa keluar', kind: 'textarea', rows: 2, max: 250 },
      { key: 'reason', label: 'Sebab penolakan (jika dinyatakan)', kind: 'text', max: 150 },
      { key: 'language', label: 'Bahasa penerangan kepada pesakit', kind: 'choice', options: o(['BAHASA MELAYU', 'Bahasa Melayu'], ['ENGLISH', 'English'], ['LAIN-LAIN', 'Lain-lain']) },
    ] },
    { title: 'C. Wakil (jika pesakit kanak-kanak / tidak berupaya)', fields: [
      { key: 'rep', label: 'Nama wakil', kind: 'text', max: 120 },
      { key: 'repIc', label: 'No. KP wakil', kind: 'ic', max: 30, half: true },
      { key: 'repRel', label: 'Hubungan dengan pesakit', kind: 'text', max: 40, half: true, placeholder: 'cth: Ibu / Suami' },
    ] },
    { title: 'D. Saksi & doktor', fields: [
      { key: 'witness', label: 'Nama saksi (kakitangan)', kind: 'text', max: 120 },
      { key: 'witnessRole', label: 'Jawatan saksi', kind: 'text', max: 60, half: true, placeholder: 'cth: Jururawat' },
      DOCTOR,
    ] },
  ],
  render: (v, c) => {
    const en = v.formLang === 'en';
    const L = AOR_TXT[en ? 'en' : 'ms'];
    const byRep = !!t(v.rep);
    const who = byRep ? v.rep : v.name;
    const whoIc = byRep ? v.repIc : v.ic;
    const refused = AOR_OPTS.filter((k) => has(v.refused, k)).map((k) => L.opts[k]);
    const refusedText = refused.length ? <b>{refused.join(', ').toLowerCase()}</b> : (en ? 'the recommended treatment / action above' : 'rawatan / tindakan yang disyorkan di atas');
    const clinic = 'Poliklinik Flooreka Teras Jernang';
    return (
      <Page c={c}>
        <div className="fd-ttl" style={{ marginBottom: '2.6mm' }}><span>{L.title}</span></div>
        <div className="fd-sec fd-k" style={{ marginTop: 0 }}>{L.A}</div>
        <div className="fd-two">
          <div style={{ gridColumn: '1 / -1' }}>{L.name}: <V v={v.name} up w={110} /></div>
          <div>{L.ic}: <V v={v.ic} w={40} /></div>
          <div>{L.age}: <V v={en ? (v.age || '').replace(/\btahun\b/g, 'years').replace(/\bbulan\b/g, 'months').replace(/\bhari\b/g, 'days') : v.age} w={16} />&nbsp; {L.sex}: <V v={L.sexes[v.sex] ?? v.sex} w={18} /></div>
          <div>{L.tel}: <V v={v.phone} w={40} /></div>
          <div>{L.date}: <V v={v.date} date w={22} />&nbsp; {L.time}: <V v={v.time} time lang={en ? 'en' : 'ms'} w={16} /></div>
          <div style={{ gridColumn: '1 / -1' }}>{L.addr}: <V v={v.address} w={120} /></div>
        </div>
        <div className="fd-sec fd-k">{L.B}</div>
        <p className="fd-p" style={{ marginBottom: '1.2mm' }}><b>{L.dx}:</b> <V v={v.dx} w={100} /></p>
        <p style={{ marginBottom: '0.6mm' }}><b>{L.refused}:</b></p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '4mm', marginBottom: '1mm' }}>
          {AOR_OPTS.map((k) => <CB key={k} on={has(v.refused, k)} label={L.opts[k]} />)}
        </div>
        {t(v.refusedDetail) && <p className="fd-p" style={{ marginBottom: '1.2mm' }}>{L.detail}: <b>{t(v.refusedDetail)}</b></p>}
        <p className="fd-p" style={{ marginBottom: '1.2mm' }}><b>{L.risks}:</b> <V v={v.risks} w={90} /></p>
        <p className="fd-p" style={{ marginBottom: '1.2mm' }}><b>{L.advice}:</b> <V v={v.advice} w={90} /></p>
        {t(v.reason) && <p className="fd-p" style={{ marginBottom: '1.2mm' }}><b>{L.reason}:</b> {t(v.reason)}</p>}
        <p className="fd-p" style={{ marginBottom: 0 }}><b>{L.lang}:</b> <V v={L.langs[v.language] ?? v.language} w={30} /></p>
        <div className="fd-sec fd-k">{L.C}</div>
        <p className="fd-p" style={{ textAlign: 'justify' }}>
          {en ? (
            <>I, <V v={who} up w={62} /> (IC: <V v={whoIc} w={34} />){byRep ? <>, as the <b>{t(v.repRel) || 'representative'}</b> of the patient above,</> : ','} confirm that the doctor has clearly explained to me the patient&apos;s condition, the recommended treatment and the risks of not receiving it, including the possibility of serious harm or death. I have been given the opportunity to ask questions and I understand the explanation. Of my own free will, I decline {refusedText} and choose to leave the clinic at my own risk. I will not hold {clinic}, its doctors or staff responsible for any consequence of this decision. I understand that I may seek treatment again at this clinic or any health facility at any time.</>
          ) : (
            <>Saya, <V v={who} up w={62} /> (No. KP: <V v={whoIc} w={34} />){byRep ? <>, selaku <b>{t(v.repRel) || 'wakil'}</b> kepada pesakit di atas,</> : ','} mengaku bahawa doktor telah menerangkan kepada saya dengan jelas keadaan kesihatan pesakit, rawatan yang disyorkan dan risiko jika rawatan tersebut tidak diterima, termasuk kemungkinan kecederaan serius atau kematian. Saya telah diberi peluang untuk bertanya dan faham akan penerangan tersebut. Dengan kerelaan sendiri, saya menolak {refusedText} dan memilih untuk meninggalkan klinik atas risiko sendiri. Saya tidak akan mempertanggungjawabkan {clinic}, doktor dan kakitangannya atas sebarang akibat daripada keputusan ini. Saya faham bahawa saya boleh mendapatkan rawatan semula di klinik ini atau di mana-mana fasiliti kesihatan pada bila-bila masa.</>
          )}
        </p>
        <div className="fd-sec fd-k">{L.D}</div>
        <p className="fd-p" style={{ marginBottom: 0 }}>{L.doc}</p>
        <div className="fd-grow" />
        <div className="fd-small" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', columnGap: '6mm', flex: 'none' }}>
          <SigBox width={54} img={c.sigs?.patient} lines={[<b key="a">{byRep ? L.sigR : L.sigP}</b>, <span key="b">{L.name}: <V v={who} up w={40} /></span>, <span key="c">{L.dt}: <V v={v.date} date w={18} /> <V v={v.time} time lang={en ? 'en' : 'ms'} w={12} /></span>]} />
          <SigBox width={54} img={c.sigs?.witness} lines={[<b key="a">{L.sigW}</b>, <span key="b">{L.name}: <V v={v.witness} up w={40} /></span>, <span key="c">{L.role}: <V v={v.witnessRole} w={34} /></span>]} />
          <SigBox width={54} img={c.sig} lines={[<b key="a">{L.sigD}</b>, <span key="b">{L.name}: <V v={v.doctorName} up w={40} /></span>, <span key="c">MMC: <V v={v.doctorMmc} w={24} /></span>]} />
        </div>
      </Page>
    );
  },
};

export const TEMPLATES: DocTemplate[] = [RUJUKAN, MENJAGA, JAGA, KUARANTIN, AOR, MEDICAL, LAB, URINE, UFEME, AM];
export const TEMPLATE_ICON_FALLBACK = ClipboardCheck;
