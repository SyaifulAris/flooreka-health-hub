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
export type PaedsGroup = 'ispa' | 'asma' | 'antibiotik' | 'lain';
export const PAEDS_GROUPS: { id: PaedsGroup; name: string }[] = [
  { id: 'ispa', name: 'ISPA (URTI/LRTI)' },
  { id: 'asma', name: 'Asma' },
  { id: 'antibiotik', name: 'Antibiotik' },
  { id: 'lain', name: 'Lain-lain' },
];
type Strength = { label: string; mgPerMl: number };
type Base = { id: string; name: string; indication: string; groups: PaedsGroup[]; rule: string; freq: string; note?: string; minAgeMonths?: number };
export type PaedsDrug =
  | (Base & { kind: 'perDose'; mgPerKg: number; mgPerKgHi?: number; max?: number; unit?: 'mg'; strengths?: Strength[] })
  | (Base & { kind: 'perDay'; mgPerKgDay: number; mgPerKgDayHi?: number; maxDay: number; divs: number[]; strengths?: Strength[]; component?: string })
  | (Base & { kind: 'mlPerKg'; mlPerKg: number; maxMl: number })
  | (Base & { kind: 'fixedAge'; bands: { fromM: number; toM: number; text: string }[] })
  | (Base & { kind: 'oseltamivir' });

export const PAEDS_DRUGS: PaedsDrug[] = [
  { id: 'pcm', name: 'Paracetamol sirap', indication: 'demam / sakit', groups: ['ispa', 'lain'], kind: 'perDose', mgPerKg: 15, max: 1000, rule: '15 mg/kg/dos, maks 1 g', freq: 'Setiap 4–6 jam (QID), maks 4 dos dalam 24 jam', strengths: [{ label: '120 mg/5 ml', mgPerMl: 24 }, { label: '250 mg/5 ml', mgPerMl: 50 }] },
  { id: 'pcm-supp', name: 'Paracetamol supositori', indication: 'demam (tidak boleh oral)', groups: ['lain'], kind: 'perDose', mgPerKg: 15, mgPerKgHi: 30, max: 1000, rule: '15–30 mg/kg', freq: 'STAT / PRN', note: 'Saiz sedia ada: 125 mg dan 250 mg. Pilih saiz terdekat tanpa melebihi julat.' },
  { id: 'cpm', name: 'Chlorphenamine sirap', indication: 'alahan / rinitis', groups: ['ispa'], kind: 'perDose', mgPerKg: 0.1, max: 4, rule: '0.1 mg/kg/dos, maks 4 mg', freq: 'TDS', strengths: [{ label: '2 mg/5 ml', mgPerMl: 0.4 }] },
  { id: 'deslor', name: 'Desloratadine sirap', indication: 'alahan / rinitis', groups: ['ispa'], kind: 'fixedAge', rule: 'Dos tetap ikut umur (2.5 mg/5 ml)', freq: 'OD', bands: [
    { fromM: 0, toM: 6, text: 'Tidak disyorkan bawah 6 bulan' },
    { fromM: 6, toM: 12, text: '1 mg (2 ml) OD' },
    { fromM: 12, toM: 72, text: '1.25 mg (2.5 ml) OD' },
    { fromM: 72, toM: 144, text: '2.5 mg (5 ml) OD' },
    { fromM: 144, toM: 1000, text: '5 mg (10 ml) OD' },
  ] },
  { id: 'brom', name: 'Bromhexine sirap', indication: 'batuk berkahak', groups: ['ispa'], kind: 'perDose', mgPerKg: 0.15, max: 8, rule: '0.15 mg/kg/dos, maks 8 mg', freq: 'TDS', strengths: [{ label: '4 mg/5 ml', mgPerMl: 0.8 }] },
  { id: 'osel', name: 'Oseltamivir sirap', indication: 'influenza', groups: ['ispa'], kind: 'oseltamivir', rule: '< 1 thn ikut mg/kg; ≥ 1 thn ikut berat', freq: 'BD selama 5 hari', note: 'Suspensi 6 mg/ml. Bawah 9 bulan: 3 mg/kg; 9–11 bulan: 3.5 mg/kg.' },
  { id: 'amox-urti', name: 'Amoxicillin sirap', indication: 'URTI / faringitis streptokokus', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 25, max: 500, rule: '25 mg/kg/dos, maks 500 mg', freq: 'BD selama 10 hari', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }, { label: '250 mg/5 ml', mgPerMl: 50 }] },
  { id: 'ery-urti', name: 'Erythromycin sirap', indication: 'URTI (alah penisilin)', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 20, max: 800, rule: '20 mg/kg/dos, maks 800 mg', freq: 'BD', strengths: [{ label: '200 mg/5 ml', mgPerMl: 40 }] },
  { id: 'aug', name: 'Amoxicillin-clavulanate (7:1) sirap', indication: 'otitis media / sinusitis', groups: ['ispa', 'antibiotik'], kind: 'perDay', mgPerKgDay: 45, maxDay: 2000, divs: [2], rule: '45 mg/kg/hari (komponen amoxicillin), maks 2 g/hari', freq: 'Dibahagi BD selama 5–7 hari', component: 'amoxicillin', strengths: [{ label: '228 mg/5 ml (amox 200 mg)', mgPerMl: 40 }, { label: '457 mg/5 ml (amox 400 mg)', mgPerMl: 80 }] },
  { id: 'amox-cap', name: 'Amoxicillin dos tinggi', indication: 'pneumonia komuniti (CAP)', groups: ['ispa', 'antibiotik'], kind: 'perDay', mgPerKgDay: 80, mgPerKgDayHi: 90, maxDay: 3000, divs: [2, 3], rule: '80–90 mg/kg/hari, maks 3 g/hari', freq: 'Dibahagi BD atau TDS selama 5–7 hari', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }, { label: '250 mg/5 ml', mgPerMl: 50 }] },
  { id: 'ery-cap', name: 'Erythromycin sirap', indication: 'CAP (atipikal / alah penisilin)', groups: ['ispa', 'antibiotik'], kind: 'perDose', mgPerKg: 20, max: 800, rule: '20 mg/kg/dos, maks 800 mg', freq: 'BD', strengths: [{ label: '200 mg/5 ml', mgPerMl: 40 }] },
  { id: 'pred', name: 'Prednisolone sirap', indication: 'eksaserbasi asma', groups: ['asma'], kind: 'perDose', mgPerKg: 1, max: 60, rule: '1 mg/kg/hari, maks 60 mg', freq: 'OD', strengths: [{ label: '5 mg/5 ml', mgPerMl: 1 }], note: 'Sesetengah garis panduan asma kanak-kanak menghadkan 40 mg/hari – semak protokol unit.' },
  { id: 'hc', name: 'Hydrocortisone IV', indication: 'asma teruk (tidak boleh oral)', groups: ['asma'], kind: 'perDose', mgPerKg: 4, max: 200, rule: '4 mg/kg/dos, maks 200 mg', freq: 'STAT, kemudian setiap 6 jam (QID)' },
  { id: 'clox-cel', name: 'Cloxacillin sirap', indication: 'selulitis', groups: ['antibiotik'], kind: 'perDose', mgPerKg: 12.5, max: 500, rule: '12.5 mg/kg/dos, maks 500 mg', freq: 'QID', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }] },
  { id: 'clox-imp', name: 'Cloxacillin sirap', indication: 'impetigo', groups: ['antibiotik'], kind: 'perDose', mgPerKg: 12.5, max: 250, rule: '12.5 mg/kg/dos, maks 250 mg', freq: 'QID', strengths: [{ label: '125 mg/5 ml', mgPerMl: 25 }] },
  { id: 'lact', name: 'Lactulose sirap', indication: 'sembelit', groups: ['lain'], kind: 'mlPerKg', mlPerKg: 0.5, maxMl: 15, rule: '0.5 ml/kg/dos, maks 15 ml', freq: 'BD' },
];

const fmtMg = (n: number) => (n >= 10 ? Math.round(n).toString() : (Math.round(n * 100) / 100).toString());
const fmtMl = (n: number) => (Math.round(n * 10) / 10).toString();

export function paedsDose(d: PaedsDrug, w: number, ageMonths: number | null): { dose: string; volumes: string[]; freq: string; capped: boolean; warn?: string } {
  switch (d.kind) {
    case 'perDose': {
      const lo = d.mgPerKg * w;
      const hi = d.mgPerKgHi ? d.mgPerKgHi * w : null;
      const loC = d.max ? Math.min(lo, d.max) : lo;
      const hiC = hi !== null && d.max ? Math.min(hi, d.max) : hi;
      const capped = !!d.max && (lo > d.max || (hi !== null && hi > d.max));
      const dose = hiC !== null ? `${fmtMg(loC)}–${fmtMg(hiC)} mg setiap dos` : `${fmtMg(loC)} mg setiap dos`;
      const volumes = (d.strengths || []).map((s) => `${s.label}: ${fmtMl(loC / s.mgPerMl)}${hiC !== null ? `–${fmtMl(hiC / s.mgPerMl)}` : ''} ml`);
      return { dose, volumes, freq: d.freq, capped };
    }
    case 'perDay': {
      const lo = d.mgPerKgDay * w;
      const hi = d.mgPerKgDayHi ? d.mgPerKgDayHi * w : null;
      const loC = Math.min(lo, d.maxDay);
      const hiC = hi !== null ? Math.min(hi, d.maxDay) : null;
      const capped = lo > d.maxDay || (hi !== null && hi > d.maxDay);
      const day = hiC !== null ? `${fmtMg(loC)}–${fmtMg(hiC)} mg/hari` : `${fmtMg(loC)} mg/hari`;
      const per = d.divs.map((n) => `${n === 2 ? 'BD' : n === 3 ? 'TDS' : `${n}×`}: ${fmtMg(loC / n)}${hiC !== null ? `–${fmtMg(hiC / n)}` : ''} mg/dos`);
      const volumes = (d.strengths || []).flatMap((s) => d.divs.map((n) => `${s.label} ${n === 2 ? 'BD' : 'TDS'}: ${fmtMl(loC / n / s.mgPerMl)}${hiC !== null ? `–${fmtMl(hiC / n / s.mgPerMl)}` : ''} ml`));
      return { dose: `${day}${d.component ? ` (${d.component})` : ''} → ${per.join(' · ')}`, volumes, freq: d.freq, capped };
    }
    case 'mlPerKg': {
      const v = d.mlPerKg * w;
      return { dose: `${fmtMl(Math.min(v, d.maxMl))} ml setiap dos`, volumes: [], freq: d.freq, capped: v > d.maxMl };
    }
    case 'fixedAge': {
      if (ageMonths === null) return { dose: 'Masukkan umur untuk dos tetap', volumes: [], freq: d.freq, capped: false };
      const b = d.bands.find((x) => ageMonths >= x.fromM && ageMonths < x.toM);
      return { dose: b ? b.text : '—', volumes: [], freq: d.freq, capped: false, warn: b && b.fromM === 0 ? b.text : undefined };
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
