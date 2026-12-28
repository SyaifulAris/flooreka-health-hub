/**
 * Formulari Ubat – jenis data, label dan carian.
 * Data daripada FormulariKu (SyaifulAris/formulary), yang dibina daripada formulari hospital HDOK, HRPB dan HTAA.
 * Carian diport daripada site/js/cari.js FormulariKu.
 */
export type Hosp = 'HDOK' | 'HRPB' | 'HTAA';
export type Lang = 'ms' | 'en';
export type Pair = readonly [ms: string, en: string];

export interface Entry {
  /** hospital */ h: Hosp;
  /** nama dalam formulari hospital itu, jika berbeza */ n?: string;
  /** kategori preskriber */ k?: string[];
  /** indikasi */ i?: string;
  /** dos */ d?: string;
  /** sekatan preskripsi */ s?: string;
  /** catatan tambahan hospital */ t?: string;
  /** kod atau catatan bekalan */ r?: string;
  /** kod MDC */ m?: string;
  /** bendera semakan data */ f?: string[];
}
export interface Drug {
  id: string;
  /** nama */ n: string;
  /** nama generik */ g: string;
  /** bentuk dos */ b: string;
  /** kumpulan ATC aras pertama */ a: string;
  /** jenama: [0 kekuatan sepadan | 1 bentuk tidak dinyatakan | 2 kekuatan lain, nama] */ j?: [number, string][];
  e: Entry[];
}
export interface FormulariFile { tahun: Record<Hosp, string>; ubat: Drug[] }

export const HOSP: Record<Hosp, [name: string, place: string]> = {
  HDOK: ['Hospital Duchess of Kent', 'Sandakan'],
  HRPB: ['Hospital Raja Permaisuri Bainun', 'Ipoh'],
  HTAA: ['Hospital Tengku Ampuan Afzan', 'Kuantan'],
};

/** [kod, kelas css, BM, EN] */
export const KAT: readonly [string, string, string, string][] = [
  ['A*', 'A1', 'Pakar bagi indikasi tertentu sahaja', 'Consultant/specialist, specific indications only'],
  ['A', 'A', 'Pakar', 'Consultant/specialist'],
  ['A/KK', 'AKK', 'Pakar dan pakar perubatan keluarga', 'Consultant/specialist and family medicine specialist'],
  ['B', 'B', 'Pegawai perubatan', 'Medical officer'],
  ['C', 'C', 'Paramedik', 'Paramedical staff'],
  ['C+', 'CP', 'Paramedik yang menjalankan perbidanan', 'Paramedical staff doing midwifery'],
];

export const SIS: Record<string, Pair> = {
  A: ['Pencernaan dan metabolik', 'Digestive and metabolic'], B: ['Darah', 'Blood'], C: ['Jantung dan salur darah', 'Heart and vessels'],
  D: ['Kulit', 'Skin'], G: ['Genitourinari dan hormon seks', 'Genitourinary'], H: ['Hormon sistemik', 'Systemic hormones'],
  J: ['Jangkitan', 'Infections'], L: ['Kanser dan imun', 'Cancer and immune'], M: ['Otot dan sendi', 'Muscle and joint'],
  N: ['Saraf dan mental', 'Nervous system'], P: ['Parasit', 'Parasites'], R: ['Pernafasan', 'Respiratory'],
  S: ['Mata dan telinga', 'Eye and ear'], V: ['Pelbagai', 'Various'],
};

export const BTK: Record<string, Pair> = {
  tablet: ['Tablet', 'Tablet'], kapsul: ['Kapsul', 'Capsule'], suntikan: ['Suntikan dan infusi', 'Injection and infusion'],
  cecair: ['Cecair oral', 'Oral liquid'], larutan: ['Larutan', 'Solution'], luaran: ['Sapuan luar', 'Topical'], mata: ['Mata', 'Eye'],
  telinga: ['Telinga', 'Ear'], hidung: ['Hidung', 'Nasal'], inhaler: ['Sedutan', 'Inhaled'], supositori: ['Rektal, vagina dan rahim', 'Rectal, vaginal, uterine'],
  tampalan: ['Tampalan', 'Patch'], serbuk: ['Serbuk', 'Powder'], 'gula-gula': ['Gula-gula getah', 'Gum'], lain: ['Lain-lain', 'Other'],
};

/** [teruk?, BM, EN] */
export const BENDERA: Record<string, [boolean, string, string]> = {
  potong: [true, 'Teks ini terputus dalam data sumber. Rujuk formulari asal.', 'This text is cut off in the source data. Check the original formulary.'],
  indikasi: [true, 'Indikasi dalam data sumber adalah untuk ubat lain dan telah dibuang. Rujuk entri hospital lain.', 'The source listed another drug’s indication here, so it was removed. See the other hospitals’ entries.'],
  beza: [false, 'Kandungan entri ini jauh berbeza daripada hospital lain. Banding sebelum guna.', 'This entry differs markedly from the other hospitals. Compare before use.'],
  kategori: [false, 'Kategori preskriber tiada dalam data sumber.', 'Prescriber category is missing from the source data.'],
};

export const flagsOf = (e: Entry) => (e.f || []).filter((f) => BENDERA[f] && !(f === 'kategori' && e.s?.startsWith('Tidak ber')));
export const katOf = (d: Drug) => KAT.map((k) => k[0]).filter((k) => d.e.some((e) => (e.k || []).includes(k)));

/* ------------------------------ Carian ------------------------------ */
const SINONIM: Record<string, string> = {
  pcm: 'paracetamol', acetaminophen: 'paracetamol', panadol: 'paracetamol', gtn: 'glyceryl trinitrate', nitroglycerin: 'glyceryl trinitrate',
  epinephrine: 'adrenaline', norepinephrine: 'noradrenaline', albuterol: 'salbutamol', ventolin: 'salbutamol', lidocaine: 'lignocaine',
  acyclovir: 'aciclovir', aciclovir: 'acyclovir', mtx: 'methotrexate', aspirin: 'acetylsalicylic', asa: 'acetylsalicylic', hctz: 'hydrochlorothiazide',
  furosemide: 'frusemide', frusemide: 'furosemide', hcq: 'hydroxychloroquine', ors: 'oral rehydration', augmentin: 'clavulanate',
  bactrim: 'trimethoprim', cotrimoxazole: 'trimethoprim', nacl: 'sodium chloride', kcl: 'potassium chloride', mgso4: 'magnesium sulphate',
  txa: 'tranexamic', cpz: 'chlorpromazine', cpg: 'clopidogrel', isdn: 'isosorbide dinitrate', ptu: 'propylthiouracil', vit: 'vitamin',
};
const SAKIT: Record<string, string> = {
  demam: 'pyrexia', sakit: 'pain', 'kencing-manis': 'diabetes', 'darah-tinggi': 'hypertension', 'buah-pinggang': 'renal', 'batuk-kering': 'tuberculosis',
  kepala: 'headache', lelah: 'asthma', asma: 'asthma', batuk: 'cough', muntah: 'vomiting', cirit: 'diarrhoea', sembelit: 'constipation', sawan: 'epilepsy',
  gastrik: 'ulcer', gatal: 'pruritus', alahan: 'allergic', kanser: 'carcinoma', jantung: 'heart', kulit: 'skin', malaria: 'malaria', tibi: 'tuberculosis',
  buasir: 'haemorrhoids', kudis: 'scabies', cacing: 'worm', kemurungan: 'depression',
};

export const norm = (t?: string) =>
  (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d)\s+(mg|mcg|g|ml|iu|%)(?![a-z])/g, '$1$2').replace(/[^a-z0-9.%*+/]+/g, ' ').trim();

interface Row { u: Drug; n: string; j: string; i: string; m: string }
export interface Index { rows: Row[]; words: string[]; byId: Map<string, Drug> }
export interface Filters { h?: string; k?: string; a?: string; b?: string }

export function buildIndex(U: Drug[]): Index {
  const k = new Set<string>();
  const rows = U.map((u) => {
    u.g.toLowerCase().match(/[a-z]{5,}/g)?.forEach((x) => k.add(x));
    return {
      u,
      n: norm(u.n),
      j: norm((u.j || []).filter((x) => x[0] < 2).map((x) => x[1]).join(' ; ')),
      i: norm(u.e.map((e) => e.i).join(' ')),
      m: u.e.map((e) => (e.m || '').toLowerCase()).join(' '),
    };
  });
  return { rows, words: [...k], byId: new Map(U.map((u) => [u.id, u])) };
}

function jarak(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
    p = c;
  }
  return p[b.length];
}
const mula = (t: string, w: string) => t.startsWith(w) || t.includes(' ' + w);
function skor(x: Row, w: string) {
  const v = [w];
  if (SINONIM[w]) v.push(SINONIM[w]);
  let s = 0;
  for (const q of v) {
    if (x.n.startsWith(q)) s = Math.max(s, 100);
    else if (mula(x.n, q)) s = Math.max(s, 80);
    else if (q.length > 3 && x.n.includes(q)) s = Math.max(s, 50);
    if (mula(x.j, q)) s = Math.max(s, q === w ? 60 : 20);
  }
  if (!s && w.length > 3 && x.m.startsWith(w)) s = 70;
  if (!s && w.length > 2 && (mula(x.i, w) || (SAKIT[w] && x.i.includes(SAKIT[w])))) s = 25;
  return s;
}

export function search(ix: Index, q: string, t: Filters = {}) {
  const W = norm(q)
    .replace(/\b(kencing manis|darah tinggi|buah pinggang|batuk kering)\b/g, (m) => m.replace(' ', '~'))
    .split(' ').filter(Boolean).map((w) => w.replace('~', '-'));
  const o: { u: Drug; s: number }[] = [];
  for (const x of ix.rows) {
    const u = x.u;
    if (t.h && !u.e.some((e) => e.h === t.h)) continue;
    if (t.b && u.b !== t.b) continue;
    if (t.a && u.a !== t.a) continue;
    if (t.k && !u.e.some((e) => (!t.h || e.h === t.h) && (e.k || []).includes(t.k!))) continue;
    let s = 0;
    let ok = true;
    for (const w of W) {
      const z = skor(x, w);
      if (!z) { ok = false; break; }
      s += z;
    }
    if (ok) o.push({ u, s: s / (W.length || 1) });
  }
  o.sort((a, b) => b.s - a.s || a.u.n.localeCompare(b.u.n, 'en', { numeric: true }));
  return o.map((x) => x.u);
}

/** Cadangan ejaan bagi perkataan pertama yang lebih 3 huruf. */
export function suggest(ix: Index, q: string) {
  const w = norm(q).split(' ').filter((x) => x.length > 3)[0];
  if (!w) return [];
  return ix.words
    .map((k) => [Math.min(jarak(w, k), k.length > w.length ? jarak(w, k.slice(0, w.length)) : 9), k] as const)
    .filter((x) => x[0] <= (w.length > 6 ? 2 : 1))
    .sort((a, b) => a[0] - b[0]).slice(0, 4).map((x) => x[1]);
}

/** Jenama yang menyebabkan padanan (untuk dipaparkan di bawah nama). */
export function brandHit(u: Drug, q: string) {
  const w = norm(q);
  if (!w || norm(u.n).includes(w.split(' ')[0])) return null;
  return (u.j || []).find((j) => j[0] < 2 && norm(j[1]).includes(w))?.[1] ?? null;
}

/** Pecahkan teks formulari kepada perenggan pada penomboran (i., ii.) dan kumpulan umur. Perkataan tidak diubah. */
export function splitText(t: string) {
  return t
    .replace(/(^|[^&,/(]\s|\.)(?=(?:i{1,3}|iv|v|vi{1,3}|ix|x)[).]\s?(?!&|and\b|,))/g, (m, a: string) => (/\b(and|or|to|indication|indikasi)\s$/i.test(a) ? m : a + '\n'))
    .replace(/([.;)]\s)(?=(?:ADULTS?|CHILD(?:REN)?|ELDERLY|INFANTS?|NEONATES?|Adults?|Child(?:ren)?|Maintenance|Initial|Max(?:imum)?)\b[^.]{0,30}:)/g, '$1\n')
    .split('\n').map((x) => x.trim()).filter(Boolean)
    .map((x) => ({ text: x, item: /^(i{1,3}|iv|v|vi{1,3}|ix|x)[).]/.test(x) }));
}

/** Teks untuk salin atau kongsi. */
export function copyText(u: Drug, years: Record<string, string>, lang: Lang) {
  const L = (m: string, e: string) => (lang === 'en' ? e : m);
  return (
    u.n + '\n\n' +
    u.e.map((e) =>
      `${e.h} ${years[e.h] ?? ''} | ${L('Kategori', 'Category')}: ${(e.k || ['–']).join(', ')}\n` +
      `${L('Indikasi', 'Indications')}: ${e.i || '–'}\n${L('Dos', 'Dosage')}: ${e.d || '–'}` +
      (e.s ? `\n${L('Sekatan', 'Restrictions')}: ${e.s}` : '') +
      flagsOf(e).map((f) => '\n! ' + L(BENDERA[f][1], BENDERA[f][2])).join(''),
    ).join('\n\n') +
    '\n\n' + L('Rujukan sahaja. Sahkan sebelum preskripsi.', 'Reference only. Verify before prescribing.')
  );
}
