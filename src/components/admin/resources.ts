import { QUIZ_CATEGORIES } from '@/content/quiz';
import { CATEGORIES } from '@/content/articles';
import { ICON_NAMES } from '@/components/ui/Icon';

export type FieldType = 'text' | 'textarea' | 'list' | 'select' | 'bool' | 'date' | 'number' | 'image' | 'refs' | 'answer' | 'slug' | 'status';
export type Field = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  min?: number;
  maxNum?: number;
  options?: { value: string; label: string }[];
  help?: string;
  createOnly?: boolean;
  wide?: boolean;
};
export type Row = Record<string, unknown> & { id?: string | number };

export type Role = 'superadmin' | 'admin' | 'pendaftar' | 'klinikal' | 'editor';
export const ROLE_LABEL: Record<Role, string> = {
  superadmin: 'Superadmin',
  admin: 'Admin (doktor penyemak)',
  pendaftar: 'Pendaftar (kaunter)',
  klinikal: 'Anggota klinikal (doktor / MA / JM)',
  editor: 'Editor (draf sahaja)',
};
export const ROLE_HELP: Record<Role, string> = {
  superadmin: 'Semua kuasa, termasuk urus pengguna & jemputan.',
  admin: 'Terbit kandungan kesihatan, urus maklumat klinik dan guna Kalkulator Klinikal.',
  pendaftar: 'Promosi & pengumuman, waktu operasi, perkhidmatan, doktor, ruang menunggu; sedia draf kandungan.',
  klinikal: 'Kalkulator Klinikal sahaja (dos ubat pediatrik, resusitasi, eGFR, CVD, denggi dan lain-lain).',
  editor: 'Sedia draf kandungan kesihatan untuk disemak doktor.',
};
/** Boleh terbit kandungan kesihatan & padam */
export const isAdminRole = (r: Role) => r === 'superadmin' || r === 'admin';
/** Boleh urus maklumat klinik (promosi, pengumuman, waktu operasi, perkhidmatan, doktor) */
export const isManagerRole = (r: Role) => r === 'superadmin' || r === 'admin' || r === 'pendaftar';
/** Boleh guna Kalkulator Klinikal */
export const isClinicalRole = (r: Role) => r === 'superadmin' || r === 'admin' || r === 'klinikal';

/**
 * manage   – superadmin/admin/pendaftar tulis & padam; editor lihat sahaja
 * workflow – semua kakitangan sedia draf; admin terbit & padam
 * staff    – semua kakitangan tulis & padam
 */
export type Access = 'manage' | 'workflow' | 'staff';
export type Resource = {
  id: string;
  table: string;
  title: string;
  icon: string;
  access: Access;
  workflow?: boolean;
  textId?: boolean;
  orderBy: { col: string; asc: boolean };
  fields: Field[];
  listTitle: (r: Row) => string;
  listSub?: (r: Row) => string;
  defaults?: Row;
  intro?: string;
};

export const STATUS_OPTS = [
  { value: 'draft', label: 'Draf' },
  { value: 'review', label: 'Untuk semakan doktor' },
  { value: 'published', label: 'Diterbitkan' },
];

const PROMO_TYPES = [
  ['pakej', 'Pakej pemeriksaan kesihatan'], ['ujian', 'Pemeriksaan & ujian'], ['saringan', 'Program saringan kesihatan'], ['vaksinasi', 'Promosi vaksinasi'], ['program', 'Program kesihatan'], ['kempen', 'Kempen kesihatan'],
  ['waktu', 'Perubahan waktu operasi'], ['cuti', 'Hebahan cuti umum'], ['komuniti', 'Program komuniti'], ['lain', 'Pengumuman lain'],
].map(([value, label]) => ({ value, label }));

export const RESOURCES: Resource[] = [
  {
    id: 'promosi', table: 'promotions', title: 'Promosi & Pengumuman', icon: 'Megaphone', access: 'manage',
    orderBy: { col: 'sort', asc: true },
    intro: 'Promosi dan pengumuman klinik (termasuk cuti umum & perubahan waktu) dipaparkan secara automatik antara tarikh mula dan tamat jika Aktif, dan terus kelihatan di laman web. Masukkan hanya harga yang disahkan klinik. Ubat preskripsi (Racun Kumpulan B/C) TIDAK boleh diiklankan kepada orang awam (Polisi LIU MAB 1/2025).',
    fields: [
      { key: 'title', label: 'Tajuk', type: 'text', required: true, max: 150, wide: true },
      { key: 'type', label: 'Jenis', type: 'select', options: PROMO_TYPES, required: true },
      { key: 'active', label: 'Aktif (dipaparkan)', type: 'bool' },
      { key: 'description', label: 'Penerangan ringkas (kad & TV ruang menunggu)', type: 'textarea', required: true, max: 300, wide: true },
      { key: 'start_date', label: 'Tarikh mula', type: 'date', help: 'Kosongkan untuk serta-merta' },
      { key: 'end_date', label: 'Tarikh tamat', type: 'date', help: 'Kosongkan jika tiada tarikh tamat' },
      { key: 'prices', label: 'Senarai harga (pilihan)', type: 'textarea', max: 2000, wide: true, help: 'Satu baris setiap item: Nama | harga | harga asal (pilihan). Contoh: "Pakej 51 ujian | 90 | 120". Tajuk kumpulan bermula dengan #, contoh: "# Pakej combo".' },
      { key: 'excludes_consultation', label: 'Harga tidak termasuk konsultasi doktor', type: 'bool' },
      { key: 'poster_url', label: 'Poster utama', type: 'image', wide: true },
      { key: 'poster2_url', label: 'Poster kedua (pilihan)', type: 'image', wide: true },
      { key: 'poster_alt', label: 'Penerangan poster untuk pembaca skrin (pilihan)', type: 'text', max: 300, wide: true },
      { key: 'slug', label: 'Alamat halaman butiran (slug)', type: 'slug', max: 80, help: 'Contoh: pakej-saringan-wanita → /promosi/pakej-saringan-wanita. Dijana daripada tajuk jika kosong.' },
      { key: 'sort', label: 'Susunan (kecil dahulu)', type: 'number', min: 0, maxNum: 999 },
      { key: 'summary', label: 'Penerangan penuh (halaman butiran & Google)', type: 'textarea', max: 600, wide: true },
      { key: 'includes', label: 'Apa yang termasuk (pilihan)', type: 'textarea', max: 4000, wide: true, help: 'Tajuk kumpulan bermula dengan #, diikuti satu item setiap baris.' },
      { key: 'about', label: 'Perlu tahu (satu perkara setiap baris)', type: 'list', wide: true },
      { key: 'emergency', label: 'Papar kotak kecemasan 999 (contoh: perkhidmatan berkaitan sakit dada)', type: 'bool' },
      { key: 'related', label: 'Bacaan berkaitan (pilihan): Label | /pautan-dalaman', type: 'list', wide: true },
      { key: 'keywords', label: 'Kata kunci carian Google (satu setiap baris)', type: 'list', wide: true },
      { key: 'kkliu', label: 'No. kelulusan iklan KKLIU (jika ada)', type: 'text', max: 40 },
      { key: 'whatsapp_message', label: 'Mesej WhatsApp (pilihan)', type: 'textarea', max: 500, wide: true, help: 'Jika kosong, mesej pertanyaan dijana automatik.' },
    ],
    defaults: { type: 'lain', active: true, sort: 50, excludes_consultation: false, emergency: false },
    listTitle: (r) => String(r.title),
    listSub: (r) => `${r.active ? 'Aktif' : 'Tidak aktif'} · ${r.start_date || 'serta-merta'} hingga ${r.end_date || 'tiada tarikh tamat'}${r.slug ? ` · /promosi/${r.slug}` : ''}`,
  },
  {
    id: 'artikel', table: 'articles', title: 'Artikel Kesihatan', icon: 'BookOpen', access: 'workflow', workflow: true,
    orderBy: { col: 'updated_at', asc: false },
    intro: 'Artikel baharu atau versi baharu bagi artikel sedia ada (gunakan slug yang sama). Editor boleh menyimpan sebagai Draf atau Untuk Semakan; hanya admin (doktor penyemak) boleh menerbitkan.',
    fields: [
      { key: 'title', label: 'Tajuk (BM)', type: 'text', required: true, max: 150 },
      { key: 'title_en', label: 'Tajuk (English)', type: 'text', max: 150 },
      { key: 'slug', label: 'Slug URL', type: 'slug', required: true, max: 80, help: 'Huruf kecil dan sengkang sahaja, cth: sakit-belakang' },
      { key: 'category', label: 'Kategori', type: 'select', required: true, options: CATEGORIES.map((c) => ({ value: c.id, label: c.name })) },
      { key: 'summary', label: 'Ringkasan (meta description)', type: 'textarea', required: true, max: 400, wide: true },
      { key: 'keywords', label: 'Kata kunci carian (satu setiap baris – istilah harian & perubatan)', type: 'list', wide: true },
      { key: 'what', label: 'Apakah penyakit ini?', type: 'textarea', required: true, max: 3000, wide: true },
      { key: 'causes', label: 'Apakah puncanya? (satu setiap baris)', type: 'list', required: true, wide: true },
      { key: 'symptoms', label: 'Apakah simptom lazim?', type: 'list', required: true, wide: true },
      { key: 'prevention', label: 'Bagaimana ia boleh dicegah?', type: 'list', required: true, wide: true },
      { key: 'home_care', label: 'Penjagaan asas di rumah', type: 'list', required: true, wide: true },
      { key: 'see_doctor', label: 'Bilakah perlu berjumpa doktor?', type: 'list', required: true, wide: true },
      { key: 'danger', label: 'Tanda bahaya (rawatan segera)', type: 'list', required: true, wide: true },
      { key: 'references', label: 'Rujukan sahih (format: Tajuk | https://url)', type: 'refs', required: true, wide: true },
      { key: 'status', label: 'Status', type: 'status', required: true },
      { key: 'reviewed_by', label: 'Disemak oleh (nama doktor)', type: 'text', max: 120 },
      { key: 'last_reviewed', label: 'Tarikh terakhir disemak', type: 'date' },
    ],
    defaults: { status: 'draft', category: 'penyakit-lazim' },
    listTitle: (r) => String(r.title),
    listSub: (r) => `/${r.slug} · ${r.category}`,
  },
  {
    id: 'hebahan', table: 'news', title: 'Hebahan Kesihatan', icon: 'Newspaper', access: 'workflow', workflow: true,
    orderBy: { col: 'published_at', asc: false },
    intro: 'Gunakan sumber rasmi sahaja (KKM, MyHEALTH, WHO, JKN). Jangan terbitkan data wabak yang tidak disahkan. Tanda "Kecemasan" menonjolkan hebahan.',
    fields: [
      { key: 'title', label: 'Tajuk', type: 'text', required: true, max: 200, wide: true },
      { key: 'category', label: 'Kategori', type: 'select', required: true, options: ['Influenza', 'Denggi', 'HFMD', 'COVID-19', 'Keracunan makanan', 'Cuaca panas', 'Kempen vaksinasi', 'Penyakit tidak berjangkit', 'Kesihatan kanak-kanak', 'Lain-lain'].map((v) => ({ value: v, label: v })) },
      { key: 'published_at', label: 'Tarikh penerbitan', type: 'date', required: true },
      { key: 'body', label: 'Kandungan', type: 'textarea', required: true, max: 4000, wide: true },
      { key: 'source_title', label: 'Sumber rujukan (wajib)', type: 'text', required: true, max: 200, wide: true },
      { key: 'source_url', label: 'Pautan sumber', type: 'text', max: 500, wide: true },
      { key: 'emergency', label: 'Hebahan kecemasan / penting', type: 'bool' },
      { key: 'status', label: 'Status', type: 'status', required: true },
    ],
    defaults: { status: 'draft', category: 'Lain-lain', emergency: false },
    listTitle: (r) => String(r.title),
    listSub: (r) => `${r.category} · ${r.published_at}`,
  },
  {
    id: 'kuiz', table: 'quiz_questions', title: 'Soalan Kuiz', icon: 'Brain', access: 'workflow', workflow: true,
    orderBy: { col: 'updated_at', asc: false },
    intro: 'Soalan tambahan kepada bank soalan sedia ada. Setiap soalan mesti mempunyai penjelasan.',
    fields: [
      { key: 'question', label: 'Soalan', type: 'textarea', required: true, max: 400, wide: true },
      { key: 'category', label: 'Kategori', type: 'select', required: true, options: QUIZ_CATEGORIES.map((c) => ({ value: c.id, label: c.name })) },
      { key: 'level', label: 'Tahap', type: 'select', required: true, options: [{ value: '1', label: 'Mudah' }, { value: '2', label: 'Sederhana' }, { value: '3', label: 'Mencabar' }] },
      { key: 'options', label: 'Pilihan jawapan (satu setiap baris, 2–6 pilihan)', type: 'list', required: true, wide: true },
      { key: 'answer', label: 'Jawapan betul', type: 'answer', required: true },
      { key: 'explanation', label: 'Penjelasan', type: 'textarea', required: true, max: 1000, wide: true },
      { key: 'status', label: 'Status', type: 'status', required: true },
    ],
    defaults: { status: 'draft', level: 1, category: 'umum', answer: 0 },
    listTitle: (r) => String(r.question),
    listSub: (r) => `${r.category} · Tahap ${r.level}`,
  },
  {
    id: 'tip', table: 'tips', title: 'Tip Kesihatan', icon: 'Lightbulb', access: 'workflow', workflow: true,
    orderBy: { col: 'updated_at', asc: false },
    intro: 'Tip tambahan kepada 365 tip sedia ada. Ringkas, praktikal dan berdasarkan bukti.',
    fields: [
      { key: 'text', label: 'Tip', type: 'textarea', required: true, max: 300, wide: true },
      { key: 'theme', label: 'Tema', type: 'text', required: true, max: 60 },
      { key: 'source_title', label: 'Sumber', type: 'text', required: true, max: 200 },
      { key: 'source_url', label: 'Pautan sumber', type: 'text', max: 500, wide: true },
      { key: 'status', label: 'Status', type: 'status', required: true },
    ],
    defaults: { status: 'draft', theme: 'Umum' },
    listTitle: (r) => String(r.text),
    listSub: (r) => String(r.theme),
  },
  {
    id: 'perkhidmatan', table: 'services', title: 'Perkhidmatan', icon: 'Stethoscope', access: 'manage', textId: true,
    orderBy: { col: 'sort', asc: true },
    intro: 'Hanya perkhidmatan bertanda "Disahkan" dipaparkan kepada umum.',
    fields: [
      { key: 'id', label: 'ID (slug)', type: 'slug', required: true, max: 60, createOnly: true },
      { key: 'name', label: 'Nama perkhidmatan', type: 'text', required: true, max: 120 },
      { key: 'name_en', label: 'Nama (English)', type: 'text', max: 120 },
      { key: 'icon', label: 'Ikon', type: 'select', options: ICON_NAMES.map((n) => ({ value: n, label: n })) },
      { key: 'confirmed', label: 'Disahkan & dipaparkan kepada umum', type: 'bool' },
      { key: 'description', label: 'Penerangan ringkas', type: 'textarea', max: 600, wide: true },
      { key: 'details', label: 'Maklumat berkaitan', type: 'textarea', max: 2000, wide: true },
      { key: 'image_url', label: 'Gambar', type: 'image', wide: true },
      { key: 'promo', label: 'Slug promosi berkaitan (pilihan)', type: 'slug', max: 80, help: 'Butang "Lihat harga & promosi" → /promosi/slug' },
      { key: 'sort', label: 'Susunan', type: 'number', min: 0, maxNum: 999 },
    ],
    defaults: { icon: 'Stethoscope', confirmed: false, sort: 0 },
    listTitle: (r) => String(r.name),
    listSub: (r) => (r.confirmed ? '✓ Disahkan – dipaparkan' : 'Belum disahkan – tidak dipaparkan'),
  },
  {
    id: 'doktor', table: 'doctors', title: 'Maklumat Doktor', icon: 'UserRound', access: 'manage',
    orderBy: { col: 'sort', asc: true },
    intro: 'Masukkan maklumat doktor HANYA selepas dibekalkan dan dipersetujui oleh doktor berkenaan.',
    fields: [
      { key: 'name', label: 'Nama', type: 'text', required: true, max: 120 },
      { key: 'title', label: 'Jawatan', type: 'text', max: 120 },
      { key: 'qualifications', label: 'Kelayakan', type: 'text', max: 300, wide: true },
      { key: 'photo_url', label: 'Foto', type: 'image', wide: true },
      { key: 'active', label: 'Dipaparkan', type: 'bool' },
      { key: 'sort', label: 'Susunan', type: 'number', min: 0, maxNum: 999 },
    ],
    defaults: { active: true, sort: 0 },
    listTitle: (r) => String(r.name),
    listSub: (r) => String(r.title || ''),
  },
  {
    id: 'ruang-menunggu', table: 'waiting_room_slides', title: 'Kandungan Ruang Menunggu', icon: 'MonitorPlay', access: 'staff',
    orderBy: { col: 'sort', asc: true },
    intro: 'Slaid tambahan untuk paparan TV di ruang menunggu. Tip, kuiz dan promosi aktif dipaparkan secara automatik.',
    fields: [
      { key: 'title', label: 'Tajuk', type: 'text', required: true, max: 150, wide: true },
      { key: 'body', label: 'Teks', type: 'textarea', max: 800, wide: true },
      { key: 'image_url', label: 'Gambar (pilihan)', type: 'image', wide: true },
      { key: 'duration_sec', label: 'Tempoh paparan (saat)', type: 'number', min: 5, maxNum: 120 },
      { key: 'active', label: 'Aktif', type: 'bool' },
      { key: 'sort', label: 'Susunan', type: 'number', min: 0, maxNum: 999 },
    ],
    defaults: { kind: 'custom', active: true, sort: 0, duration_sec: 15 },
    listTitle: (r) => String(r.title),
    listSub: (r) => (r.active ? 'Aktif' : 'Tidak aktif'),
  },
];
