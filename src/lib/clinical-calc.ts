/**
 * Formula klinikal (fungsi tulen, diuji dalam scripts/test-clinical.ts).
 * Rujukan dinyatakan pada setiap fungsi. Sahkan secara klinikal sebelum digunakan.
 */

/* ------------------------------- Ginjal / hati ------------------------------- */
/** eGFR CKD-EPI 2021 (tanpa kaum). Scr dalam mg/dL. */
export function egfrCkdEpi2021(scrMgDl: number, age: number, female: boolean) {
  const k = female ? 0.7 : 0.9;
  const a = female ? -0.241 : -0.302;
  const r = scrMgDl / k;
  return 142 * Math.pow(Math.min(r, 1), a) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, age) * (female ? 1.012 : 1);
}

export function ckdStage(e: number): { stage: string; text: string; tone: 'good' | 'info' | 'warn' | 'bad' } {
  if (e >= 90) return { stage: 'G1', text: 'Normal atau tinggi (CKD hanya jika ada tanda kerosakan ginjal, cth. albuminuria).', tone: 'good' };
  if (e >= 60) return { stage: 'G2', text: 'Menurun sedikit (CKD hanya jika ada tanda kerosakan ginjal).', tone: 'info' };
  if (e >= 45) return { stage: 'G3a', text: 'Menurun sedikit hingga sederhana.', tone: 'warn' };
  if (e >= 30) return { stage: 'G3b', text: 'Menurun sederhana hingga teruk. Semak dos ubat mengikut fungsi ginjal.', tone: 'warn' };
  if (e >= 15) return { stage: 'G4', text: 'Menurun teruk. Pertimbangkan rujukan nefrologi.', tone: 'bad' };
  return { stage: 'G5', text: 'Kegagalan ginjal. Rujuk nefrologi.', tone: 'bad' };
}

/** FIB-4 = (umur × AST) / (platelet[10⁹/L] × √ALT) */
export function fib4(age: number, ast: number, alt: number, plt: number) {
  return (age * ast) / (plt * Math.sqrt(alt));
}

/* ------------------------------- Framingham 2008 ------------------------------- */
/** D'Agostino et al., Circulation 2008 – risiko 10 tahun general CVD (%). Kolesterol dalam mmol/L. */
export function framingham2008(p: { female: boolean; age: number; tcMmol: number; hdlMmol: number; sbp: number; treated: boolean; smoker: boolean; diabetes: boolean }) {
  const tc = p.tcMmol * 38.67;
  const hdl = p.hdlMmol * 38.67;
  const L = Math.log;
  if (p.female) {
    const s = 2.32888 * L(p.age) + 1.20904 * L(tc) - 0.70833 * L(hdl) + (p.treated ? 2.82263 : 2.76157) * L(p.sbp) + (p.smoker ? 0.52873 : 0) + (p.diabetes ? 0.69154 : 0);
    return 100 * (1 - Math.pow(0.95012, Math.exp(s - 26.1931)));
  }
  const s = 3.06117 * L(p.age) + 1.1237 * L(tc) - 0.93263 * L(hdl) + (p.treated ? 1.99881 : 1.93303) * L(p.sbp) + (p.smoker ? 0.65451 : 0) + (p.diabetes ? 0.57367 : 0);
  return 100 * (1 - Math.pow(0.88936, Math.exp(s - 23.9802)));
}

/* ------------------------------- Cecair & berat ------------------------------- */
export function hollidaySegarHour(w: number) {
  return w <= 10 ? 4 * w : w <= 20 ? 40 + 2 * (w - 10) : 60 + (w - 20);
}
export function hollidaySegarDay(w: number) {
  return w <= 10 ? 100 * w : w <= 20 ? 1000 + 50 * (w - 10) : 1500 + 20 * (w - 20);
}
/** Berat badan ideal (Devine), tinggi dalam cm. */
export function devineIbw(heightCm: number, male: boolean) {
  return (male ? 50 : 45.5) + 0.91 * (heightCm - 152.4);
}
/** APLS baharu: 0–12 bln (0.5×bln)+4; 1–5 thn (2×thn)+8; 6–12 thn (3×thn)+7. */
export function estWeightApls(ageMonths: number): number | null {
  if (ageMonths < 0) return null;
  if (ageMonths < 12) return 0.5 * ageMonths + 4;
  const y = Math.floor(ageMonths / 12);
  if (y <= 5) return 2 * y + 8;
  if (y <= 12) return 3 * y + 7;
  return null;
}
/** APLS lama (MPP 5th Ed): 3–12 bln (bln+9)/2; 1–10 thn 2×(thn+4). */
export function estWeightOldApls(ageMonths: number): number | null {
  if (ageMonths < 3) return null;
  if (ageMonths < 12) return (ageMonths + 9) / 2;
  const y = Math.floor(ageMonths / 12);
  if (y <= 10) return 2 * (y + 4);
  return null;
}

/* ------------------------------- Dos pediatrik ------------------------------- */
export type PaedsGroup = 'ispa' | 'alahan' | 'asma' | 'antibiotik' | 'lain';
export const PAEDS_GROUPS: { id: PaedsGroup; name: string }[] = [
  { id: 'ispa', name: 'ISPA (URTI/LRTI)' },
  { id: 'alahan', name: 'Alahan' },
  { id: 'asma', name: 'Asma & nebuliser' },
  { id: 'antibiotik', name: 'Antibiotik' },
  { id: 'lain', name: 'Demam & lain-lain' },
];

/** Amaran ikut umur/berat. 'stop' = jangan beri / kontraindikasi; 'caution' = berhati-hati / atas nasihat doktor sahaja. */
export type AgeAlert = { fromM?: number; toM?: number; belowW?: number; level: 'stop' | 'caution'; text: string };
type Strength = { label: string; mgPerMl: number };
type AgeCap = { fromM: number; toM: number; max: number; freq?: string };
type Band = { fromM: number; toM: number; minW?: number; maxW?: number; text: string; stop?: boolean };
type Base = { id: string; name: string; indication: string; groups: PaedsGroup[]; rule: string; freq: string; note?: string; src?: string; alerts?: AgeAlert[] };
export type PaedsDrug =
  | (Base & { kind: 'perDose'; mgPerKg: number; mgPerKgHi?: number; max?: number; ageCaps?: AgeCap[]; strengths?: Strength[] })
  | (Base & { kind: 'perDay'; mgPerKgDay: number; mgPerKgDayHi?: number; maxDay: number; divs: number[]; strengths?: Strength[]; component?: string })
  | (Base & { kind: 'mlPerKg'; mlPerKg: number; maxMl: number })
  | (Base & { kind: 'fixedAge'; bands: Band[] })
  | (Base & { kind: 'oseltamivir' });

const COUGH_COLD_U2: AgeAlert = { toM: 24, level: 'stop', text: 'Ubat batuk & selsema: jangan digunakan bawah 2 tahun (arahan PBKD/NPRA 2009).' };

export const PAEDS_DRUGS: PaedsDrug[] = [
  /* --- Demam --- */
  { id: 'pcm', name: 'Paracetamol sirap', indication: 'demam / sakit', groups: ['ispa', 'lain'], kind: 'perDose', mgPerKg: 15, max: 1000, rule: '15 mg/kg/dos, maks 1 g', freq: 'Setiap 4–6 jam (QID), maks 4 dos dalam 24 jam', strengths: [{ label: '120 mg/5 ml', mgPerMl: 24 }, { label: '250 mg/5 ml', mgPerMl: 50 }],
    alerts: [{ toM: 3, level: 'caution', text: 'Bayi bawah 3 bulan dengan suhu ≥ 38 °C ialah risiko tinggi (NICE NG143): periksa segera, jangan sekadar beri ubat demam.' }] },
  { id: 'pcm-supp', name: 'Paracetamol supositori', indication: 'demam (tidak boleh oral)', groups: ['lain'], kind: 'perDose', mgPerKg: 15, mgPerKgHi: 30, max: 1000, rule: '15–30 mg/kg', freq: 'STAT / PRN', note: 'Saiz sedia ada: 125 mg dan 250 mg. Pilih saiz terdekat tanpa melebihi julat.' },
  { id: 'ibu', name: 'Ibuprofen sirap', indication: 'demam / sakit', groups: ['lain'], kind: 'perDay', mgPerKgDay: 20, mgPerKgDayHi: 30, maxDay: 1200, divs: [3], rule: '20–30 mg/kg/hari dibahagi TDS (label produk)', freq: 'Setiap 6–8 jam, sekurang-kurangnya 4 jam antara dos', strengths: [{ label: '100 mg/5 ml', mgPerMl: 20 }],
    note: 'Elak jika disyaki DENGGI (CPG Denggi KKM), dehidrasi, muntah/cirit-birit teruk, penyakit buah pinggang atau asma yang sensitif NSAID.',
    src: 'SmPC ibuprofen 100 mg/5 ml',
    alerts: [{ toM: 3, level: 'stop', text: 'Tidak sesuai bawah 3 bulan.' }, { belowW: 5, level: 'stop', text: 'Tidak sesuai bawah 5 kg.' }, { fromM: 3, toM: 6, level: 'caution', text: 'Bayi 3–6 bulan: dapatkan nasihat doktor jika simptom lebih 24 jam.' }] },

  /* --- Alahan --- */
  { id: 'cpm', name: 'Chlorphenamine sirap', indication: 'alahan / rinitis', groups: ['alahan'], kind: 'perDose', mgPerKg: 0.1, max: 4, rule: '0.1 mg/kg/dos, maks 4 mg; had harian ikut umur (label)', freq: 'TDS',
    ageCaps: [
      { fromM: 12, toM: 24, max: 1, freq: 'BD sahaja (maks 2 mg/hari)' },
      { fromM: 24, toM: 72, max: 2, freq: 'TDS (maks 6 mg/hari)' },
      { fromM: 72, toM: 144, max: 4, freq: 'TDS (maks 12 mg/hari)' },
    ],
    strengths: [{ label: '2 mg/5 ml', mgPerMl: 0.4 }], src: 'KK Buloh Kasap; SmPC Piriton (had umur)',
    note: 'Antihistamin sedatif: mengantuk atau sebaliknya gelisah/teruja pada kanak-kanak. Jangan semasa serangan asma.',
    alerts: [{ toM: 12, level: 'stop', text: 'Tidak disyorkan bawah 1 tahun (label).' }, { fromM: 12, toM: 24, level: 'caution', text: '1–2 tahun: hanya untuk alahan atas arahan doktor, 1 mg BD. Bukan untuk batuk/selsema (PBKD 2009).' }] },
  { id: 'cetir', name: 'Cetirizine sirap', indication: 'alahan / rinitis / urtikaria', groups: ['alahan'], kind: 'fixedAge', rule: 'Dos tetap ikut umur (5 mg/5 ml)', freq: 'Lihat dos', src: 'SmPC cetirizine 1 mg/ml', bands: [
    { fromM: 0, toM: 24, text: 'Tidak disyorkan bawah 2 tahun (data klinikal tidak mencukupi)', stop: true },
    { fromM: 24, toM: 72, text: '2.5 mg (2.5 ml) BD' },
    { fromM: 72, toM: 144, text: '5 mg (5 ml) BD' },
    { fromM: 144, toM: 1000, text: '10 mg (10 ml) OD' },
  ] },
  { id: 'lorat', name: 'Loratadine sirap', indication: 'alahan / rinitis / urtikaria', groups: ['alahan'], kind: 'fixedAge', rule: 'Ikut umur & berat (5 mg/5 ml)', freq: 'OD', src: 'Sisipan Clarityne (Malaysia) / SmPC loratadine', bands: [
    { fromM: 0, toM: 24, text: 'Tidak disyorkan bawah 2 tahun (keselamatan belum dibuktikan)', stop: true },
    { fromM: 24, toM: 144, maxW: 30, text: '5 mg (5 ml) OD' },
    { fromM: 24, toM: 144, minW: 30.0001, text: '10 mg (10 ml) OD' },
    { fromM: 144, toM: 1000, text: '10 mg (10 ml) OD' },
  ] },
  { id: 'deslor', name: 'Desloratadine sirap', indication: 'alahan / rinitis', groups: ['alahan'], kind: 'fixedAge', rule: 'Dos tetap ikut umur (2.5 mg/5 ml)', freq: 'OD', bands: [
    { fromM: 0, toM: 6, text: 'Tidak disyorkan bawah 6 bulan', stop: true },
    { fromM: 6, toM: 12, text: '1 mg (2 ml) OD' },
    { fromM: 12, toM: 72, text: '1.25 mg (2.5 ml) OD' },
    { fromM: 72, toM: 144, text: '2.5 mg (5 ml) OD' },
    { fromM: 144, toM: 1000, text: '5 mg (10 ml) OD' },
  ] },

  /* --- ISPA --- */
  { id: 'brom', name: 'Bromhexine sirap', indication: 'batuk berkahak', groups: ['ispa'], kind: 'perDose', mgPerKg: 0.15, max: 8, rule: '0.15 mg/kg/dos, maks 8 mg', freq: 'TDS', strengths: [{ label: '4 mg/5 ml', mgPerMl: 0.8 }],
    alerts: [{ toM: 24, level: 'caution', text: 'Bawah 2 tahun: hanya atas nasihat doktor (label produk berbeza). Mukolitik lain (carbocisteine, acetylcysteine) DILARANG bawah 2 tahun.' }] },
  { id: 'osel', name: 'Oseltamivir sirap', indication: 'influenza', groups: ['ispa'], kind: 'oseltamivir', rule: '< 1 thn ikut mg/kg; ≥ 1 thn ikut berat', freq: 'BD selama 5 hari', note: 'Suspensi 6 mg/ml. Bawah 9 bulan: 3 mg/kg; 9–11 bulan: 3.5 mg/kg.' },
  { id: 'amox-urti', name: 'Amoxicillin sirap', indication: 'URTI / faringitis streptokokus', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 25, max: 500, rule: '25 mg/kg/dos, maks 500 mg', freq: 'BD selama 10 hari', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }, { label: '250 mg/5 ml', mgPerMl: 50 }] },
  { id: 'ery-urti', name: 'Erythromycin sirap', indication: 'URTI (alah penisilin)', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 20, max: 800, rule: '20 mg/kg/dos, maks 800 mg', freq: 'BD', strengths: [{ label: '200 mg/5 ml', mgPerMl: 40 }] },
  { id: 'aug', name: 'Amoxicillin-clavulanate (7:1) sirap', indication: 'otitis media / sinusitis', groups: ['ispa', 'antibiotik'], kind: 'perDay', mgPerKgDay: 45, maxDay: 2000, divs: [2], rule: '45 mg/kg/hari (komponen amoxicillin), maks 2 g/hari', freq: 'Dibahagi BD selama 5–7 hari', component: 'amoxicillin', strengths: [{ label: '228 mg/5 ml (amox 200 mg)', mgPerMl: 40 }, { label: '457 mg/5 ml (amox 400 mg)', mgPerMl: 80 }] },
  { id: 'amox-cap', name: 'Amoxicillin dos tinggi', indication: 'pneumonia komuniti (CAP)', groups: ['ispa', 'antibiotik'], kind: 'perDay', mgPerKgDay: 80, mgPerKgDayHi: 90, maxDay: 3000, divs: [2, 3], rule: '80–90 mg/kg/hari, maks 3 g/hari', freq: 'Dibahagi BD atau TDS selama 5–7 hari', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }, { label: '250 mg/5 ml', mgPerMl: 50 }] },
  { id: 'ery-cap', name: 'Erythromycin sirap', indication: 'CAP (atipikal / alah penisilin)', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 20, max: 800, rule: '20 mg/kg/dos, maks 800 mg', freq: 'BD', strengths: [{ label: '200 mg/5 ml', mgPerMl: 40 }] },

  /* --- Asma & nebuliser (MPP 5th Ed 2026) --- */
  { id: 'salb-mdi', name: 'Salbutamol MDI 100 mcg + spacer', indication: 'eksaserbasi asma / wheeze', groups: ['asma'], kind: 'fixedAge', rule: 'Ikut umur (MPP 5th Ed)', freq: 'Setiap 20 minit × 3 dalam jam pertama, kemudian ikut respons', src: 'Paediatric Protocols 5th Ed (2026), Bab Asma', note: 'MDI + spacer lebih efisien daripada nebuliser untuk eksaserbasi ringan–sederhana. Bawah 5 tahun: guna spacer dengan topeng muka.', bands: [
    { fromM: 0, toM: 84, text: '4–6 sedutan (puff)' },
    { fromM: 84, toM: 1000, text: '8–10 sedutan (puff)' },
  ], alerts: [{ toM: 24, level: 'caution', text: 'Bronkiolitis (bawah 2 tahun): bronkodilator tidak disyorkan secara rutin (AAP 2014).' }] },
  { id: 'salb-neb', name: 'Salbutamol nebuliser', indication: 'eksaserbasi asma sederhana–teruk', groups: ['asma'], kind: 'fixedAge', rule: '≤ 5 tahun 2.5 mg; > 5 tahun 5 mg (MPP 5th Ed)', freq: 'Setiap 20 minit × 3 dalam jam pertama, kemudian 1–4 jam ikut respons', src: 'Paediatric Protocols 5th Ed (2026); SmPC Ventolin Respirator Solution', note: 'Cair dengan NS – guna kalkulator "Campuran Nebuliser" untuk isipadu dan nisbah.', bands: [
    { fromM: 0, toM: 72, text: '2.5 mg = 0.5 ml larutan 5 mg/ml, atau 1 nebule 2.5 mg/2.5 ml' },
    { fromM: 72, toM: 1000, text: '5 mg = 1 ml larutan 5 mg/ml, atau 1 nebule 5 mg/2.5 ml' },
  ], alerts: [
    { toM: 18, level: 'caution', text: 'Bawah 18 bulan: keberkesanan nebuliser salbutamol tidak pasti; hipoksemia sementara boleh berlaku – pertimbangkan oksigen (label Ventolin).' },
    { toM: 24, level: 'caution', text: 'Bronkiolitis (bawah 2 tahun): salbutamol tidak disyorkan (AAP 2014).' },
  ] },
  { id: 'ipra-neb', name: 'Ipratropium bromide nebuliser', indication: 'eksaserbasi asma sederhana–teruk (bersama salbutamol)', groups: ['asma'], kind: 'fixedAge', rule: '< 6 thn 125–250 mcg; ≥ 6 thn 250–500 mcg (MPP 5th Ed)', freq: 'Setiap 20 minit × 3 dalam jam pertama, kemudian setiap 6 jam', src: 'Paediatric Protocols 5th Ed (2026)', bands: [
    { fromM: 0, toM: 72, text: '125–250 mcg = 0.5–1 ml larutan 250 mcg/ml' },
    { fromM: 72, toM: 1000, text: '250–500 mcg = 1–2 ml larutan 250 mcg/ml' },
  ] },
  { id: 'pred', name: 'Prednisolone sirap', indication: 'eksaserbasi asma', groups: ['asma'], kind: 'perDose', mgPerKg: 1, mgPerKgHi: 2, max: 50, rule: '1–2 mg/kg/hari; maks ikut umur (MPP 5th Ed)', freq: 'OD selama 3–7 hari',
    ageCaps: [
      { fromM: 0, toM: 24, max: 10 },
      { fromM: 24, toM: 72, max: 20 },
      { fromM: 72, toM: 144, max: 40 },
      { fromM: 144, toM: 1000, max: 50 },
    ],
    strengths: [{ label: '5 mg/5 ml', mgPerMl: 1 }], src: 'Paediatric Protocols 5th Ed (2026): maks < 2 thn 10 mg; 2–5 thn 20 mg; 6–11 thn 30–40 mg; ≥ 12 thn 40–50 mg',
    note: 'Had maksimum ikut umur digunakan apabila umur dimasukkan.' },
  { id: 'hc', name: 'Hydrocortisone IV', indication: 'asma teruk (tidak boleh oral)', groups: ['asma'], kind: 'perDose', mgPerKg: 4, max: 200, rule: '4 mg/kg/dos, maks 200 mg', freq: 'STAT, kemudian setiap 6 jam (QID)' },

  /* --- Antibiotik kulit & lain-lain --- */
  { id: 'clox-cel', name: 'Cloxacillin sirap', indication: 'selulitis', groups: ['antibiotik'], kind: 'perDose', mgPerKg: 12.5, max: 500, rule: '12.5 mg/kg/dos, maks 500 mg', freq: 'QID', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }] },
  { id: 'clox-imp', name: 'Cloxacillin sirap', indication: 'impetigo', groups: ['antibiotik'], kind: 'perDose', mgPerKg: 12.5, max: 250, rule: '12.5 mg/kg/dos, maks 250 mg', freq: 'QID', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }] },
  { id: 'lact', name: 'Lactulose sirap', indication: 'sembelit', groups: ['lain'], kind: 'mlPerKg', mlPerKg: 0.5, maxMl: 15, rule: '0.5 ml/kg/dos, maks 15 ml', freq: 'BD' },
];

const fmtMg = (n: number) => (n >= 10 ? Math.round(n).toString() : (Math.round(n * 100) / 100).toString());
const fmtMl = (n: number) => (Math.round(n * 10) / 10).toString();

/** Amaran yang terpakai untuk umur (bulan) dan berat (kg) ini. */
export function alertsFor(d: PaedsDrug, ageMonths: number | null, w: number | null): AgeAlert[] {
  return (d.alerts || []).filter((a) => {
    if (a.belowW !== undefined) return w !== null && w > 0 && w < a.belowW;
    if (ageMonths === null) return false;
    return ageMonths >= (a.fromM ?? 0) && ageMonths < (a.toM ?? Infinity);
  });
}

export function paedsDose(d: PaedsDrug, w: number, ageMonths: number | null): { dose: string; volumes: string[]; freq: string; capped: boolean; warn?: string } {
  switch (d.kind) {
    case 'perDose': {
      const cap = ageMonths !== null && d.ageCaps ? d.ageCaps.find((c) => ageMonths >= c.fromM && ageMonths < c.toM) : undefined;
      const max = cap ? cap.max : d.max;
      const lo = d.mgPerKg * w;
      const hi = d.mgPerKgHi ? d.mgPerKgHi * w : null;
      const loC = max ? Math.min(lo, max) : lo;
      const hiC = hi !== null && max ? Math.min(hi, max) : hi;
      const capped = !!max && (lo > max || (hi !== null && hi > max));
      const same = hiC !== null && Math.abs(hiC - loC) < 1e-9;
      const dose = hiC !== null && !same ? `${fmtMg(loC)}–${fmtMg(hiC)} mg setiap dos` : `${fmtMg(loC)} mg setiap dos`;
      const volumes = (d.strengths || []).map((s) => `${s.label}: ${fmtMl(loC / s.mgPerMl)}${hiC !== null && !same ? `–${fmtMl(hiC / s.mgPerMl)}` : ''} ml`);
      return { dose, volumes, freq: cap?.freq || d.freq, capped };
    }
    case 'perDay': {
      const lo = d.mgPerKgDay * w;
      const hi = d.mgPerKgDayHi ? d.mgPerKgDayHi * w : null;
      const loC = Math.min(lo, d.maxDay);
      const hiC = hi !== null ? Math.min(hi, d.maxDay) : null;
      const capped = lo > d.maxDay || (hi !== null && hi > d.maxDay);
      const same = hiC !== null && Math.abs(hiC - loC) < 1e-9;
      const day = hiC !== null && !same ? `${fmtMg(loC)}–${fmtMg(hiC)} mg/hari` : `${fmtMg(loC)} mg/hari`;
      const lbl = (n: number) => (n === 2 ? 'BD' : n === 3 ? 'TDS' : n === 4 ? 'QID' : `${n}×`);
      const per = d.divs.map((n) => `${lbl(n)}: ${fmtMg(loC / n)}${hiC !== null && !same ? `–${fmtMg(hiC / n)}` : ''} mg/dos`);
      const volumes = (d.strengths || []).flatMap((s) => d.divs.map((n) => `${s.label} ${lbl(n)}: ${fmtMl(loC / n / s.mgPerMl)}${hiC !== null && !same ? `–${fmtMl(hiC / n / s.mgPerMl)}` : ''} ml`));
      return { dose: `${day}${d.component ? ` (${d.component})` : ''} → ${per.join(' · ')}`, volumes, freq: d.freq, capped };
    }
    case 'mlPerKg': {
      const v = d.mlPerKg * w;
      return { dose: `${fmtMl(Math.min(v, d.maxMl))} ml setiap dos`, volumes: [], freq: d.freq, capped: v > d.maxMl };
    }
    case 'fixedAge': {
      if (ageMonths === null) return { dose: 'Masukkan umur untuk dos tetap', volumes: [], freq: d.freq, capped: false };
      const b = d.bands.find((x) => ageMonths >= x.fromM && ageMonths < x.toM && (x.maxW === undefined || w <= x.maxW) && (x.minW === undefined || w >= x.minW));
      return { dose: b ? b.text : '—', volumes: [], freq: b?.stop ? '' : d.freq, capped: false, warn: b?.stop ? b.text : undefined };
    }
    case 'oseltamivir': {
      if (ageMonths === null) return { dose: 'Masukkan umur', volumes: [], freq: d.freq, capped: false };
      let mg: number;
      if (ageMonths < 12) mg = (ageMonths >= 9 ? 3.5 : 3) * w;
      else mg = w <= 15 ? 30 : w <= 23 ? 45 : w <= 40 ? 60 : 75;
      return { dose: `${fmtMg(mg)} mg setiap dos`, volumes: [`Suspensi 6 mg/ml: ${fmtMl(mg / 6)} ml`], freq: d.freq, capped: ageMonths >= 12 && w > 40 };
    }
  }
}

/* --------------------------- Campuran nebuliser (MPP 5th Ed) --------------------------- */
export const SALB_STOCKS = [
  { id: 'resp', label: 'Larutan respirator 5 mg/ml (0.5%)', mgPerMl: 5 },
  { id: 'neb25', label: 'Nebule 2.5 mg/2.5 ml', mgPerMl: 1 },
  { id: 'neb5', label: 'Nebule 5 mg/2.5 ml', mgPerMl: 2 },
] as const;
export const IPRA_STOCKS = [
  { id: 'sol', label: 'Larutan 0.025% (250 mcg/ml)', mcgPerMl: 250 },
  { id: 'udv250', label: 'UDV 250 mcg/2 ml', mcgPerMl: 125 },
  { id: 'udv500', label: 'UDV 500 mcg/2 ml', mcgPerMl: 250 },
] as const;

/** Dos salbutamol nebuliser ikut umur: ≤ 5 tahun 2.5 mg; > 5 tahun 5 mg. */
export const nebSalbutamolMg = (ageMonths: number) => (ageMonths < 72 ? 2.5 : 5);
/** Pilihan dos ipratropium ikut umur (MPP 5th Ed): < 6 thn 125–250 mcg; ≥ 6 thn 250–500 mcg. */
export const nebIpraOptions = (ageMonths: number) => (ageMonths < 72 ? [125, 250] : [250, 500]);
/** Dos lalai: < 1 thn 125 mcg; 1–11 thn 250 mcg; ≥ 12 thn 500 mcg. */
export const nebIpraDefault = (ageMonths: number) => (ageMonths < 12 ? 125 : ageMonths < 144 ? 250 : 500);

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Nisbah integer ringkas, contoh [0.5, 1, 2.5] → "1 : 2 : 5". Sifar dikekalkan (contoh tiada NS → "… : 0"). */
export function simpleRatio(vals: number[]): string {
  const v = vals.map((x) => Math.max(0, x));
  if (!v.some((x) => x > 0)) return '';
  for (const k of [1, 2, 4, 5, 10, 20]) {
    const ints = v.map((x) => Math.round(x * k * 1000) / 1000);
    if (ints.every((x) => Number.isInteger(x))) {
      const g = ints.reduce((a, b) => gcd(a, b));
      return ints.map((x) => x / g).join(' : ');
    }
  }
  return v.map((x) => fmtMl(x)).join(' : ');
}

export function nebMix(p: { salbMg: number; salbMgPerMl: number; ipraMcg: number; ipraMcgPerMl: number; totalMl: number }) {
  const salbMl = p.salbMg > 0 ? p.salbMg / p.salbMgPerMl : 0;
  const ipraMl = p.ipraMcg > 0 ? p.ipraMcg / p.ipraMcgPerMl : 0;
  const drugs = salbMl + ipraMl;
  const nsMl = Math.max(0, Math.round((p.totalMl - drugs) * 10) / 10);
  const total = Math.round((drugs + nsMl) * 10) / 10;
  return { salbMl: Math.round(salbMl * 100) / 100, ipraMl: Math.round(ipraMl * 100) / 100, nsMl, total, ratio: simpleRatio(p.ipraMcg > 0 ? [salbMl, ipraMl, nsMl] : [salbMl, nsMl]) };
}

/* ------------------------ Rujukan: ubat yang perlu dielak ikut umur ------------------------ */
export type AgeWarning = { id: string; name: string; examples?: string; belowM: number; level: 'stop' | 'caution'; rule: string; why: string; src: string };
export const AGE_WARNINGS: AgeWarning[] = [
  { id: 'cough-cold', name: 'Ubat batuk & selsema', examples: 'antitusif (dextromethorphan), dekongestan (pseudoephedrine, phenylephrine), antihistamin dalam ubat batuk/selsema kombinasi', belowM: 24, level: 'stop', rule: 'Jangan bawah 2 tahun', why: 'Keselamatan dan keberkesanan tidak terbukti; risiko kesan sampingan serius.', src: 'Pihak Berkuasa Kawalan Dadah (PBKD) Malaysia, 2009' },
  { id: 'mucolytic', name: 'Mukolitik carbocisteine, acetylcysteine, mecysteine', belowM: 24, level: 'stop', rule: 'Kontraindikasi bawah 2 tahun', why: 'Risiko kesesakan saluran pernafasan pada bayi.', src: 'Direktif NPRA 2017' },
  { id: 'promethazine', name: 'Promethazine (cth. Phenergan)', belowM: 24, level: 'stop', rule: 'Kontraindikasi bawah 2 tahun', why: 'Depresi pernafasan yang boleh membawa maut – semua bentuk (sirap, tablet, supositori, suntikan).', src: 'US FDA, 2006' },
  { id: 'loperamide', name: 'Loperamide (cth. Imodium)', belowM: 24, level: 'stop', rule: 'Kontraindikasi bawah 2 tahun', why: 'Cirit-birit kanak-kanak dirawat dengan larutan penghidratan oral (ORS), bukan ubat penahan cirit-birit.', src: 'SmPC loperamide' },
  { id: 'benzocaine', name: 'Gel tumbuh gigi mengandungi benzocaine', belowM: 24, level: 'stop', rule: 'Jangan bawah 2 tahun', why: 'Methaemoglobinaemia yang boleh membawa maut.', src: 'US FDA, 2018' },
  { id: 'nonsed-ah', name: 'Loratadine & cetirizine', belowM: 24, level: 'caution', rule: 'Tidak disyorkan bawah 2 tahun', why: 'Keselamatan dan keberkesanan belum dibuktikan untuk umur ini.', src: 'SmPC loratadine & cetirizine' },
  { id: 'bronchiolitis', name: 'Salbutamol / bronkodilator untuk bronkiolitis', belowM: 24, level: 'caution', rule: 'Tidak disyorkan untuk bronkiolitis', why: 'Tidak memperbaiki hasil klinikal; nebuliser salbutamol bawah 18 bulan keberkesanannya tidak pasti.', src: 'AAP 2014; label Ventolin' },
  { id: 'bromhexine', name: 'Bromhexine', belowM: 24, level: 'caution', rule: 'Bawah 2 tahun hanya atas nasihat doktor', why: 'Label produk berbeza-beza untuk bayi.', src: 'Label produk bromhexine di Malaysia' },
  { id: 'cpm', name: 'Chlorphenamine (antihistamin sedatif)', belowM: 12, level: 'stop', rule: 'Tidak disyorkan bawah 1 tahun', why: 'Sedasi, kegelisahan paradoks. Umur 1–2 tahun: 1 mg BD sahaja untuk alahan.', src: 'SmPC Piriton' },
  { id: 'metoclopramide', name: 'Metoclopramide', belowM: 12, level: 'stop', rule: 'Kontraindikasi bawah 1 tahun', why: 'Kesan ekstrapiramidal; kanak-kanak lebih tua hanya pilihan kedua.', src: 'EMA, 2013' },
  { id: 'honey', name: 'Madu (termasuk "ubat batuk" madu)', belowM: 12, level: 'stop', rule: 'Jangan bawah 1 tahun', why: 'Botulisme bayi.', src: 'BMJ Best Practice' },
  { id: 'ibuprofen', name: 'Ibuprofen', belowM: 3, level: 'stop', rule: 'Jangan bawah 3 bulan atau bawah 5 kg', why: 'Juga elak jika disyaki denggi atau dehidrasi.', src: 'SmPC ibuprofen; CPG Denggi KKM' },
  { id: 'miconazole', name: 'Gel oral miconazole (cth. Daktarin)', belowM: 4, level: 'stop', rule: 'Jangan bawah 4 bulan', why: 'Risiko tercekik (refleks menelan belum matang). Jangan sapu di belakang tekak.', src: 'SmPC miconazole oral gel' },
  { id: 'desloratadine', name: 'Desloratadine', belowM: 6, level: 'caution', rule: 'Tidak disyorkan bawah 6 bulan', why: 'Data tidak mencukupi.', src: 'Label desloratadine' },
  { id: 'codeine', name: 'Codeine (termasuk ubat batuk mengandungi codeine)', belowM: 144, level: 'stop', rule: 'Kontraindikasi bawah 12 tahun', why: 'Penukaran kepada morfin tidak menentu – depresi pernafasan.', src: 'EMA 2015; direktif NPRA 2016' },
  { id: 'domperidone', name: 'Domperidone', belowM: 144, level: 'caution', rule: 'Tidak lagi dilesenkan bawah 12 tahun / bawah 35 kg (UK)', why: 'Tidak lebih berkesan daripada plasebo untuk muntah akibat gastroenteritis; risiko jantung.', src: 'MHRA, 2019' },
  { id: 'aspirin', name: 'Aspirin & gel salisilat (cth. gel ulser mulut choline salicylate)', belowM: 192, level: 'stop', rule: 'Jangan bawah 16 tahun (kecuali arahan pakar)', why: 'Sindrom Reye.', src: 'MHRA' },
];
