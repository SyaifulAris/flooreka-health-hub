/**
 * Analisis Program Pengurusan Berat Badan (tirzepatide / Mounjaro).
 * Peraturan mudah & telus untuk SEMAKAN DOKTOR – bukan nasihat rawatan automatik.
 * Ambang BMI ikut CPG Pengurusan Obesiti Malaysia (Asia): 23 berlebihan berat, 27.5 obes.
 */

export type WmPatient = {
  id: string;
  name: string;
  ic: string | null;
  phone: string | null;
  sex: 'L' | 'P' | null;
  dob: string | null;
  height_cm: number | null;
  start_date: string | null;
  target_weight_kg: number | null;
  status: 'aktif' | 'berhenti' | 'tamat';
  notes: string | null;
  created_at?: string;
};
export type WmVisit = {
  id: string;
  patient_id: string;
  visit_date: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  fat_mass_kg: number | null;
  muscle_mass_kg: number | null;
  visceral_fat: number | null;
  body_water_pct: number | null;
  bmr_kcal: number | null;
  metabolic_age: number | null;
  waist_cm: number | null;
  sbp: number | null;
  dbp: number | null;
  dose_mg: number | null;
  side_effects: string[];
  missed_doses: number | null;
  notes: string | null;
  source: 'manual' | 'ocr' | 'import';
};

export const DOSES = [2.5, 5, 7.5, 10, 12.5, 15] as const;
export const SIDE_EFFECTS: [string, string][] = [
  ['loya', 'Loya'], ['muntah', 'Muntah'], ['cirit', 'Cirit-birit'], ['sembelit', 'Sembelit'], ['sakit_perut', 'Sakit / kembung perut'],
  ['selera', 'Hilang selera'], ['letih', 'Keletihan'], ['pening', 'Pening / sakit kepala'], ['suntikan', 'Reaksi tempat suntikan'], ['lain', 'Lain-lain'],
];
export const SIDE_LABEL = Object.fromEntries(SIDE_EFFECTS) as Record<string, string>;

const DAY = 86400000;
const toDay = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const daysBetween = (a: string, b: string) => Math.round((toDay(b) - toDay(a)) / DAY);
const r1 = (n: number) => Math.round(n * 10) / 10;

export function bmiOf(weight: number | null | undefined, heightCm: number | null | undefined): number | null {
  if (!weight || !heightCm) return null;
  return r1(weight / (heightCm / 100) ** 2);
}
export function bmiCategory(bmi: number | null): string {
  if (bmi === null) return '';
  if (bmi < 18.5) return 'Kurang berat badan';
  if (bmi < 23) return 'Normal';
  if (bmi < 27.5) return 'Berlebihan berat badan';
  if (bmi < 35) return 'Obes';
  return 'Obes (BMI ≥ 35)';
}

export type Flag = { level: 'baik' | 'perhatian' | 'info'; text: string };
export type Analysis = {
  visits: WmVisit[];
  weighed: WmVisit[];
  startDate: string | null;
  lastDate: string | null;
  weeks: number | null;
  startWeight: number | null;
  currentWeight: number | null;
  lostKg: number | null;
  lostPct: number | null;
  ratePerWeek: number | null;
  recentRatePerWeek: number | null;
  bmiStart: number | null;
  bmiNow: number | null;
  milestones: { pct: number; date: string | null; week: number | null }[];
  fatStart: number | null;
  fatNow: number | null;
  muscleStart: number | null;
  muscleNow: number | null;
  muscleShareOfLoss: number | null;
  doseNow: number | null;
  escalations: { date: string; from: number; to: number; days: number | null }[];
  sideEffects: { key: string; label: string; count: number }[];
  daysSinceLast: number | null;
  toTargetKg: number | null;
  flags: Flag[];
};

/** Analisis seorang pesakit. `today` dalam format yyyy-mm-dd. */
export function analyse(p: WmPatient, all: WmVisit[], today: string): Analysis {
  const visits = [...all].sort((a, b) => a.visit_date.localeCompare(b.visit_date));
  const weighed = visits.filter((v) => v.weight_kg);
  const first = weighed[0];
  const last = weighed[weighed.length - 1];
  const startDate = p.start_date && (!visits[0] || p.start_date <= visits[0].visit_date) ? p.start_date : visits[0]?.visit_date ?? p.start_date;
  const lastDate = visits[visits.length - 1]?.visit_date ?? null;
  const startWeight = first?.weight_kg ?? null;
  const currentWeight = last?.weight_kg ?? null;
  const lostKg = startWeight && currentWeight && weighed.length > 1 ? r1(startWeight - currentWeight) : null;
  const lostPct = lostKg !== null && startWeight ? r1((lostKg / startWeight) * 100) : null;
  const spanDays = first && last ? daysBetween(first.visit_date, last.visit_date) : 0;
  const weeks = startDate && lastDate ? r1(daysBetween(startDate, lastDate) / 7) : null;
  const ratePerWeek = lostKg !== null && spanDays >= 7 ? Math.round((lostKg / (spanDays / 7)) * 100) / 100 : null;

  // Kadar 4–6 minggu terakhir
  let recentRatePerWeek: number | null = null;
  if (last && weighed.length > 1) {
    const ref = [...weighed].reverse().find((v) => daysBetween(v.visit_date, last.visit_date) >= 28);
    if (ref?.weight_kg) {
      const d = daysBetween(ref.visit_date, last.visit_date);
      recentRatePerWeek = Math.round((((ref.weight_kg - (last.weight_kg as number)) / (d / 7)) * 100)) / 100;
    }
  }

  const milestones = [5, 10, 15, 20].map((pct) => {
    if (!startWeight) return { pct, date: null, week: null };
    const hit = weighed.find((v) => ((startWeight - (v.weight_kg as number)) / startWeight) * 100 >= pct);
    return { pct, date: hit?.visit_date ?? null, week: hit && startDate ? r1(daysBetween(startDate, hit.visit_date) / 7) : null };
  });

  const withFat = visits.filter((v) => v.body_fat_pct);
  const withMuscle = visits.filter((v) => v.muscle_mass_kg);
  const fatStart = withFat[0]?.body_fat_pct ?? null;
  const fatNow = withFat.length > 1 ? withFat[withFat.length - 1].body_fat_pct : null;
  const muscleStart = withMuscle[0]?.muscle_mass_kg ?? null;
  const muscleNow = withMuscle.length > 1 ? withMuscle[withMuscle.length - 1].muscle_mass_kg : null;
  let muscleShareOfLoss: number | null = null;
  // Bacaan otot daripada mesin berbeza (cth jumlah otot Tanita vs otot rangka InBody) tidak boleh dibandingkan
  const muscleJump = withMuscle.some((v, i) => i > 0 && Math.abs((v.muscle_mass_kg as number) - (withMuscle[i - 1].muscle_mass_kg as number)) > 0.2 * (withMuscle[i - 1].muscle_mass_kg as number));
  if (muscleStart && muscleNow && withMuscle.length > 1 && !muscleJump) {
    const a = withMuscle[0], b = withMuscle[withMuscle.length - 1];
    if (a.weight_kg && b.weight_kg && a.weight_kg - b.weight_kg >= 2) {
      muscleShareOfLoss = Math.round(((muscleStart - muscleNow) / (a.weight_kg - b.weight_kg)) * 100);
    }
  }

  const dosed = visits.filter((v) => v.dose_mg);
  const doseNow = dosed[dosed.length - 1]?.dose_mg ?? null;
  const escalations: Analysis['escalations'] = [];
  let lastChange: string | null = dosed[0]?.visit_date ?? null;
  for (let i = 1; i < dosed.length; i++) {
    const a = dosed[i - 1], b = dosed[i];
    if (b.dose_mg !== a.dose_mg) {
      escalations.push({ date: b.visit_date, from: a.dose_mg as number, to: b.dose_mg as number, days: lastChange ? daysBetween(lastChange, b.visit_date) : null });
      lastChange = b.visit_date;
    }
  }

  const counts: Record<string, number> = {};
  visits.forEach((v) => (v.side_effects || []).forEach((s) => { counts[s] = (counts[s] || 0) + 1; }));
  const sideEffects = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, count]) => ({ key, label: SIDE_LABEL[key] || key, count }));

  const daysSinceLast = lastDate ? daysBetween(lastDate, today) : null;
  const bmiStart = bmiOf(startWeight, p.height_cm);
  const bmiNow = bmiOf(currentWeight, p.height_cm);
  const toTargetKg = p.target_weight_kg && currentWeight ? r1(currentWeight - p.target_weight_kg) : null;

  /* ---------------- Ulasan automatik ---------------- */
  const flags: Flag[] = [];
  if (weighed.length < 2) flags.push({ level: 'info', text: 'Perlu sekurang-kurangnya 2 bacaan berat untuk analisis trend.' });
  if (lostPct !== null && lostKg !== null) {
    if (lostKg > 0) flags.push({ level: lostPct >= 5 ? 'baik' : 'info', text: `Berat turun ${lostKg} kg (${lostPct}%) dalam ${weeks ?? '?'} minggu${ratePerWeek !== null ? `, purata ${ratePerWeek} kg seminggu` : ''}.` });
    else flags.push({ level: 'perhatian', text: `Berat ${lostKg === 0 ? 'tidak berubah' : `naik ${Math.abs(lostKg)} kg`} sejak bacaan pertama.` });
  }
  const hit = milestones.filter((m) => m.date);
  if (hit.length) flags.push({ level: 'baik', text: `Sasaran dicapai: ${hit.map((m) => `≥${m.pct}% (minggu ${m.week})`).join(', ')}.` });
  if (weeks !== null && weeks >= 12 && lostPct !== null && lostPct < 5 && doseNow !== null) {
    flags.push({ level: 'perhatian', text: 'Penurunan berat < 5% selepas 12 minggu – semak pematuhan, dos & pelan rawatan (untuk keputusan doktor).' });
  }
  if (recentRatePerWeek !== null && last && startWeight) {
    if (recentRatePerWeek > 1.5) flags.push({ level: 'perhatian', text: `Penurunan pantas sejak ~4 minggu lalu (${recentRatePerWeek} kg/minggu) – pantau hidrasi, simptom batu karang hempedu & pengambilan makanan.` });
    else if (Math.abs(recentRatePerWeek) < 0.1 && weighed.length >= 3) flags.push({ level: 'info', text: 'Berat hampir tidak berubah dalam ~4 minggu terakhir (kemungkinan plateau).' });
  }
  if (bmiNow !== null) flags.push({ level: 'info', text: `BMI kini ${bmiNow} kg/m² (${bmiCategory(bmiNow)})${bmiStart !== null && bmiStart !== bmiNow ? `, asal ${bmiStart}` : ''}.` });
  if (fatStart !== null && fatNow !== null) flags.push({ level: fatNow < fatStart ? 'baik' : 'info', text: `Lemak badan ${fatStart}% → ${fatNow}% (${r1(fatNow - fatStart) > 0 ? '+' : ''}${r1(fatNow - fatStart)} mata peratusan).` });
  if (muscleShareOfLoss !== null && Math.abs(muscleShareOfLoss) > 100) muscleShareOfLoss = null;
  if (muscleJump) flags.push({ level: 'info', text: 'Bacaan jisim otot berubah mendadak antara lawatan (mungkin mesin berbeza, cth Tanita vs InBody) – perbandingan otot tidak dibuat. Gunakan mesin yang sama untuk setiap susulan.' });
  if (muscleShareOfLoss !== null) {
    flags.push(muscleShareOfLoss > 35
      ? { level: 'perhatian', text: `Kira-kira ${muscleShareOfLoss}% daripada berat yang hilang ialah jisim otot – pertimbangkan pengambilan protein & senaman rintangan.` }
      : { level: 'baik', text: `Jisim otot dikekalkan dengan baik (${Math.max(0, muscleShareOfLoss)}% daripada berat yang hilang).` });
  }
  escalations.filter((e) => e.to > e.from && e.days !== null && e.days < 28).forEach((e) =>
    flags.push({ level: 'perhatian', text: `Dos dinaikkan ${e.from} → ${e.to} mg selepas ${e.days} hari (label: sekurang-kurangnya 4 minggu pada setiap dos).` }),
  );
  if (sideEffects.length) flags.push({ level: 'info', text: `Kesan sampingan dilaporkan: ${sideEffects.map((s) => `${s.label} (${s.count}x)`).join(', ')}.` });
  const missed = visits.reduce((n, v) => n + (v.missed_doses || 0), 0);
  if (missed) flags.push({ level: 'perhatian', text: `Jumlah dos tertinggal dilaporkan: ${missed}.` });
  if (p.status === 'aktif' && daysSinceLast !== null && daysSinceLast > 35) flags.push({ level: 'perhatian', text: `Susulan tertunggak – lawatan terakhir ${daysSinceLast} hari lalu.` });
  if (toTargetKg !== null) flags.push({ level: toTargetKg <= 0 ? 'baik' : 'info', text: toTargetKg <= 0 ? 'Berat sasaran telah dicapai.' : `${toTargetKg} kg lagi ke berat sasaran (${p.target_weight_kg} kg).` });

  return {
    visits, weighed, startDate, lastDate, weeks, startWeight, currentWeight, lostKg, lostPct, ratePerWeek, recentRatePerWeek,
    bmiStart, bmiNow, milestones, fatStart, fatNow, muscleStart, muscleNow, muscleShareOfLoss, doseNow, escalations, sideEffects,
    daysSinceLast, toTargetKg, flags,
  };
}

/** Ringkasan kohort untuk papan pemuka. */
export function cohort(list: { p: WmPatient; a: Analysis }[]) {
  const active = list.filter((x) => x.p.status === 'aktif');
  const withTrend = list.filter((x) => x.a.lostPct !== null);
  const mean = (xs: number[]) => (xs.length ? r1(xs.reduce((s, x) => s + x, 0) / xs.length) : null);
  const pctAt = (k: number) => (withTrend.length ? Math.round((withTrend.filter((x) => (x.a.lostPct as number) >= k).length / withTrend.length) * 100) : null);
  const doseDist: Record<string, number> = {};
  active.forEach((x) => { const d = x.a.doseNow === null ? 'tiada' : `${x.a.doseNow} mg`; doseDist[d] = (doseDist[d] || 0) + 1; });
  return {
    total: list.length,
    active: active.length,
    withTrend: withTrend.length,
    meanLostPct: mean(withTrend.map((x) => x.a.lostPct as number)),
    meanLostKg: mean(withTrend.map((x) => x.a.lostKg as number)),
    pct5: pctAt(5),
    pct10: pctAt(10),
    pct15: pctAt(15),
    overdue: active.filter((x) => x.a.daysSinceLast !== null && x.a.daysSinceLast > 35),
    doseDist,
  };
}
