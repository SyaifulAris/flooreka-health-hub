/** Eksport Program Mounjaro ke Excel (.xlsx) – dijana dalam pelayar. */
import { fmtDate, todayMY } from '../documents/doc-utils';
import { bmiOf, SIDE_LABEL, type Analysis, type WmPatient, type WmVisit } from './wm-analysis';

const H = (value: string) => ({ value, fontWeight: 'bold' as const });

export async function exportExcel(rows: { p: WmPatient; a: Analysis }[], visits: WmVisit[]) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const byId = new Map(rows.map((r) => [r.p.id, r.p]));
  const summary = [
    ['Nama', 'No. KP', 'Telefon', 'Jantina', 'Tinggi (cm)', 'Status', 'Mula', 'Lawatan', 'Lawatan terakhir', 'Berat awal (kg)', 'Berat kini (kg)', 'Perubahan (kg)', 'Perubahan (%)', 'BMI awal', 'BMI kini', 'Lemak awal (%)', 'Lemak kini (%)', 'Dos semasa (mg)', 'Minggu', 'Sasaran (kg)', 'Ulasan'].map(H),
    ...rows.map(({ p, a }) => [
      p.name, p.ic, p.phone, p.sex === 'L' ? 'Lelaki' : p.sex === 'P' ? 'Perempuan' : null, p.height_cm, p.status, p.start_date ? fmtDate(p.start_date) : null,
      a.visits.length, a.lastDate ? fmtDate(a.lastDate) : null, a.startWeight, a.currentWeight, a.lostKg, a.lostPct, a.bmiStart, a.bmiNow, a.fatStart, a.fatNow,
      a.doseNow, a.weeks, p.target_weight_kg, a.flags.filter((f) => f.level === 'perhatian').map((f) => f.text).join(' | ') || null,
    ]),
  ];
  const sorted = [...visits].sort((x, y) => (byId.get(x.patient_id)?.name || '').localeCompare(byId.get(y.patient_id)?.name || '') || x.visit_date.localeCompare(y.visit_date));
  const visitRows = [
    ['Nama', 'Tarikh', 'Berat (kg)', 'BMI', 'Dos (mg)', 'Lemak (%)', 'Jisim lemak (kg)', 'Jisim otot (kg)', 'Lemak viseral', 'Air badan (%)', 'BMR (kcal)', 'Umur metabolik', 'Pinggang (cm)', 'Sistolik', 'Diastolik', 'Kesan sampingan', 'Dos tertinggal', 'Catatan', 'Sumber'].map(H),
    ...sorted.map((v) => {
      const p = byId.get(v.patient_id);
      return [
        p?.name ?? null, fmtDate(v.visit_date), v.weight_kg, bmiOf(v.weight_kg, p?.height_cm), v.dose_mg, v.body_fat_pct, v.fat_mass_kg, v.muscle_mass_kg, v.visceral_fat,
        v.body_water_pct, v.bmr_kcal, v.metabolic_age, v.waist_cm, v.sbp, v.dbp, (v.side_effects || []).map((s) => SIDE_LABEL[s] || s).join(', ') || null, v.missed_doses, v.notes, v.source,
      ];
    }),
  ];
  const w = (n: number) => ({ width: n });
  await writeXlsxFile([
    { sheet: 'Ringkasan pesakit', data: summary, columns: [w(28), w(16), w(14), w(10), w(10), w(10), w(12), w(9), w(14), w(12), w(12), w(12), w(12), w(9), w(9), w(11), w(11), w(12), w(8), w(11), w(60)] },
    { sheet: 'Lawatan', data: visitRows, columns: [w(28), w(12), w(10), w(8), w(9), w(9), w(12), w(12), w(10), w(10), w(10), w(12), w(11), w(9), w(9), w(30), w(10), w(30), w(9)] },
  ]).toFile(`Program_Mounjaro_${todayMY()}.xlsx`);
}
