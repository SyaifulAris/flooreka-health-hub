// npx tsx scripts/test-formulari.ts – ujian data dan carian Formulari Ubat (tanpa pelayar)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { FORMULARI_DATA } from '../src/lib/formulari-data';
import { buildIndex, search, suggest, brandHit, splitText, copyText, BTK, SIS, flagsOf, type FormulariFile } from '../src/lib/formulari';

const D: FormulariFile = JSON.parse(readFileSync(new URL('../public' + FORMULARI_DATA.file, import.meta.url), 'utf8'));
const U = D.ubat;
const ix = buildIndex(U);
let n = 0;
const uji = (t: string, f: () => void) => { f(); n++; console.log('lulus', t); };
const atas = (q: string, t = {}) => search(ix, q, t)[0]?.n || '';

uji('data: bilangan sepadan, id unik, hospital sah', () => {
  assert.equal(U.length, FORMULARI_DATA.count);
  assert.equal(new Set(U.map((u) => u.id)).size, U.length);
  for (const u of U) {
    assert.ok(BTK[u.b], `bentuk tidak dikenali: ${u.b}`);
    assert.ok(!u.a || SIS[u.a], `sistem tidak dikenali: ${u.a}`);
    for (const e of u.e) assert.ok(['HDOK', 'HRPB', 'HTAA'].includes(e.h));
  }
});
uji('data: tiada ubat Kumpulan B program berat badan (tirzepatide/semaglutide)', () => {
  assert.ok(!U.some((u) => /tirzepatide|mounjaro|semaglutide/i.test(JSON.stringify(u))));
});
uji('carian nama, singkatan, jenama', () => {
  assert.match(atas('pcm'), /^Paracetamol/);
  assert.match(atas('metformin 500'), /^Metformin HCl 500/);
  assert.match(atas('norvasc'), /^Amlodipine/);
  assert.match(atas('gtn'), /^Glyceryl/);
});
uji('carian penyakit BM dan tapisan', () => {
  assert.ok(search(ix, 'darah tinggi').length > 20);
  assert.ok(search(ix, 'kencing manis').length > 5);
  assert.ok(search(ix, 'amlodipine', { h: 'HTAA' }).every((u) => u.e.some((e) => e.h === 'HTAA')));
  assert.ok(search(ix, '', { b: 'suntikan' }).every((u) => u.b === 'suntikan'));
  assert.ok(search(ix, '', { k: 'C+' }).length > 0);
  assert.equal(search(ix, '').length, U.length);
  assert.equal(search(ix, 'zzzz').length, 0);
});
uji('cadangan ejaan', () => assert.ok(suggest(ix, 'amlodipne').includes('amlodipine')));
uji('jenama padanan dipaparkan', () => {
  const u = search(ix, 'norvasc')[0];
  assert.match(brandHit(u, 'norvasc') || '', /norvasc/i);
  assert.equal(brandHit(u, 'amlodipine'), null);
});
uji('pecahan teks dos', () => {
  const p = splitText('Adult: 300mg twice daily Children: i. Weighing 14 to <20kg: half tablet ii. Weighing ≥20kg: one tablet');
  assert.ok(p.length >= 3, JSON.stringify(p));
  assert.ok(p.some((x) => x.item));
  assert.equal(p.map((x) => x.text).join(' ').replace(/\s+/g, ' '), 'Adult: 300mg twice daily Children: i. Weighing 14 to <20kg: half tablet ii. Weighing ≥20kg: one tablet');
});
uji('teks salin ada amaran rujukan', () => {
  const u = search(ix, 'pcm')[0];
  assert.match(copyText(u, D.tahun, 'ms'), /Rujukan sahaja/);
  assert.match(copyText(u, D.tahun, 'en'), /Reference only/);
});
uji('bendera semakan', () => assert.ok(U.some((u) => u.e.some((e) => flagsOf(e).length))));
console.log(n, 'ujian lulus');
