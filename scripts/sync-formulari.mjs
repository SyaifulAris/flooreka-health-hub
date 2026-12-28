#!/usr/bin/env node
/**
 * Salin data Formulari Ubat daripada FormulariKu (SyaifulAris/formulary) ke laman web ini.
 *
 * Guna:
 *   node scripts/sync-formulari.mjs                 # muat turun ubat.js terkini dari GitHub
 *   node scripts/sync-formulari.mjs ../formulary/site/data/ubat.js   # guna salinan setempat
 *
 * Hasil:
 *   public/data/formulari-<hash>.json   data (nama fail berhash supaya boleh dicache lama)
 *   src/lib/formulari-data.ts           laluan fail, versi dan bilangan ubat
 * Fail formulari-*.json yang lama dipadam.
 */
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_SUMBER = 'https://raw.githubusercontent.com/SyaifulAris/formulary/main/site/data/ubat.js';

const src = process.argv[2];
const teks = src ? readFileSync(src, 'utf8') : await (await fetch(URL_SUMBER)).text();
const mula = teks.indexOf('{');
if (!teks.startsWith('window.DATA=') || mula < 0) throw new Error('Format ubat.js tidak dikenali');
const data = JSON.parse(teks.slice(mula).trim().replace(/;\s*$/, ''));

const U = data.ubat;
if (!Array.isArray(U) || U.length < 1000) throw new Error(`Data ubat terlalu sedikit: ${U?.length}`);
const ids = new Set();
for (const u of U) {
  if (!u.id || !u.n || !Array.isArray(u.e) || !u.e.length) throw new Error(`Rekod rosak: ${JSON.stringify(u).slice(0, 120)}`);
  if (ids.has(u.id)) throw new Error(`id berulang: ${u.id}`);
  ids.add(u.id);
  for (const e of u.e) if (!['HDOK', 'HRPB', 'HTAA'].includes(e.h)) throw new Error(`Hospital tidak dikenali: ${e.h}`);
}

const keluar = JSON.stringify({ tahun: data.meta.tahun, ubat: U });
const hash = createHash('sha256').update(keluar).digest('hex').slice(0, 10);
const dir = path.join(ROOT, 'public', 'data');
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (/^formulari-[0-9a-f]+\.json$/.test(f)) unlinkSync(path.join(dir, f));
const nama = `formulari-${hash}.json`;
writeFileSync(path.join(dir, nama), keluar);

const hari = new Date().toISOString().slice(0, 10);
writeFileSync(
  path.join(ROOT, 'src', 'lib', 'formulari-data.ts'),
  `// Dijana oleh scripts/sync-formulari.mjs – jangan ubah dengan tangan.
export const FORMULARI_DATA = {
  file: '/data/${nama}',
  count: ${U.length},
  years: ${JSON.stringify(data.meta.tahun)} as Record<'HDOK' | 'HRPB' | 'HTAA', string>,
  synced: '${hari}',
} as const;
`,
);
console.log(`${U.length} ubat -> public/data/${nama} (${(keluar.length / 1024).toFixed(0)} KB)`);
