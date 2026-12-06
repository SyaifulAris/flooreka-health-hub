/**
 * Jana supabase/seed.sql daripada kandungan statik (perkhidmatan, waktu operasi, promosi).
 * Jalankan: npx tsx scripts/gen-seed.ts
 * Seed selamat dijalankan semula: rekod sedia ada TIDAK ditimpa.
 */
import { writeFileSync } from 'node:fs';
import { SERVICES, OPERATING_HOURS, OPERATING_HOURS_NOTE } from '../src/config/clinic-settings';
import { STATIC_PROMOTIONS } from '../src/content/promotions';
import { pricesToText, groupsToText } from '../src/lib/promo-map';

const SITE = 'https://flooreka-health-hub.vercel.app';
const q = (v: unknown) => (v === null || v === undefined || v === '' ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a?: string[]) => (a && a.length ? `array[${a.map(q).join(', ')}]::text[]` : `'{}'::text[]`);
const b = (v?: boolean) => (v ? 'true' : 'false');

const out: string[] = [
  '-- Dijana oleh scripts/gen-seed.ts – data awal Flooreka Health Hub (selamat dijalankan semula)',
  '',
  '-- Perkhidmatan',
];
SERVICES.forEach((s, i) => {
  out.push(
    `insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values (${q(s.id)}, ${q(s.name)}, ${q(s.nameEn)}, ${q(s.icon)}, ${q(s.description)}, ${q(s.details)}, ${b(s.confirmed)}, ${q(s.promo)}, ${i + 1}) on conflict (id) do nothing;`,
  );
});
out.push('', '-- Waktu operasi (hanya jika belum ditetapkan)');
out.push(
  `update public.clinic_settings set operating_hours = ${q(JSON.stringify(OPERATING_HOURS))}::jsonb, hours_note = ${q(OPERATING_HOURS_NOTE)} where id = 1 and operating_hours is null;`,
);
out.push('', '-- Promosi daripada poster rasmi klinik');
for (const p of STATIC_PROMOTIONS) {
  const [p1, p2] = p.posters || [];
  const related = (p.related || []).map((r) => `${r.label} | ${r.href}`);
  out.push(
    `insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values (` +
      [
        q(p.slug), q(p.title), q(p.description), q(p.type), q(p1 ? SITE + p1.src : null), q(p2 ? SITE + p2.src : null), q(p1?.alt),
        q(p.start_date), q(p.end_date), q(p.whatsapp_message), b(p.active), String(p.sort ?? 0), q(p.summary), q(pricesToText(p.priceGroups)),
        b(p.excludesConsultation), q(groupsToText(p.includes)), arr(p.about), b(p.emergency), arr(related), arr(p.keywords), q(p.kkliu),
      ].join(', ') +
      `) on conflict (slug) do nothing;`,
  );
}
writeFileSync('supabase/seed.sql', out.join('\n') + '\n');
console.log(`seed.sql: ${SERVICES.length} perkhidmatan, ${STATIC_PROMOTIONS.length} promosi`);
