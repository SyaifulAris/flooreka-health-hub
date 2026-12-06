# Flooreka Health Hub

**Laman web rasmi & platform pendidikan kesihatan digital Poliklinik Flooreka Teras Jernang**
No. 43 (GF), Jalan Jernang Jaya 1, Taman Jernang Jaya, 43000 Kajang, Selangor · 011-5338 8984

*Kesihatan Anda, Keutamaan Kami.*

---

## Apa yang ada dalam projek ini

| Modul | Laluan | Ringkasan |
|---|---|---|
| Laman utama (Selamat Datang) | `/` | Hero, jam & tarikh langsung (Asia/Kuala_Lumpur), ucapan ikut waktu, status operasi, akses pantas 9 kad, tip harian, hebahan, promosi, Play & Learn, topik pilihan, peta |
| Perpustakaan kesihatan | `/info-kesihatan`, `/info-kesihatan/[slug]` | 40 topik (4 kategori), carian pintar bahasa harian → istilah perubatan, struktur 9 bahagian, rujukan, tarikh semakan, baca-dengan-suara (TTS) |
| Flooreka Play & Learn | `/permainan/*` | 7 permainan: Dam Ular (1P / 2P / lawan komputer), Memory Match (5 tema × 3 tahap), Tangkap Aedes (4 lokasi), Pinggan Sihat (seret & lepas), Myth Buster, Handwashing Challenge, Word Puzzle (cari kata, silang kata, susun, teka) |
| Kuiz | `/kuiz` | 150 soalan, 10 kategori, 3 tahap, rawak, pemasa pilihan, penjelasan, semak jawapan salah, Cabaran Harian, lencana |
| Kalkulator | `/kalkulator` | BMI dewasa (titik potong Malaysia), berat badan rujukan, nisbah pinggang-tinggi, umur, tarikh jangkaan bersalin, kategori tekanan darah (CPG 2018) |
| Tip harian | `/tip-harian` | 365 tip mengikut tema dengan sumber, bertukar setiap hari, kongsi WhatsApp |
| Perkhidmatan, Promosi, Hebahan, FAQ, Hubungi | `/perkhidmatan` … `/hubungi` | Diurus melalui admin; Google Maps, Waze, telefon, WhatsApp berkategori |
| Mod Ruang Menunggu | `/ruang-menunggu`, `/ruang-menunggu/paparan` | Paparan TV skrin penuh: slaid tip, fakta, kuiz automatik, promosi, jam besar, 2 kod QR |
| Portal kakitangan | `/admin` (`/log-masuk`) | Supabase Auth, peranan superadmin/admin/pendaftar/editor, pendaftaran melalui kod jemputan, promosi & pengumuman, draf → semakan → terbit, muat naik poster, statistik agregat |
| PWA | `manifest.webmanifest`, `sw.js` | Boleh dipasang (Android, iPhone, iPad, Windows, Mac), luar talian untuk permainan & artikel terpilih |
| SEO | — | SSG/ISR, metadata unik, Open Graph, canonical, `sitemap.xml`, `robots.txt`, JSON-LD MedicalClinic, Article, Breadcrumb, FAQPage, WebSite |

## Teknologi

Next.js 15 (App Router, TypeScript) · Tailwind CSS · Lucide Icons · Supabase (pangkalan data, auth, storan) · Vercel · GitHub.
Fon Plus Jakarta Sans dihoskan sendiri (tiada panggilan ke Google Fonts). Animasi menggunakan CSS (menghormati *reduced motion*).

## Mula pantas (komputer sendiri)

```bash
npm install
cp .env.example .env.local     # isi NEXT_PUBLIC_SITE_URL; Supabase pilihan
npm run dev                    # http://localhost:3000
npm run build && npm start     # ujian produksi
npm run check:content          # semak bilangan artikel, kuiz, tip & integriti data
```

Supabase projek `flooreka-health-hub` (Singapura) telah disambungkan melalui `src/config/supabase-public.ts` (URL & publishable key sahaja – bukan rahsia; data dilindungi RLS). Jika Supabase tidak dapat dihubungi, laman awam kembali kepada kandungan statik dalam `src/content/` dan `src/config/clinic-settings.ts`.

## Struktur folder

```
src/
  app/                 Halaman (setiap laluan = folder), sitemap.ts, robots.ts, manifest.ts
  components/
    layout/            Header, Footer, WhatsApp terapung, kebolehcapaian, jam, status operasi
    home/              Tip harian, hebahan, promosi
    library/           Carian & alat artikel
    games/             7 enjin permainan + kit (bunyi, konfeti, modal)
    tools/             Kuiz, kalkulator, paparan ruang menunggu
    admin/             Portal admin (sumber, pengurus rekod)
    ui/                Komponen UI dikongsi
  config/clinic-settings.ts   Waktu operasi, perkhidmatan, doktor, gambar (tanpa backend)
  content/             Artikel, kuiz, tip, mitos, FAQ, data permainan, rujukan
  lib/                 Konfigurasi klinik, WhatsApp, SEO, i18n, Supabase, analitik
supabase/schema.sql    Jadual, peranan, jemputan, RLS, fungsi, storan
supabase/seed.sql      Data awal (perkhidmatan, waktu operasi, promosi) – dijana oleh scripts/gen-seed.ts
public/                Logo rasmi, ikon PWA, imej OG, sw.js, offline.html
docs/                  Deployment, domain, Search Console, UAT, penyelenggaraan
```

## ⚠️ Perkara yang MESTI disahkan oleh pihak klinik sebelum dilancarkan

Laman web ini **tidak mereka-reka** maklumat klinik. Perkara berikut sengaja dibiarkan kosong/draf:

1. **Waktu operasi** – kosong; laman memaparkan “Hubungi untuk waktu operasi”. Tetapkan melalui `/admin` → Waktu Operasi, atau `OPERATING_HOURS` dalam `src/config/clinic-settings.ts`.
2. **Perkhidmatan** – semua `confirmed: false` (tidak dipaparkan). Tandakan “Disahkan” selepas pengesahan.
3. **Doktor, harga, promosi, testimoni** – tiada. Tambah melalui admin apabila dibekalkan.
4. **Lokasi peta** – menggunakan carian alamat. Sahkan pin dan isi `NEXT_PUBLIC_CLINIC_LAT/LNG`.
5. **Semakan doktor** – 40 artikel, 150 soalan kuiz dan 365 tip ditulis berdasarkan sumber rasmi (KKM, MyHEALTH, WHO, CPG Malaysia) tetapi berstatus **draf – menunggu semakan doktor klinik**. Selepas disemak, tukar `reviewed: true` dan isi `reviewedBy` dalam `src/content/articles-*.ts` (atau terbitkan versi semakan melalui admin dengan slug yang sama).
6. **Logo** – logo rasmi digunakan tanpa diubah suai (`public/logo/`). Ikon aplikasi dipotong daripada perisai logo; bekalkan fail logo resolusi tinggi (PNG/SVG) untuk ikon yang lebih tajam.

## Keselamatan & privasi

- Row Level Security pada semua jadual; editor tidak boleh menerbitkan, hanya admin.
- Tiada kata laluan dalam kod; log masuk melalui Supabase Auth (+ had percubaan di klien).
- Header keselamatan: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- Kandungan admin dirender sebagai teks (tiada `dangerouslySetInnerHTML`) – perlindungan XSS.
- Input kalkulator tidak pernah meninggalkan peranti. Analitik hanya kiraan agregat tanpa IP/identiti.
- Service worker tidak mencache `/admin` atau permintaan ke Supabase.

## Dokumentasi

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) – GitHub, Supabase, Vercel, domain sendiri, Google Search Console, Google Business Profile
- [docs/UAT-CHECKLIST.md](docs/UAT-CHECKLIST.md) – senarai semak ujian penerimaan pengguna
- [docs/MAINTENANCE.md](docs/MAINTENANCE.md) – panduan penyelenggaraan untuk kakitangan klinik

## Penafian

Maklumat yang disediakan adalah untuk tujuan pendidikan kesihatan sahaja dan tidak menggantikan pemeriksaan, diagnosis atau nasihat daripada doktor. Dalam kecemasan, hubungi **999**.
