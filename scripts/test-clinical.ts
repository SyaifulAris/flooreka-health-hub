/** Ujian formula klinikal: npx tsx scripts/test-clinical.ts */
import assert from 'node:assert/strict';
import { egfrCkdEpi2021, fib4, framingham2008, hollidaySegarHour, hollidaySegarDay, estWeightApls, estWeightOldApls, devineIbw, paedsDose, PAEDS_DRUGS } from '../src/lib/clinical-calc';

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
console.log('Semua ujian formula klinikal LULUS');
