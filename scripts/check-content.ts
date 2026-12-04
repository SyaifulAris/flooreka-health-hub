/* Semakan integriti kandungan: jalankan `npm run check:content` */
import { ARTICLES } from '../src/content/articles';
import { QUIZ, QUIZ_CATEGORIES } from '../src/content/quiz';
import { TIPS, tipForDay } from '../src/content/tips';
import { MYTHS } from '../src/content/misc';
import { LADDERS, SNAKES, QUESTION_SQUARES } from '../src/content/games';

let errors = 0;
const fail = (m: string) => { console.error('✗', m); errors++; };

// Artikel
const slugs = new Set<string>();
for (const a of ARTICLES) {
  if (slugs.has(a.slug)) fail(`slug berulang: ${a.slug}`);
  slugs.add(a.slug);
  for (const k of ['causes', 'symptoms', 'prevention', 'homeCare', 'seeDoctor', 'danger', 'references'] as const) if (!a[k].length) fail(`${a.slug}: ${k} kosong`);
  if (!a.what) fail(`${a.slug}: what kosong`);
}
console.log(`Artikel: ${ARTICLES.length}`);
if (ARTICLES.length < 40) fail('Artikel kurang daripada 40');

// Kuiz
console.log(`Soalan kuiz: ${QUIZ.length}`);
if (QUIZ.length < 150) fail('Soalan kuiz kurang daripada 150');
for (const c of QUIZ_CATEGORIES) for (const l of [1, 2, 3]) {
  const n = QUIZ.filter((q) => q.category === c.id && q.level === l).length;
  if (n < 5) fail(`Kuiz ${c.id} tahap ${l}: ${n} soalan`);
}
for (const q of QUIZ) {
  if (new Set(q.options).size !== q.options.length) fail(`Pilihan berulang: ${q.id}`);
  if (q.answer < 0 || q.answer >= q.options.length) fail(`Jawapan tidak sah: ${q.id}`);
}

// Tip
console.log(`Tip: ${TIPS.length}`);
if (TIPS.length < 365) fail('Tip kurang daripada 365');
const texts = new Set(TIPS.map((t) => t.text));
if (texts.size !== TIPS.length) fail(`Tip berulang: ${TIPS.length - texts.size}`);
const seen = new Set<number>();
for (let d = 0; d < 365; d++) seen.add(tipForDay(TIPS, new Date(Date.UTC(2027, 0, 1) + d * 86400000)).id);
console.log(`Tip unik dalam 365 hari: ${seen.size}`);

// Mitos
console.log(`Mitos/fakta: ${MYTHS.length}`);

// Dam ular
const special = new Map<number, string>();
for (const l of LADDERS) { if (l.to <= l.from) fail(`Tangga salah ${l.from}`); special.set(l.from, 'L'); }
for (const s of SNAKES) { if (s.to >= s.from) fail(`Ular salah ${s.from}`); if (special.has(s.from)) fail(`Petak bertindih ${s.from}`); special.set(s.from, 'S'); }
for (const q of QUESTION_SQUARES) if (special.has(q)) fail(`Petak soalan bertindih ${q}`);
const ends = new Set([...LADDERS.map((l) => l.to), ...SNAKES.map((s) => s.to)]);
for (const e of ends) if (special.has(e)) fail(`Hujung tangga/ular jatuh pada petak khas ${e}`);

if (errors) { console.error(`\n${errors} ralat ditemui.`); process.exit(1); }
console.log('\n✓ Semua semakan kandungan lulus.');
