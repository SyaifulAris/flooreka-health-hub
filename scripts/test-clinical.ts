/** Ujian formula klinikal: npx tsx scripts/test-clinical.ts */
import assert from 'node:assert/strict';
import { egfrCkdEpi2021, fib4, framingham2008, hollidaySegarHour, hollidaySegarDay, estWeightApls, estWeightOldApls, devineIbw, paedsDose, alertsFor, PAEDS_DRUGS, nebMix, simpleRatio, nebSalbutamolMg, nebIpraDefault, nebIpraOptions, AGE_WARNINGS } from '../src/lib/clinical-calc';

const near = (a: number, b: number, tol: number, msg: string) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b} ±${tol}`);

// eGFR CKD-EPI 2021 (nilai rujukan kalkulator NKF)
near(egfrCkdEpi2021(0.8, 50, true), 89.7, 0.6, 'eGFR P50 Cr0.8');
near(egfrCkdEpi2021(1.0, 60, false), 86.2, 0.6, 'eGFR L60 Cr1.0');
near(egfrCkdEpi2021(2.0, 70, false), 34.6, 1.0, 'eGFR L70 Cr2.0');
// FIB-4
near(fib4(50, 40, 36, 200), 1.667, 0.01, 'FIB-4');
// Holliday-Segar
assert.equal(hollidaySegarHour(25), 65); assert.equal(hollidaySegarDay(25), 1600);
assert.equal(hollidaySegarHour(8), 32); assert.equal(hollidaySegarDay(15), 1250);
// Anggaran berat
assert.equal(estWeightApls(36), 14); assert.equal(estWeightApls(96), 31); assert.equal(estWeightApls(6), 7);
assert.equal(estWeightOldApls(36), 14); assert.equal(estWeightOldApls(6), 7.5); assert.equal(estWeightOldApls(150), null);
near(devineIbw(170, true), 66.0, 0.1, 'IBW L170');
// Framingham – contoh D'Agostino 2008: lelaki 61, TC 180, HDL 47, SBP 124 tidak dirawat, perokok, tiada DM ≈ 25.2%? (semak rentas dengan kalkulator MSD)
const fr = framingham2008({ female: false, age: 61, tcMmol: 180 / 38.67, hdlMmol: 47 / 38.67, sbp: 124, treated: false, smoker: true, diabetes: false });
console.log('Framingham L61 contoh:', fr.toFixed(1) + '%');
const fw = framingham2008({ female: true, age: 61, tcMmol: 180 / 38.67, hdlMmol: 47 / 38.67, sbp: 124, treated: false, smoker: true, diabetes: false });
console.log('Framingham P61 contoh:', fw.toFixed(1) + '%');
// Dos
const pcm = PAEDS_DRUGS.find((d) => d.id === 'pcm')!;
const o = paedsDose(pcm, 14, 36);
assert.equal(o.dose, '210 mg setiap dos'); assert.deepEqual(o.volumes, ['120 mg/5 ml: 8.8 ml', '250 mg/5 ml: 4.2 ml']);
const big = paedsDose(pcm, 80, 180); assert.equal(big.dose, '1000 mg setiap dos'); assert.equal(big.capped, true);
const aug = paedsDose(PAEDS_DRUGS.find((d) => d.id === 'aug')!, 20, 60);
assert.ok(aug.dose.startsWith('900 mg/hari (amoxicillin) → BD: 450 mg/dos'), aug.dose);
assert.ok(aug.volumes[0].endsWith('11.3 ml'), aug.volumes[0]);
const osel = PAEDS_DRUGS.find((d) => d.id === 'osel')!;
assert.equal(paedsDose(osel, 18, 48).dose, '45 mg setiap dos');
assert.equal(paedsDose(osel, 8, 10).dose, '28 mg setiap dos');
assert.equal(paedsDose(PAEDS_DRUGS.find((d) => d.id === 'deslor')!, 12, 30).dose, '1.25 mg (2.5 ml) OD');
assert.equal(paedsDose(PAEDS_DRUGS.find((d) => d.id === 'lact')!, 40, 120).dose, '15 ml setiap dos');

const D = (id: string) => PAEDS_DRUGS.find((d) => d.id === id)!;
// Prednisolone – MPP 5th Ed: 1–2 mg/kg/hari, maks ikut umur
assert.equal(paedsDose(D('pred'), 14, 36).dose, '14–20 mg setiap dos'); assert.equal(paedsDose(D('pred'), 14, 36).capped, true);
assert.equal(paedsDose(D('pred'), 8, 12).dose, '8–10 mg setiap dos');
assert.equal(paedsDose(D('pred'), 40, 160).dose, '40–50 mg setiap dos');
assert.equal(paedsDose(D('pred'), 5, 18).dose, '5–10 mg setiap dos');
// Chlorphenamine – had umur label
const cpm18 = paedsDose(D('cpm'), 12, 18); assert.equal(cpm18.dose, '1 mg setiap dos'); assert.ok(cpm18.freq.startsWith('BD'));
assert.equal(alertsFor(D('cpm'), 8, 8)[0].level, 'stop');
assert.equal(paedsDose(D('cpm'), 20, 60).dose, '2 mg setiap dos');
assert.equal(paedsDose(D('cpm'), 30, 108).dose, '3 mg setiap dos');
// Ibuprofen 20–30 mg/kg/hari TDS
const ibu = paedsDose(D('ibu'), 10, 24);
assert.equal(ibu.dose, '200–300 mg/hari → TDS: 67–100 mg/dos'); assert.deepEqual(ibu.volumes, ['100 mg/5 ml TDS: 3.3–5 ml']);
assert.deepEqual(alertsFor(D('ibu'), 2, 4).map((a) => a.level), ['stop', 'stop']);
assert.equal(alertsFor(D('ibu'), 24, 12).length, 0);
assert.equal(paedsDose(D('ibu'), 60, 170).dose, '1200 mg/hari → TDS: 400 mg/dos');
// Loratadine / cetirizine
assert.equal(paedsDose(D('lorat'), 15, 48).dose, '5 mg (5 ml) OD');
assert.equal(paedsDose(D('lorat'), 30, 120).dose, '5 mg (5 ml) OD');
assert.equal(paedsDose(D('lorat'), 35, 120).dose, '10 mg (10 ml) OD');
assert.ok(paedsDose(D('lorat'), 12, 18).warn);
assert.equal(paedsDose(D('cetir'), 20, 60).dose, '2.5 mg (2.5 ml) BD');
assert.equal(paedsDose(D('cetir'), 25, 96).dose, '5 mg (5 ml) BD');
assert.ok(paedsDose(D('cetir'), 10, 20).warn);
// Paracetamol < 3 bulan → amaran
assert.equal(alertsFor(D('pcm'), 2, 5).length, 1); assert.equal(alertsFor(D('pcm'), 6, 7).length, 0);
// Nebuliser
assert.equal(nebSalbutamolMg(60), 2.5); assert.equal(nebSalbutamolMg(71), 2.5); assert.equal(nebSalbutamolMg(72), 5);
assert.deepEqual(nebIpraOptions(40), [125, 250]); assert.deepEqual(nebIpraOptions(80), [250, 500]);
assert.equal(nebIpraDefault(6), 125); assert.equal(nebIpraDefault(30), 250); assert.equal(nebIpraDefault(150), 500);
const m1 = nebMix({ salbMg: 2.5, salbMgPerMl: 5, ipraMcg: 250, ipraMcgPerMl: 250, totalMl: 4 });
assert.deepEqual([m1.salbMl, m1.ipraMl, m1.nsMl, m1.total, m1.ratio], [0.5, 1, 2.5, 4, '1 : 2 : 5']);
const m2 = nebMix({ salbMg: 5, salbMgPerMl: 2, ipraMcg: 500, ipraMcgPerMl: 250, totalMl: 4 });
assert.deepEqual([m2.salbMl, m2.ipraMl, m2.nsMl, m2.total, m2.ratio], [2.5, 2, 0, 4.5, '5 : 4 : 0']);
const m3 = nebMix({ salbMg: 2.5, salbMgPerMl: 5, ipraMcg: 0, ipraMcgPerMl: 250, totalMl: 3 });
assert.deepEqual([m3.salbMl, m3.nsMl, m3.ratio], [0.5, 2.5, '1 : 5']);
const m4 = nebMix({ salbMg: 5, salbMgPerMl: 5, ipraMcg: 250, ipraMcgPerMl: 250, totalMl: 4 });
assert.equal(m4.ratio, '1 : 1 : 2');
assert.equal(simpleRatio([0.5, 0.5, 3]), '1 : 1 : 6');
// Senarai amaran: semua ada sumber; 7 item bawah 2 tahun (24 bulan)
assert.ok(AGE_WARNINGS.every((w) => w.src && w.rule && w.belowM > 0));
console.log('Amaran < 24 bulan:', AGE_WARNINGS.filter((w) => 18 < w.belowM).length, 'item untuk kanak-kanak 18 bulan');
console.log('Semua ujian formula klinikal LULUS');
