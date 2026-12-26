/**
 * Tafsir teks OCR / PDF daripada:
 *  - cetakan penganalisis komposisi badan (Tanita, InBody, Omron dll.)
 *  - rekod susulan (FUP) Mounjaro: baris tarikh + berat (+ dos)
 * Semua nilai mesti disemak oleh kakitangan sebelum disimpan.
 */
import { DOSES } from './wm-analysis';

export type Reading = Partial<{
  visit_date: string;
  weight_kg: number;
  height_cm: number;
  bmi: number;
  body_fat_pct: number;
  fat_mass_kg: number;
  muscle_mass_kg: number;
  visceral_fat: number;
  body_water_pct: number;
  bmr_kcal: number;
  metabolic_age: number;
  waist_cm: number;
  sbp: number;
  dbp: number;
  dose_mg: number;
}>;
export type FupRow = { visit_date: string; weight_kg: number | null; dose_mg: number | null; line: string };

const MONTHS: Record<string, number> = {
  jan: 1, januari: 1, january: 1, feb: 2, februari: 2, february: 2, mac: 3, mar: 3, march: 3, apr: 4, april: 4, mei: 5, may: 5,
  jun: 6, june: 6, julai: 7, jul: 7, july: 7, ogos: 8, aug: 8, august: 8, sep: 9, sept: 9, september: 9, okt: 10, oct: 10, oktober: 10, october: 10,
  nov: 11, november: 11, dis: 12, dec: 12, disember: 12, december: 12,
};
const pad = (n: number) => String(n).padStart(2, '0');
const num = (s: string) => Number(s.replace(',', '.'));
const within = (n: number, lo: number, hi: number) => Number.isFinite(n) && n >= lo && n <= hi;

/** Betulkan kesilapan OCR biasa dalam nombor (O→0, l/I→1, S→5) hanya di sekitar digit. */
export function cleanOcr(text: string): string {
  return text
    .replace(/(?<=\d)[oO](?=\d|\b)/g, '0')
    .replace(/(?<=\d)[lI|](?=\d)/g, '1')
    .replace(/(?<=\d)[,](?=\d\b)/g, '.')
    .replace(/[“”]/g, '"')
    .replace(/\u00a0/g, ' ');
}

function validDate(y: number, m: number, d: number): string | null {
  if (y < 100) y += 2000;
  if (!within(y, 2015, 2100) || !within(m, 1, 12) || !within(d, 1, 31)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCMonth() === m - 1 ? `${y}-${pad(m)}-${pad(d)}` : null;
}
/** Semua tarikh dalam teks (dd/mm/yyyy, dd-mm-yy, yyyy-mm-dd, 12 Jan 2026). */
export function findDates(text: string): { iso: string; index: number; raw: string }[] {
  const out: { iso: string; index: number; raw: string }[] = [];
  const re1 = /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g;
  const re2 = /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/g;
  const re3 = /\b(\d{1,2})\s*[- ]?\s*([A-Za-z]{3,9})\.?\s*[- ,]?\s*(\d{2,4})\b/g;
  let m: RegExpExecArray | null;
  while ((m = re1.exec(text))) { const iso = validDate(+m[1], +m[2], +m[3]); if (iso) out.push({ iso, index: m.index, raw: m[0] }); }
  while ((m = re2.exec(text))) { const iso = validDate(+m[3], +m[2], +m[1]); if (iso) out.push({ iso, index: m.index, raw: m[0] }); }
  while ((m = re3.exec(text))) { const mo = MONTHS[m[2].toLowerCase()]; const iso = mo ? validDate(+m[3], mo, +m[1]) : null; if (iso) out.push({ iso, index: m.index, raw: m[0] }); }
  return out.sort((a, b) => a.index - b.index);
}

const N = '(\\d{1,4}(?:[.,]\\d{1,2})?)';
function grab(text: string, labels: string, opts: { gap?: number; unit?: string } = {}): number | null {
  const re = new RegExp(`(?:${labels})[^\\d\\n]{0,${opts.gap ?? 18}}${N}\\s*${opts.unit ? `(?:${opts.unit})` : ''}`, 'i');
  const m = re.exec(text);
  return m ? num(m[1]) : null;
}

/** Satu bacaan (cth slip body fat analysis). */
export function parseReading(raw: string): Reading {
  const text = cleanOcr(raw);
  const r: Reading = {};
  const date = findDates(text)[0];
  if (date) r.visit_date = date.iso;

  const w = grab(text, '\\bbody\\s*weight|\\bweight|\\bberat(?:\\s*badan)?|\\bwt\\b');
  if (w !== null && within(w, 25, 300)) r.weight_kg = w;
  const h = grab(text, '\\bheight|\\btinggi|\\bht\\b');
  if (h !== null && within(h, 100, 230)) r.height_cm = h;
  const bmi = grab(text, '\\bbmi\\b|body\\s*mass\\s*index');
  if (bmi !== null && within(bmi, 12, 80)) r.bmi = bmi;

  // Peratus lemak: utamakan label peratus (PBF / % fat / fat %)
  let pbf = grab(text, 'percent\\s*body\\s*fat|\\bpbf\\b|body\\s*fat\\s*%|fat\\s*%|%\\s*fat|body\\s*fat\\s*(?:percentage|rate)|lemak\\s*badan\\s*%?', { gap: 22 });
  if (pbf === null) {
    const m = /body\s*fat[^\d\n]{0,12}(\d{1,2}(?:[.,]\d)?)\s*%/i.exec(text);
    if (m) pbf = num(m[1]);
  }
  if (pbf !== null && within(pbf, 3, 75)) r.body_fat_pct = pbf;
  const fm = grab(text, 'body\\s*fat\\s*mass|fat\\s*mass(?!\\s*index)|jisim\\s*lemak|\\bbfm\\b');
  if (fm !== null && within(fm, 1, 250)) r.fat_mass_kg = fm;
  const mm = grab(text, 'skeletal\\s*muscle\\s*mass|\\bsmm\\b|muscle\\s*mass|jisim\\s*otot|\\bmuscle\\b');
  if (mm !== null && within(mm, 8, 120)) r.muscle_mass_kg = mm;
  const vf = grab(text, 'visceral\\s*fat(?:\\s*(?:level|rating|area))?|lemak\\s*viseral', { gap: 14 });
  if (vf !== null && within(vf, 1, 59)) r.visceral_fat = vf;
  const tbw = /(?:total\s*body\s*water|body\s*water|\btbw\b|air\s*badan)[^\d\n]{0,15}(\d{1,2}(?:[.,]\d)?)\s*%/i.exec(text);
  if (tbw && within(num(tbw[1]), 20, 85)) r.body_water_pct = num(tbw[1]);
  const bmr = grab(text, '\\bbmr\\b|basal\\s*metabolic\\s*rate|metabolisme\\s*basal', { gap: 20 });
  if (bmr !== null && within(bmr, 700, 4500)) r.bmr_kcal = Math.round(bmr);
  const ma = grab(text, 'metabolic\\s*age|umur\\s*metabolik', { gap: 10 });
  if (ma !== null && within(ma, 12, 99)) r.metabolic_age = Math.round(ma);
  const waist = grab(text, '\\bwaist(?:\\s*circumference)?|lilitan\\s*pinggang|\\bpinggang');
  if (waist !== null && within(waist, 45, 200)) r.waist_cm = waist;
  const bp = /(?:\bbp\b|b\/p|blood\s*pressure|tekanan\s*darah)[^\d\n]{0,12}(\d{2,3})\s*\/\s*(\d{2,3})/i.exec(text);
  if (bp && within(+bp[1], 70, 250) && within(+bp[2], 40, 150)) { r.sbp = +bp[1]; r.dbp = +bp[2]; }
  const dose = doseIn(text);
  if (dose !== null) r.dose_mg = dose;
  return r;
}

function doseIn(s: string): number | null {
  const m = /(\d{1,2}(?:[.,]5)?)\s*mg\b/i.exec(s);
  if (!m) return null;
  const d = num(m[1]);
  return (DOSES as readonly number[]).includes(d) ? d : null;
}

/** Rekod susulan: setiap baris dengan tarikh + berat (kg) → satu lawatan. */
export function parseFupRows(raw: string): FupRow[] {
  const text = cleanOcr(raw);
  const rows: FupRow[] = [];
  for (const line of text.split(/\r?\n/)) {
    const d = findDates(line)[0];
    if (!d) continue;
    const rest = line.slice(0, d.index) + ' ' + line.slice(d.index + d.raw.length);
    const dose = doseIn(rest);
    const noDose = rest.replace(/(\d{1,2}(?:[.,]5)?)\s*mg\b/gi, ' ');
    let weight: number | null = null;
    const kg = /(\d{2,3}(?:[.,]\d{1,2})?)\s*kg\b/i.exec(noDose);
    if (kg && within(num(kg[1]), 30, 300)) weight = num(kg[1]);
    if (weight === null) {
      const cands = (noDose.match(/\b\d{2,3}(?:[.,]\d)?\b/g) || []).map(num).filter((n) => within(n, 35, 250));
      weight = cands.find((n) => !Number.isInteger(n)) ?? cands[0] ?? null;
    }
    if (weight !== null || dose !== null) rows.push({ visit_date: d.iso, weight_kg: weight, dose_mg: dose, line: line.trim() });
  }
  // Buang tarikh berulang (ambil baris pertama)
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.visit_date) ? false : (seen.add(r.visit_date), true)));
}
