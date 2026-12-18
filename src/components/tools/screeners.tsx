'use client';
/**
 * Soal selidik saringan untuk orang awam.
 * - Semua pengiraan dalam peranti; tiada jawapan dihantar, disimpan atau dijejak.
 * - Tiada keputusan makmal atau maklumat pengenalan diminta (keperluan laman awam).
 * - Keputusan ialah panduan saringan, bukan diagnosis.
 */
import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, LogIn, RotateCcw } from 'lucide-react';
import { Choice, CrisisBox, Field, Limits, Result, ScoreBar, YES_NO, num } from './calc-ui';
import { waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

type Tone = 'good' | 'warn' | 'bad' | 'info';

function useAnswers(n: number) {
  const [a, setA] = useState<(number | null)[]>(() => Array(n).fill(null));
  const set = (i: number, v: number) => setA((p) => p.map((x, j) => (j === i ? v : x)));
  const reset = () => setA(Array(n).fill(null));
  const done = a.every((x) => x !== null);
  const total = a.reduce<number>((s, x) => s + (x ?? 0), 0);
  const answered = a.filter((x) => x !== null).length;
  return { a, set, reset, done, total, answered };
}

function Progress({ answered, total }: { answered: number; total: number }) {
  return (
    <p className="text-sm text-muted" aria-live="polite">
      {answered}/{total} soalan dijawab
    </p>
  );
}

function ResetBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn-ghost min-h-[40px] px-3 py-2 text-sm" onClick={onClick}>
      <RotateCcw className="h-4 w-4" aria-hidden /> Set semula
    </button>
  );
}

/* ================================ ASMA ================================ */
const GINA_Q = [
  'Simptom asma pada waktu siang lebih daripada 2 kali seminggu?',
  'Terjaga pada waktu malam kerana asma?',
  'Perlu ubat pelega (inhaler biru) lebih daripada 2 kali seminggu? (tidak termasuk sebelum bersenam)',
  'Aktiviti harian terhad kerana asma?',
];
export function Asthma() {
  const q = useAnswers(GINA_Q.length);
  const [pb, setPb] = useState('');
  const [now, setNow] = useState('');
  const pbn = num(pb), nn = num(now);
  const pct = pbn >= 60 && pbn <= 900 && nn >= 30 && nn <= 900 ? (nn / pbn) * 100 : NaN;
  const ctrl: { tone: Tone; title: string; text: string } | null = q.done
    ? q.total === 0
      ? { tone: 'good', title: 'Asma terkawal baik', text: 'Teruskan ubat pencegah seperti diarahkan dan bawa pelan tindakan asma anda ke setiap temu janji.' }
      : q.total <= 2
        ? { tone: 'warn', title: 'Asma terkawal separa', text: 'Bincang dengan doktor: semak teknik penggunaan inhaler, pematuhan ubat pencegah dan pencetus asma.' }
        : { tone: 'bad', title: 'Asma tidak terkawal', text: 'Sila jumpa doktor tidak lama lagi untuk menilai semula rawatan anda.' }
    : null;
  const zone = Number.isFinite(pct)
    ? pct >= 80
      ? { tone: 'good' as const, title: 'Zon HIJAU', text: 'Bacaan ≥ 80% daripada bacaan terbaik peribadi. Teruskan ubat pencegah seperti biasa.' }
      : pct >= 50
        ? { tone: 'warn' as const, title: 'Zon KUNING', text: 'Bacaan 50–79% daripada bacaan terbaik. Ambil ubat pelega dan ikut pelan tindakan asma anda. Jumpa doktor jika tidak bertambah baik.' }
        : { tone: 'bad' as const, title: 'Zon MERAH', text: 'Bacaan < 50% daripada bacaan terbaik. Ambil ubat pelega SEKARANG dan dapatkan rawatan kecemasan segera.' }
    : null;
  return (
    <div className="space-y-8">
      <section aria-labelledby="gina-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="gina-h" className="text-lg">1. Kawalan simptom (4 minggu lepas)</h3>
          <Progress answered={q.answered} total={GINA_Q.length} />
        </div>
        <div className="mt-3 space-y-3">
          {GINA_Q.map((t, i) => (
            <Choice key={i} name={`gina-${i}`} legend={`${i + 1}. ${t}`} options={YES_NO} value={q.a[i]} onChange={(v) => q.set(i, v)} />
          ))}
        </div>
        {ctrl && (
          <Result tone={ctrl.tone} title={ctrl.title}>
            <p>{ctrl.text}</p>
          </Result>
        )}
      </section>

      <section aria-labelledby="pef-h">
        <h3 id="pef-h" className="text-lg">2. Zon bacaan aliran puncak (peak flow)</h3>
        <p className="mt-1 text-sm text-muted">Gunakan bacaan terbaik peribadi yang direkod semasa asma anda terkawal.</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field id="pef-pb" label="Bacaan terbaik peribadi" unit="L/min" value={pb} onChange={setPb} min={60} max={900} step="10" hint="Contoh: 450" />
          <Field id="pef-now" label="Bacaan hari ini" unit="L/min" value={now} onChange={setNow} min={30} max={900} step="10" hint="Ambil bacaan terbaik daripada 3 tiupan" />
        </div>
        {zone && (
          <Result tone={zone.tone} title={<>{zone.title} – {Math.round(pct)}% daripada bacaan terbaik</>}>
            <p>{zone.text}</p>
          </Result>
        )}
      </section>

      <div className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-900 dark:bg-rose-950 dark:text-rose-100" role="note">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm"><strong>Serangan asma teruk – hubungi 999:</strong> sukar bercakap atau bernafas, bibir atau kuku kebiruan, mengantuk atau keliru, atau ubat pelega tidak membantu.</p>
      </div>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>Soalan kawalan simptom berdasarkan penilaian Global Initiative for Asthma (GINA) untuk dewasa dan kanak-kanak 6 tahun ke atas. Zon aliran puncak mengikut pelan tindakan asma lazim (80% dan 50%).</li>
          <li>Penilaian ini tidak menilai risiko serangan pada masa hadapan dan tidak menggantikan semakan oleh doktor.</li>
          <li>Jangan ubah atau hentikan ubat tanpa nasihat doktor.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={() => { q.reset(); setPb(''); setNow(''); }} />
    </div>
  );
}

/* ============================ RISIKO DIABETES ============================ */
const FAMILY = [
  { value: 0, label: 'Tiada' },
  { value: 3, label: 'Datuk/nenek, ibu/bapa saudara atau sepupu' },
  { value: 5, label: 'Ibu/bapa, adik-beradik atau anak' },
];
export function DiabetesRisk() {
  const [sex, setSex] = useState<'L' | 'P' | null>(null);
  const [age, setAge] = useState('');
  const [w, setW] = useState('');
  const [h, setH] = useState('');
  const [waist, setWaist] = useState('');
  const q = useAnswers(5); // aktif, sayur, ubat BP, gula tinggi, keluarga
  const an = num(age), wn = num(w), hn = num(h) / 100, wc = num(waist);
  const okNums = an >= 18 && an <= 100 && wn >= 25 && wn <= 300 && hn >= 1 && hn <= 2.4 && wc >= 40 && wc <= 200;
  const bmi = okNums ? wn / (hn * hn) : NaN;
  const res = useMemo(() => {
    if (!okNums || !sex || !q.done) return null;
    let s = 0;
    s += an < 45 ? 0 : an < 55 ? 2 : an < 65 ? 3 : 4;
    s += bmi < 25 ? 0 : bmi <= 30 ? 1 : 3;
    s += sex === 'L' ? (wc < 94 ? 0 : wc <= 102 ? 3 : 4) : wc < 80 ? 0 : wc <= 88 ? 3 : 4;
    s += q.total;
    const band =
      s < 7 ? { tone: 'good' as const, t: 'Rendah', r: 'lebih kurang 1 daripada 100' }
      : s <= 11 ? { tone: 'info' as const, t: 'Sedikit meningkat', r: 'lebih kurang 1 daripada 25' }
      : s <= 14 ? { tone: 'warn' as const, t: 'Sederhana', r: 'lebih kurang 1 daripada 6' }
      : s <= 20 ? { tone: 'bad' as const, t: 'Tinggi', r: 'lebih kurang 1 daripada 3' }
      : { tone: 'bad' as const, t: 'Sangat tinggi', r: 'lebih kurang 1 daripada 2' };
    return { s, ...band };
  }, [okNums, sex, q.done, q.total, an, bmi, wc]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Untuk dewasa yang <strong>belum</strong> didiagnosis diabetes. Berdasarkan skor FINDRISC (Finnish Diabetes Risk Score) yang menganggar risiko diabetes jenis 2 dalam tempoh 10 tahun.</p>
      <Choice name="dr-sex" legend="Jantina" options={[{ value: 'L', label: 'Lelaki' }, { value: 'P', label: 'Perempuan' }]} value={sex} onChange={setSex} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="dr-age" label="Umur" unit="tahun" value={age} onChange={setAge} min={18} max={100} step="1" />
        <Field id="dr-waist" label="Lilitan pinggang (paras pusat)" unit="cm" value={waist} onChange={setWaist} min={40} max={200} step="1" />
        <Field id="dr-w" label="Berat badan" unit="kg" value={w} onChange={setW} min={25} max={300} />
        <Field id="dr-h" label="Tinggi" unit="cm" value={h} onChange={setH} min={100} max={240} hint={Number.isFinite(bmi) ? `BMI: ${bmi.toFixed(1)} kg/m²` : undefined} />
      </div>
      <Choice name="dr-act" legend="Adakah anda melakukan aktiviti fizikal sekurang-kurangnya 30 minit setiap hari (di tempat kerja atau masa lapang)?" options={[{ value: 0, label: 'Ya' }, { value: 2, label: 'Tidak' }]} value={q.a[0]} onChange={(v) => q.set(0, v)} />
      <Choice name="dr-veg" legend="Adakah anda makan sayur-sayuran, buah-buahan atau beri setiap hari?" options={[{ value: 0, label: 'Ya' }, { value: 1, label: 'Tidak' }]} value={q.a[1]} onChange={(v) => q.set(1, v)} />
      <Choice name="dr-bp" legend="Pernahkah anda mengambil ubat darah tinggi secara berterusan?" options={[{ value: 0, label: 'Tidak' }, { value: 2, label: 'Ya' }]} value={q.a[2]} onChange={(v) => q.set(2, v)} />
      <Choice name="dr-glu" legend="Pernahkah gula darah anda didapati tinggi (contohnya semasa pemeriksaan kesihatan, ketika sakit atau semasa mengandung)?" options={[{ value: 0, label: 'Tidak' }, { value: 5, label: 'Ya' }]} value={q.a[3]} onChange={(v) => q.set(3, v)} />
      <Choice name="dr-fam" legend="Adakah ahli keluarga anda pernah didiagnosis diabetes (jenis 1 atau 2)?" options={FAMILY} value={q.a[4]} onChange={(v) => q.set(4, v)} cols={1} />
      {res && (
        <Result tone={res.tone} title={<>Skor {res.s}/26 – Risiko {res.t}</>}>
          <ScoreBar value={res.s} max={26} bands={[{ upto: 7, color: '#22c55e' }, { upto: 12, color: '#a3e635' }, { upto: 15, color: '#facc15' }, { upto: 21, color: '#fb923c' }, { upto: 26, color: '#dc2626' }]} />
          <p>Anggaran risiko mendapat diabetes jenis 2 dalam 10 tahun: <strong>{res.r}</strong>.</p>
          {res.s >= 12 ? (
            <p className="font-semibold">Disarankan berjumpa doktor untuk ujian gula dalam darah.</p>
          ) : (
            <p>Kekalkan gaya hidup sihat: aktif setiap hari, makan seimbang, kawal berat badan dan lilitan pinggang.</p>
          )}
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>FINDRISC dibangunkan dalam populasi Finland. Orang Asia mungkin berisiko lebih tinggi pada BMI dan lilitan pinggang yang lebih rendah, jadi skor rendah tidak bermakna anda bebas risiko.</li>
          <li>Alat ini tidak mendiagnosis diabetes. Diagnosis memerlukan ujian darah oleh petugas kesihatan.</li>
          <li>Jika anda haus berlebihan, kerap kencing, berat badan turun tanpa sebab atau luka lambat sembuh, jumpa doktor tanpa menunggu skor.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={() => { q.reset(); setSex(null); setAge(''); setW(''); setH(''); setWaist(''); }} />
    </div>
  );
}

/* ================================ OSA ================================ */
const SB_Q = [
  'Adakah anda berdengkur kuat (lebih kuat daripada bercakap, atau boleh didengar dari bilik sebelah)?',
  'Adakah anda selalu rasa letih, lesu atau mengantuk pada waktu siang?',
  'Pernahkah orang lain melihat anda berhenti bernafas, tercungap atau tercekik semasa tidur?',
  'Adakah anda mempunyai tekanan darah tinggi atau sedang dirawat untuknya?',
  'Adakah BMI anda lebih daripada 35 kg/m²?',
  'Adakah umur anda lebih daripada 50 tahun?',
  'Adakah lilitan leher anda lebih daripada 40 cm?',
  'Adakah anda lelaki?',
];
export function StopBang() {
  const q = useAnswers(SB_Q.length);
  const r = q.done
    ? q.total <= 2
      ? { tone: 'good' as const, t: 'Risiko rendah', x: 'Risiko apnea tidur obstruktif (OSA) sederhana hingga teruk adalah rendah.' }
      : q.total <= 4
        ? { tone: 'warn' as const, t: 'Risiko sederhana', x: 'Bincang dengan doktor, terutamanya jika anda mengantuk pada waktu siang atau mempunyai darah tinggi.' }
        : { tone: 'bad' as const, t: 'Risiko tinggi', x: 'Disarankan berjumpa doktor untuk penilaian lanjut dan mungkin ujian tidur (sleep study).' }
    : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Saringan STOP-BANG untuk apnea tidur obstruktif (berdengkur dan berhenti bernafas semasa tidur).</p>
        <Progress answered={q.answered} total={SB_Q.length} />
      </div>
      {SB_Q.map((t, i) => (
        <Choice key={i} name={`sb-${i}`} legend={`${i + 1}. ${t}`} options={YES_NO} value={q.a[i]} onChange={(v) => q.set(i, v)} />
      ))}
      {r && (
        <Result tone={r.tone} title={<>Skor {q.total}/8 – {r.t}</>}>
          <ScoreBar value={q.total} max={8} bands={[{ upto: 3, color: '#22c55e' }, { upto: 5, color: '#facc15' }, { upto: 8, color: '#dc2626' }]} />
          <p>{r.x}</p>
          {q.a[1] === 1 && <p className="font-semibold">Jika anda mengantuk semasa memandu, berhenti berehat. Jangan memandu ketika terlalu mengantuk.</p>}
        </Result>
      )}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>STOP-BANG ialah alat saringan (Chung et al.). Skor 0–2 risiko rendah, 3–4 sederhana, 5–8 tinggi.</li>
          <li>Diagnosis OSA memerlukan ujian tidur. Apnea tidur yang tidak dirawat meningkatkan risiko darah tinggi, penyakit jantung dan kemalangan jalan raya.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={q.reset} />
    </div>
  );
}

/* ================================ IPSS ================================ */
const FREQ5 = [
  { value: 0, label: 'Tidak pernah' },
  { value: 1, label: 'Kurang 1 dalam 5 kali' },
  { value: 2, label: 'Kurang separuh masa' },
  { value: 3, label: 'Lebih kurang separuh masa' },
  { value: 4, label: 'Lebih separuh masa' },
  { value: 5, label: 'Hampir setiap kali' },
];
const IPSS_Q = [
  'Rasa pundi kencing tidak kosong sepenuhnya selepas kencing?',
  'Perlu kencing semula kurang daripada 2 jam selepas kencing?',
  'Kencing berhenti dan bermula semula beberapa kali?',
  'Sukar menahan keinginan untuk kencing?',
  'Pancutan air kencing lemah?',
  'Perlu meneran untuk mula kencing?',
];
const NOCT = [0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: n === 0 ? 'Tiada' : n === 5 ? '5 kali atau lebih' : `${n} kali` }));
const QOL = ['Gembira sekali', 'Gembira', 'Agak berpuas hati', 'Bercampur-campur', 'Agak tidak berpuas hati', 'Tidak gembira', 'Sangat teruk'].map((label, value) => ({ value, label }));
export function Ipss() {
  const q = useAnswers(7);
  const [qol, setQol] = useState<number | null>(null);
  const r = q.done
    ? q.total <= 7
      ? { tone: 'good' as const, t: 'Simptom ringan' }
      : q.total <= 19
        ? { tone: 'warn' as const, t: 'Simptom sederhana' }
        : { tone: 'bad' as const, t: 'Simptom teruk' }
    : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Skor Simptom Prostat Antarabangsa (IPSS) untuk lelaki. Jawab berdasarkan <strong>sebulan yang lepas</strong>.</p>
        <Progress answered={q.answered} total={7} />
      </div>
      {IPSS_Q.map((t, i) => (
        <Choice key={i} name={`ipss-${i}`} legend={`${i + 1}. ${t}`} options={FREQ5} value={q.a[i]} onChange={(v) => q.set(i, v)} cols={3} />
      ))}
      <Choice name="ipss-6" legend="7. Berapa kali biasanya anda bangun pada waktu malam untuk kencing?" options={NOCT} value={q.a[6]} onChange={(v) => q.set(6, v)} cols={6} />
      <Choice name="ipss-qol" legend="Kualiti hidup: jika anda perlu hidup dengan keadaan kencing seperti sekarang sepanjang hayat, bagaimana perasaan anda?" options={QOL} value={qol} onChange={setQol} cols={4} />
      {r && (
        <Result tone={r.tone} title={<>Skor IPSS {q.total}/35 – {r.t}</>}>
          <ScoreBar value={q.total} max={35} bands={[{ upto: 8, color: '#22c55e' }, { upto: 20, color: '#facc15' }, { upto: 35, color: '#dc2626' }]} />
          {qol !== null && <p>Skor kualiti hidup: {qol}/6{qol >= 3 ? ' – simptom menjejaskan kualiti hidup anda.' : '.'}</p>}
          <p>{q.total <= 7 ? 'Pantau simptom. Kurangkan minuman berkafein dan alkohol, serta kurangkan minum air sebelum tidur.' : 'Bincang dengan doktor tentang pemeriksaan prostat dan pilihan rawatan.'}</p>
        </Result>
      )}
      <div className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-900 dark:bg-rose-950 dark:text-rose-100" role="note">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm"><strong>Dapatkan rawatan segera</strong> jika langsung tidak boleh kencing, ada darah dalam air kencing, demam dengan sakit pinggang, atau sakit yang teruk.</p>
      </div>
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>IPSS menilai keterukan simptom saluran kencing bawah: 0–7 ringan, 8–19 sederhana, 20–35 teruk.</li>
          <li>Simptom yang sama boleh berpunca daripada jangkitan, diabetes, batu karang atau kanser. Diagnosis memerlukan pemeriksaan doktor.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={() => { q.reset(); setQol(null); }} />
    </div>
  );
}

/* ========================== KESIHATAN MENTAL ========================== */
const FREQ4 = [
  { value: 0, label: 'Tidak sama sekali' },
  { value: 1, label: 'Beberapa hari' },
  { value: 2, label: 'Lebih separuh hari' },
  { value: 3, label: 'Hampir setiap hari' },
];
const PHQ9_Q = [
  'Kurang minat atau tidak seronok melakukan sesuatu',
  'Rasa sedih, murung atau putus harapan',
  'Sukar tidur, kerap terjaga, atau tidur terlalu banyak',
  'Rasa letih atau kurang tenaga',
  'Kurang selera makan atau makan berlebihan',
  'Rasa diri tidak berguna, gagal, atau telah mengecewakan diri sendiri atau keluarga',
  'Sukar menumpukan perhatian, contohnya semasa membaca atau menonton televisyen',
  'Bergerak atau bercakap terlalu perlahan sehingga disedari orang lain, atau sebaliknya terlalu gelisah sehingga lebih banyak bergerak daripada biasa',
  'Terfikir bahawa lebih baik mati, atau terfikir untuk mencederakan diri sendiri',
];
const GAD7_Q = [
  'Rasa gementar, cemas atau resah',
  'Tidak dapat berhenti atau mengawal rasa risau',
  'Terlalu risau tentang pelbagai perkara',
  'Sukar untuk bertenang',
  'Terlalu gelisah sehingga sukar duduk diam',
  'Mudah marah atau rasa jengkel',
  'Rasa takut seolah-olah sesuatu yang buruk akan berlaku',
];

export function Phq9() {
  const q = useAnswers(9);
  const risk = (q.a[8] ?? 0) > 0;
  const r = q.done
    ? q.total <= 4
      ? { tone: 'good' as const, t: 'Minimum', x: 'Simptom kemurungan minimum. Teruskan menjaga kesihatan mental: tidur cukup, aktif, dan kekal berhubung dengan orang tersayang.' }
      : q.total <= 9
        ? { tone: 'info' as const, t: 'Ringan', x: 'Pantau perasaan anda. Jika simptom berterusan lebih 2 minggu atau menjejaskan kehidupan harian, bincang dengan doktor.' }
        : q.total <= 14
          ? { tone: 'warn' as const, t: 'Sederhana', x: 'Disarankan berjumpa doktor untuk penilaian lanjut. Kemurungan boleh dirawat.' }
          : q.total <= 19
            ? { tone: 'bad' as const, t: 'Sederhana teruk', x: 'Sila jumpa doktor tidak lama lagi untuk penilaian dan rawatan.' }
            : { tone: 'bad' as const, t: 'Teruk', x: 'Sila dapatkan bantuan doktor secepat mungkin. Kemurungan boleh dirawat dan anda berhak mendapat sokongan.' }
    : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Soal selidik PHQ-9 (saringan kemurungan). <strong>Dalam 2 minggu lepas</strong>, berapa kerap anda terganggu oleh perkara berikut?</p>
        <Progress answered={q.answered} total={9} />
      </div>
      {PHQ9_Q.map((t, i) => (
        <Choice key={i} name={`phq-${i}`} legend={`${i + 1}. ${t}`} options={FREQ4} value={q.a[i]} onChange={(v) => q.set(i, v)} cols={4} />
      ))}
      {risk && <CrisisBox strong />}
      {r && (
        <Result tone={r.tone} title={<>Skor PHQ-9 {q.total}/27 – {r.t}</>}>
          <ScoreBar value={q.total} max={27} bands={[{ upto: 5, color: '#22c55e' }, { upto: 10, color: '#a3e635' }, { upto: 15, color: '#facc15' }, { upto: 20, color: '#fb923c' }, { upto: 27, color: '#dc2626' }]} />
          <p>{r.x}</p>
        </Result>
      )}
      {!risk && q.done && q.total >= 10 && <CrisisBox />}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>PHQ-9 ialah alat saringan, bukan diagnosis. Skor: 0–4 minimum, 5–9 ringan, 10–14 sederhana, 15–19 sederhana teruk, 20–27 teruk.</li>
          <li>Terjemahan ini untuk kesedaran. Penilaian penuh perlu dibuat oleh doktor atau pegawai psikologi.</li>
          <li>Jawapan anda tidak dihantar atau disimpan di mana-mana.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={q.reset} />
    </div>
  );
}

export function Gad7() {
  const q = useAnswers(7);
  const r = q.done
    ? q.total <= 4
      ? { tone: 'good' as const, t: 'Minimum', x: 'Simptom kebimbangan minimum.' }
      : q.total <= 9
        ? { tone: 'info' as const, t: 'Ringan', x: 'Cuba teknik pernafasan, senaman dan tidur yang cukup. Jika berterusan, bincang dengan doktor.' }
        : q.total <= 14
          ? { tone: 'warn' as const, t: 'Sederhana', x: 'Disarankan berjumpa doktor untuk penilaian lanjut. Kebimbangan boleh dirawat.' }
          : { tone: 'bad' as const, t: 'Teruk', x: 'Sila jumpa doktor secepat mungkin untuk penilaian dan rawatan.' }
    : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Soal selidik GAD-7 (saringan kebimbangan / anxiety). <strong>Dalam 2 minggu lepas</strong>, berapa kerap anda terganggu oleh perkara berikut?</p>
        <Progress answered={q.answered} total={7} />
      </div>
      {GAD7_Q.map((t, i) => (
        <Choice key={i} name={`gad-${i}`} legend={`${i + 1}. ${t}`} options={FREQ4} value={q.a[i]} onChange={(v) => q.set(i, v)} cols={4} />
      ))}
      {r && (
        <Result tone={r.tone} title={<>Skor GAD-7 {q.total}/21 – {r.t}</>}>
          <ScoreBar value={q.total} max={21} bands={[{ upto: 5, color: '#22c55e' }, { upto: 10, color: '#a3e635' }, { upto: 15, color: '#facc15' }, { upto: 21, color: '#dc2626' }]} />
          <p>{r.x}</p>
        </Result>
      )}
      {q.done && q.total >= 10 && <CrisisBox />}
      <Limits>
        <ul className="list-disc space-y-1 pl-5">
          <li>GAD-7 ialah alat saringan, bukan diagnosis. Skor: 0–4 minimum, 5–9 ringan, 10–14 sederhana, 15–21 teruk.</li>
          <li>Simptom seperti berdebar atau sesak nafas juga boleh berpunca daripada masalah fizikal. Jika ada sakit dada, hubungi 999.</li>
          <li>Jawapan anda tidak dihantar atau disimpan di mana-mana.</li>
        </ul>
      </Limits>
      <ResetBtn onClick={q.reset} />
    </div>
  );
}

/* ====================== UBAT KANAK-KANAK (AWAM) ====================== */
export function PaedsMedsInfo() {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-brand-50 p-5 text-brand-950 ring-1 ring-brand-200 dark:bg-brand-950 dark:text-brand-50 dark:ring-brand-800">
        <p className="font-bold">Kalkulator dos ubat kanak-kanak untuk anggota kesihatan</p>
        <p className="mt-1 text-sm">Kalkulator dos lengkap (termasuk antibiotik, steroid, cecair dan dos kecemasan) disediakan untuk doktor dan anggota kesihatan klinik sahaja, kerana dos ubat preskripsi mesti ditentukan selepas pemeriksaan.</p>
        <a href="/admin?bahagian=klinikal" className="btn-primary mt-3 min-h-[44px]" rel="nofollow">
          <LogIn className="h-4 w-4" aria-hidden /> Log masuk Kalkulator Klinikal <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
      <section aria-labelledby="ibubapa-h">
        <h3 id="ibubapa-h" className="text-lg">Panduan selamat untuk ibu bapa</h3>
        <ul className="prose-health mt-2">
          <li>Ikut dos pada label ubat atau preskripsi doktor. Dos kanak-kanak bergantung pada <strong>berat badan</strong>, bukan umur sahaja.</li>
          <li>Semak <strong>kekuatan ubat</strong> pada botol. Contohnya, sirap paracetamol 120 mg/5 ml dan 250 mg/5 ml memerlukan isipadu berbeza.</li>
          <li>Gunakan picagari atau cawan penyukat yang disertakan, bukan sudu dapur.</li>
          <li>Jangan beri dua ubat yang mengandungi bahan aktif yang sama (contohnya dua jenama paracetamol) pada masa yang sama.</li>
          <li>Jangan beri antibiotik, steroid atau ubat dewasa kepada kanak-kanak tanpa preskripsi doktor.</li>
          <li>Bayi bawah 3 bulan yang demam (38°C ke atas) perlu dibawa berjumpa doktor dengan segera.</li>
          <li>Simpan ubat di tempat tinggi, berkunci dan jauh daripada capaian kanak-kanak.</li>
        </ul>
      </section>
      <div className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-900 dark:bg-rose-950 dark:text-rose-100" role="note">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm"><strong>Hubungi 999 atau pergi ke Jabatan Kecemasan segera</strong> jika anak tertelan ubat secara tidak sengaja atau terlebih dos, sukar bernafas, sawan, terlalu lemah atau sukar dikejutkan, atau ada ruam yang tidak pudar apabila ditekan.</p>
      </div>
      <a href={waLink('Assalamualaikum dan salam sejahtera. Saya ada soalan tentang ubat untuk anak saya.')} target="_blank" rel="noopener noreferrer" className="btn-wa min-h-[44px]">
        <WhatsAppIcon /> Tanya klinik tentang ubat anak melalui WhatsApp
      </a>
      <p className="text-xs text-muted">Jangan hantar gambar kad pengenalan atau keputusan ujian melalui WhatsApp. Untuk kecemasan, jangan tunggu balasan – hubungi 999.</p>
    </div>
  );
}
