/** Utiliti Dokumen Klinik – semua pengiraan dibuat dalam pelayar, tiada data dihantar. */

const pad = (n: number) => String(n).padStart(2, '0');

/** Tarikh hari ini (waktu Malaysia) dalam format yyyy-mm-dd. */
export function todayMY(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
/** Masa sekarang (waktu Malaysia) HH:MM. */
export function nowMY(d = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
}

/** yyyy-mm-dd → dd/mm/yyyy (format templat klinik). Teks lain dipulangkan seperti asal. */
export function fmtDate(iso?: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || '').trim();
}

/** HH:MM (24 jam) → 2:30 PTG / 2:30 PM. */
export function fmtTime(t: string | undefined, lang: 'ms' | 'en'): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec((t || '').trim());
  if (!m) return (t || '').trim();
  const h = Number(m[1]);
  const h12 = ((h + 11) % 12) + 1;
  const suffix = lang === 'ms' ? (h < 12 ? 'PG' : 'PTG') : h < 12 ? 'AM' : 'PM';
  return `${h12}:${m[2]} ${suffix}`;
}

/**
 * No. MyKad (YYMMDD-PB-###G) → tarikh lahir & jantina.
 * Digit terakhir ganjil = lelaki, genap = perempuan. Abad: tahun YY yang melebihi tahun semasa = 19YY.
 */
export function parseMyKad(raw: string, today = new Date()): { dob: string; sex: 'M' | 'F' } | null {
  const d = (raw || '').replace(/\D/g, '');
  if (d.length !== 12) return null;
  const yy = Number(d.slice(0, 2));
  const mm = Number(d.slice(2, 4));
  const dd = Number(d.slice(4, 6));
  const now = new Date(todayMY(today) + 'T00:00:00Z');
  const cy = now.getUTCFullYear() % 100;
  let year = yy > cy ? 1900 + yy : 2000 + yy;
  const valid = (y: number) => {
    const dt = new Date(Date.UTC(y, mm - 1, dd));
    return mm >= 1 && mm <= 12 && dt.getUTCMonth() === mm - 1 && dt.getUTCDate() === dd ? dt : null;
  };
  let dt = valid(year);
  if (!dt) return null;
  if (dt > now) { year -= 100; dt = valid(year); if (!dt) return null; }
  return { dob: `${year}-${pad(mm)}-${pad(dd)}`, sex: Number(d[11]) % 2 === 1 ? 'M' : 'F' };
}

/** Umur pada tarikh rujukan: ≥ 2 tahun → "34 tahun"; < 2 tahun → "1 tahun 3 bulan" / "3 bulan" / "12 hari". */
export function ageText(dobISO: string, refISO: string, lang: 'ms' | 'en'): string {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobISO || '');
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(refISO || '');
  if (!a || !b) return '';
  const [y1, m1, d1] = [Number(a[1]), Number(a[2]), Number(a[3])];
  const [y2, m2, d2] = [Number(b[1]), Number(b[2]), Number(b[3])];
  let months = (y2 - y1) * 12 + (m2 - m1);
  if (d2 < d1) months -= 1;
  if (months < 0) return '';
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const L = lang === 'ms'
    ? { y: () => 'tahun', m: () => 'bulan', d: () => 'hari' }
    : { y: (n: number) => (n === 1 ? 'year' : 'years'), m: (n: number) => (n === 1 ? 'month' : 'months'), d: (n: number) => (n === 1 ? 'day' : 'days') };
  if (years >= 2) return `${years} ${L.y(years)}`;
  if (months >= 1) return [years ? `${years} ${L.y(years)}` : '', rem ? `${rem} ${L.m(rem)}` : ''].filter(Boolean).join(' ');
  const days = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  return `${days} ${L.d(days)}`;
}

/** Bilangan hari termasuk tarikh mula & akhir (cth: 10–11 Nov = 2 hari). */
export function daysInclusive(fromISO?: string, toISO?: string): number | null {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromISO || '');
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toISO || '');
  if (!a || !b) return null;
  const n = (Date.UTC(+b[1], +b[2] - 1, +b[3]) - Date.UTC(+a[1], +a[2] - 1, +a[3])) / 86400000 + 1;
  return n >= 1 ? n : null;
}

/** BMI (kg/m²) satu tempat perpuluhan, atau '' jika tidak sah. */
export function bmi(heightCm?: string, weightKg?: string): string {
  const h = Number((heightCm || '').replace(',', '.'));
  const w = Number((weightKg || '').replace(',', '.'));
  if (!(h >= 40 && h <= 250 && w >= 1 && w <= 400)) return '';
  return (w / (h / 100) ** 2).toFixed(1);
}

/** No. telefon Malaysia → format wa.me (cth 011-5338 8984 → 601153388984). '' jika tidak sah. */
export function waNumber(raw?: string): string {
  let d = (raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '6' + d;
  else if (d.startsWith('1') && d.length >= 9 && d.length <= 10) d = '60' + d;
  return d.length >= 10 && d.length <= 15 ? d : '';
}

/** Nama fail selamat: huruf, nombor, ruang, titik, garis bawah & sengkang sahaja. */
export function safeFileName(...parts: (string | undefined)[]): string {
  const s = parts
    .map((p) => (p || '').normalize('NFKD').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, '_')
    .slice(0, 90);
  return `${s || 'Dokumen'}.pdf`;
}
