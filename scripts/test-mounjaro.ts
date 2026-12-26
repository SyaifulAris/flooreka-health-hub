/* Ujian analisis & tafsiran OCR Program Mounjaro: npx tsx scripts/test-mounjaro.ts */
import assert from 'node:assert/strict';
import { analyse, bmiCategory, bmiOf, cohort, type WmPatient, type WmVisit } from '../src/components/admin/mounjaro/wm-analysis';
import { findDates, parseFupRows, parseReading } from '../src/components/admin/mounjaro/ocr-parse';

const P: WmPatient = { id: 'p1', name: 'Contoh', ic: null, phone: null, sex: 'P', dob: null, height_cm: 160, start_date: '2026-06-01', target_weight_kg: 70, status: 'aktif', notes: null };
const v = (d: string, w: number | null, extra: Partial<WmVisit> = {}): WmVisit => ({
  id: d, patient_id: 'p1', visit_date: d, weight_kg: w, body_fat_pct: null, fat_mass_kg: null, muscle_mass_kg: null, visceral_fat: null,
  body_water_pct: null, bmr_kcal: null, metabolic_age: null, waist_cm: null, sbp: null, dbp: null, dose_mg: null, side_effects: [],
  missed_doses: null, notes: null, source: 'manual', ...extra,
});
const visits = [
  v('2026-06-01', 90, { dose_mg: 2.5, body_fat_pct: 40, muscle_mass_kg: 50 }),
  v('2026-06-29', 87, { dose_mg: 5, side_effects: ['loya'] }),
  v('2026-07-27', 84, { dose_mg: 7.5, side_effects: ['loya', 'sembelit'] }),
  v('2026-08-24', 81, { dose_mg: 7.5 }),
  v('2026-09-21', 79, { dose_mg: 10, body_fat_pct: 35, muscle_mass_kg: 48.5 }),
];
const a = analyse(P, visits, '2026-10-01');
assert.equal(a.startWeight, 90);
assert.equal(a.currentWeight, 79);
assert.equal(a.lostKg, 11);
assert.equal(a.lostPct, 12.2);
assert.equal(a.weeks, 16);
assert.equal(a.bmiStart, 35.2);
assert.equal(a.bmiNow, 30.9);
assert.equal(a.milestones[0].date, '2026-07-27'); // ≥5% (84 kg = 6.7%)
assert.equal(a.milestones[1].date, '2026-08-24'); // ≥10% (81 kg = 10.0%)
assert.equal(a.milestones[2].date, null);
assert.equal(a.doseNow, 10);
assert.equal(a.escalations.length, 3);
assert.equal(a.muscleShareOfLoss, 14); // 1.5 / 11
assert.equal(a.fatNow, 35);
assert.equal(a.sideEffects[0].key, 'loya');
assert.equal(a.toTargetKg, 9);
assert.ok(a.flags.some((f) => f.text.includes('11 kg (12.2%)')));
assert.ok(!a.flags.some((f) => f.text.includes('Susulan tertunggak')));
const late = analyse(P, visits, '2026-12-01');
assert.ok(late.flags.some((f) => f.text.includes('Susulan tertunggak')));
const fast = analyse(P, [v('2026-06-01', 90, { dose_mg: 2.5 }), v('2026-06-15', 88, { dose_mg: 5 })], '2026-06-16');
assert.ok(fast.flags.some((f) => f.text.includes('selepas 14 hari')));
const poor = analyse(P, [v('2026-06-01', 90, { dose_mg: 5 }), v('2026-09-01', 88, { dose_mg: 7.5 })], '2026-09-02');
assert.ok(poor.flags.some((f) => f.text.includes('< 5% selepas 12 minggu')));
assert.equal(bmiOf(70, 170), 24.2);
assert.equal(bmiCategory(27.5), 'Obes');
assert.equal(bmiCategory(24), 'Berlebihan berat badan');
const c = cohort([{ p: P, a }, { p: { ...P, id: 'p2' }, a: poor }]);
assert.equal(c.pct5, 50);
assert.equal(c.meanLostPct, 7.2);

// --- OCR: slip Tanita / InBody ---
const tanita = `TANITA BODY COMPOSITION ANALYZER
Date 12/11/2026 10:21
Height 158 cm
Weight 82.4 kg
BMI 33.0
Fat % 41.2 %
Fat Mass 33.9 kg
Muscle Mass 45.6 kg
TBW % 42.1 %
BMR 1485 kcal
Metabolic Age 52
Visceral Fat Rating 11`;
const r = parseReading(tanita);
assert.deepEqual(r, { visit_date: '2026-11-12', weight_kg: 82.4, height_cm: 158, bmi: 33, body_fat_pct: 41.2, fat_mass_kg: 33.9, muscle_mass_kg: 45.6, visceral_fat: 11, body_water_pct: 42.1, bmr_kcal: 1485, metabolic_age: 52 });
const inbody = `InBody 270  Test Date/Time 2026.10.05
Weight 95.3 kg  Skeletal Muscle Mass 30.1 kg  Body Fat Mass 38.O kg
BMI Body Mass Index 34.6  PBF Percent Body Fat 39.9 %
Visceral Fat Level 15   Basal Metabolic Rate 1620 kcal`;
const ri = parseReading(inbody);
assert.equal(ri.visit_date, '2026-10-05');
assert.equal(ri.weight_kg, 95.3);
assert.equal(ri.muscle_mass_kg, 30.1);
assert.equal(ri.fat_mass_kg, 38.0);
assert.equal(ri.body_fat_pct, 39.9);
assert.equal(ri.visceral_fat, 15);
assert.equal(ri.bmr_kcal, 1620);
assert.equal(ri.bmi, 34.6);

// --- OCR: kad susulan ---
const fup = `FOLLOW UP MOUNJARO
Tarikh     Berat   Dos
01/06/2026  90.5kg  2.5mg
29/06/2026  87.2 kg 5 mg
27 Jul 2026 84.0  7.5mg  loya
24-08-26   81.6   7.5 mg`;
const rows = parseFupRows(fup);
assert.deepEqual(rows.map((x) => [x.visit_date, x.weight_kg, x.dose_mg]), [
  ['2026-06-01', 90.5, 2.5], ['2026-06-29', 87.2, 5], ['2026-07-27', 84, 7.5], ['2026-08-24', 81.6, 7.5],
]);
assert.equal(findDates('12 Januari 2026')[0].iso, '2026-01-12');
// Mesin berbeza: otot 47 kg (Tanita) → 28.9 kg (InBody, otot rangka) tidak dibandingkan
const mixed = analyse(P, [v('2026-06-01', 90, { muscle_mass_kg: 47 }), v('2026-08-01', 82, { muscle_mass_kg: 28.9 })], '2026-08-02');
assert.equal(mixed.muscleShareOfLoss, null);
assert.ok(mixed.flags.some((f) => f.text.includes('mesin berbeza')));
console.log('Semua ujian Program Mounjaro LULUS');
