# Panduan Penyelenggaraan untuk Kakitangan Klinik

Panduan ini untuk kakitangan **tanpa** kemahiran pengaturcaraan. Semua kerja harian dilakukan melalui **Portal Kakitangan**: `https://<domain-klinik>/admin` (pautan juga di bahagian bawah laman web).

## Peranan

| Peranan | Boleh |
|---|---|
| **Admin** (disyorkan: doktor/pengurus klinik) | Semua: waktu operasi, promosi, perkhidmatan, doktor, pengguna, **menerbitkan** kandungan |
| **Editor** (kakitangan) | Menyediakan draf artikel, hebahan, soalan kuiz, tip dan kandungan ruang menunggu, kemudian hantar “Untuk semakan doktor” |

## Tugasan harian / mingguan

### 1. Kemas kini waktu operasi (Admin)
Admin → **Waktu Operasi & Tetapan** → tandakan hari tutup, isi masa buka/tutup (format 24 jam, cth `08:00` – `22:00`). Boleh tambah sesi kedua (cth rehat tengah hari). Tekan **Simpan tetapan**. Status “Dibuka sekarang/Ditutup” dikira automatik.

### 2. Hebahan cuti umum / perubahan waktu
- Ringkas: **Promosi & Pengumuman → Tambah** → Jenis “Hebahan cuti umum” → isi tarikh mula & tamat.
- Mendesak (cth klinik ditutup hari ini): **Waktu Operasi & Tetapan → Hebahan Kecemasan** → tandakan *Paparkan*. Ingat untuk mematikannya selepas itu.

### 3. Promosi baharu (Admin)
**Promosi & Pengumuman → Tambah** → tajuk, penerangan, muat naik poster (PNG/JPG/WEBP ≤ 5 MB), tarikh mula & tamat → **Simpan**. Promosi hilang sendiri selepas tarikh tamat. Jangan paparkan harga atau tawaran yang belum diluluskan pengurusan.

### 4. Artikel, hebahan, kuiz & tip
1. Editor: **Tambah** → isi semua medan → Status **Draf** atau **Untuk semakan doktor** → Simpan.
2. Admin/doktor: semak di bahagian **Ringkasan** (bilangan menunggu semakan) → buka rekod → semak fakta & rujukan → isi “Disemak oleh” → Status **Diterbitkan** → Simpan.
3. Untuk mengemas kini artikel sedia ada (40 topik asal), cipta artikel dengan **slug yang sama** (cth `denggi`). Versi yang diterbitkan melalui admin akan menggantikan versi asal.
4. Hebahan kesihatan **mesti** mempunyai sumber rasmi (KKM, MyHEALTH, JKN, WHO). Jangan terbitkan data wabak yang tidak disahkan.

### 5. Perkhidmatan & doktor (Admin)
- **Perkhidmatan** → buka → tanda **Disahkan & dipaparkan kepada umum** hanya bagi perkhidmatan yang benar-benar disediakan.
- **Maklumat Doktor** → tambah hanya selepas mendapat persetujuan doktor berkenaan.

### 6. Mod Ruang Menunggu
- Smart TV: buka pelayar TV → `https://<domain>/ruang-menunggu/paparan` → tekan butang skrin penuh (di tepi kanan).
- Tambah slaid sendiri: **Kandungan Ruang Menunggu → Tambah** (cth jadual klinik khas, makluman program komuniti).
- Tip harian, kuiz automatik dan promosi aktif dipaparkan secara automatik.

### 7. Statistik
**Statistik Penggunaan** memaparkan kiraan agregat (paparan halaman, artikel popular, carian, permainan, kuiz, klik WhatsApp, navigasi, promosi). Tiada maklumat peribadi pesakit direkod.

## Menambah kakitangan baharu (Admin)
1. Supabase → **Authentication → Users → Add user** (emel + kata laluan sementara).
2. Portal → **Pengguna & Peranan** → pilih **Editor** atau **Admin**.
3. Untuk membatalkan akses: tukar kepada **Tiada akses** (atau padam pengguna di Supabase).

## Amalan keselamatan
- Gunakan kata laluan kuat (≥12 aksara) dan jangan berkongsi akaun.
- Log keluar selepas menggunakan komputer kaunter.
- Jangan muat naik gambar pesakit, nombor kad pengenalan atau keputusan ujian ke laman web.
- Sekurang-kurangnya dua orang admin disyorkan (sistem menghalang pembuangan admin terakhir).

## Semakan berkala (setiap 6–12 bulan)
- Semak semula artikel (tarikh “terakhir disemak”) terhadap garis panduan terkini KKM/CPG.
- Semak promosi lama dan perkhidmatan.
- Uji butang WhatsApp, telefon, Google Maps dan Waze.
- Lihat Google Search Console untuk sebarang ralat indeks.

## Perubahan teknikal (untuk pembangun)
| Perkara | Fail |
|---|---|
| Nama, alamat, telefon klinik | `src/lib/clinic.ts` |
| Mesej WhatsApp | `src/lib/whatsapp.ts` |
| Waktu operasi/perkhidmatan tanpa backend | `src/config/clinic-settings.ts` |
| Artikel asal | `src/content/articles-1.ts`, `articles-2.ts`, `articles-3.ts` |
| Soalan kuiz / tip / mitos / FAQ | `src/content/quiz.ts`, `tips.ts`, `misc.ts` |
| Data permainan | `src/content/games.ts` |
| Warna jenama | `tailwind.config.ts` |
| Gambar klinik | `public/images/klinik/` + `CLINIC_PHOTOS` |

Selepas sebarang perubahan kod: `npm run check:content && npm run build`, kemudian `git push` – Vercel akan deploy secara automatik.

## Bantuan kecemasan teknikal
- Laman tidak boleh dibuka: semak status Vercel (vercel.com/dashboard) dan domain.
- Admin tidak boleh log masuk: semak Supabase (projek percuma akan *pause* selepas 7 hari tanpa aktiviti – tekan **Restore** di papan pemuka Supabase). Laman awam tetap berfungsi menggunakan kandungan statik.

## Portal kakitangan (/admin) – peranan

| Peranan | Boleh buat |
|---|---|
| **Superadmin** | Semua, termasuk jemput kakitangan, tukar peranan dan padam akaun |
| **Admin** (doktor penyemak) | Terbit artikel/hebahan/kuiz/tip + semua kuasa pendaftar |
| **Pendaftar** (kaunter) | Promosi & pengumuman (termasuk cuti umum), waktu operasi & hebahan kecemasan, perkhidmatan, doktor, slaid ruang menunggu; sedia DRAF kandungan kesihatan |
| **Editor** | Sedia draf kandungan kesihatan sahaja |

**Menambah kakitangan:** superadmin → *Pengguna & Jemputan* → isi nama, emel, peranan → *Cipta jemputan* → kongsi kod melalui WhatsApp.
Kakitangan buka `/admin` (atau `/log-masuk`) → *Daftar (kod jemputan)* → emel yang sama + kod + kata laluan sendiri.
Kod sah 7 hari dan sekali guna. Pendaftaran tanpa jemputan disekat oleh pangkalan data.

**Lupa kata laluan:** superadmin padam akaun tersebut, kemudian cipta jemputan baharu untuk emel yang sama.
Setiap pengguna boleh menukar kata laluan sendiri di *Akaun Saya*.

## Promosi & pengumuman

- Diurus di `/admin` → *Promosi & Pengumuman* (Supabase ialah sumber utama; perubahan kelihatan serta-merta di pelayar dan dalam masa ~1 minit untuk Google).
- Harga: satu baris setiap item `Nama | harga | harga asal`; tajuk kumpulan bermula dengan `#`.
- Promosi hilang sendiri selepas tarikh tamat; slug lama dialihkan ke `/promosi`.
- Jangan iklankan ubat preskripsi (Racun Kumpulan B/C) kepada orang awam – Polisi Lembaga Iklan Ubat MAB 1/2025.
- Isi medan KKLIU jika klinik memperoleh nombor kelulusan iklan.

## Data sandaran statik

`src/content/promotions.ts` dan `src/config/clinic-settings.ts` hanya digunakan jika Supabase tidak dapat dihubungi.
Untuk menjana semula data awal pangkalan data: `npx tsx scripts/gen-seed.ts` → jalankan `supabase/seed.sql` (rekod sedia ada tidak ditimpa).

## Kalkulator

- **Awam (`/kalkulator`)**: kalkulator asas + saringan (asma, FINDRISC, STOP-BANG, IPSS, PHQ-9, GAD-7). Tiada keputusan makmal atau IC diminta; jawapan tidak dihantar atau disimpan. PHQ-9 soalan 9 memaparkan talian sokongan (999, HEAL 15555, Befrienders KL) – semak nombor/waktu setiap tahun.
- **Klinikal (`/kalkulator/klinikal`, terbuka kepada umum, `noindex`; tab "Dos Ubat Kanak-kanak" di `/kalkulator`)** – pengguna perlu tekan "Saya faham" dahulu: dos ubat pediatrik, resusitasi & saluran udara, cecair, denggi, eGFR, FIB-4, Framingham, CHA₂DS₂-VASc/HAS-BLED, Alvarado. Data dos dalam `src/lib/clinical-calc.ts` (diadaptasi daripada KK Buloh Kasap); ujian formula: `npx tsx scripts/test-clinical.ts`.

## Ulasan Google

- Butang **Tulis ulasan Google** ada di laman utama, halaman Hubungi Kami dan footer. Ia membuka terus kotak ulasan di profil Google "Poliklinik Flooreka • Teras Jernang".
- Pautan pendek untuk QR, WhatsApp atau SMS: `https://flooreka-health-hub.vercel.app/ulasan` (juga `/review`).
- Mod Ruang Menunggu memaparkan QR ketiga, "Ulasan Google".
- Bilangan klik dilihat di Admin → Statistik ("Klik Ulasan Google"). Hanya kiraan agregat direkodkan.
- Jemput **semua** pesakit secara neutral. Jangan beri ganjaran, diskaun atau hadiah untuk ulasan, jangan minta bintang tertentu, dan jangan tulis ulasan bagi pihak pesakit. Ini melanggar dasar Google dan boleh menyebabkan ulasan dipadam.
- Jika profil Google berubah, tetapkan `NEXT_PUBLIC_GOOGLE_PLACE_ID` (dan `NEXT_PUBLIC_GOOGLE_CID`) di Vercel, kemudian deploy semula.

## Formulari Ubat (awam, /formulari)

Halaman terbuka kepada semua tanpa log masuk. Data ialah salinan FormulariKu ([SyaifulAris/formulary](https://github.com/SyaifulAris/formulary)), yang dibina daripada formulari HDOK 2023, HRPB 2024 dan HTAA 2025 dalam [ihsanmyhealth-art/formulary](https://github.com/ihsanmyhealth-art/formulary).

- Data: `public/data/formulari-<hash>.json` (dimuat oleh pelayar hanya di halaman /formulari, dicache 1 tahun kerana nama fail berhash; service worker menyimpannya untuk kegunaan luar talian).
- Kod: `src/lib/formulari.ts` (label, carian, cadangan ejaan; diport daripada `cari.js` FormulariKu), `src/components/formulari/FormulariApp.tsx`, `src/app/formulari/page.tsx`.
- Kemas kini selepas FormulariKu dikemas kini:
  ```
  npm run sync:formulari          # muat turun ubat.js terkini daripada GitHub
  npx tsx scripts/test-formulari.ts
  ```
  Skrip memadam fail JSON lama dan menulis semula `src/lib/formulari-data.ts` (laluan fail, bilangan ubat, tahun formulari, tarikh segerak). Commit kedua-duanya.
- Teks indikasi dan dos dipaparkan seperti dalam formulari sumber; ralat sumber (contohnya dos yang tersalah taip) mesti dibetulkan dalam FormulariKu, bukan di sini.
- Notis kecemasan halaman memaparkan 999 dan Pusat Racun Negara 04-653 6999 (daripada prn.usm.my) – semak nombor setiap tahun.
- Frank Shann *Drug Doses* tidak dimasukkan: buku dan aplikasinya berhak cipta dan berbayar (edisi semasa ialah edisi ke-17, 2017).

## Kalkulator dos pediatrik – sumber & cara kemas kini

Data dos ada dalam `src/lib/clinical-calc.ts` (`PAEDS_DRUGS`, `AGE_WARNINGS`, fungsi `nebMix`). Ujian: `npx tsx scripts/test-clinical.ts`.

- **Asma, nebuliser, prednisolone:** Paediatric Protocols for Malaysian Hospitals 5th Ed (MPAeds 2026), Bab Asma.
  - Salbutamol neb: ≤ 5 thn 2.5 mg, > 5 thn 5 mg.
  - Ipratropium: < 6 thn 125–250 mcg, ≥ 6 thn 250–500 mcg.
  - MDI + spacer: ≤ 6 thn 4–6 puff, > 6 thn 8–10 puff.
  - Prednisolone: 1–2 mg/kg/hari. Had maksimum ikut umur: < 2 thn 10 mg, 2–5 thn 20 mg, 6–11 thn 30–40 mg, ≥ 12 thn 40–50 mg.
- **Antihistamin & ibuprofen:** label produk (SmPC / sisipan Malaysia).
  - Loratadine dan cetirizine: tidak disyorkan bawah 2 tahun.
  - Chlorphenamine: tidak disyorkan bawah 1 tahun; umur 1–2 tahun 1 mg BD.
  - Ibuprofen: tiada bawah 3 bulan atau bawah 5 kg; elak jika disyaki denggi.
- **Senarai "Ubat Dielak Ikut Umur":**
  - PBKD 2009: ubat batuk & selsema, bawah 2 tahun.
  - NPRA 2017: mukolitik, bawah 2 tahun.
  - FDA: promethazine dan benzocaine, bawah 2 tahun.
  - EMA: metoclopramide bawah 1 tahun; codeine bawah 12 tahun.
  - MHRA: domperidone, aspirin dan salisilat.
  - Label produk: loperamide dan miconazole.
- Apabila edisi protokol baharu keluar, kemas kini nilai di atas, kemudian jalankan ujian dan deploy.

## Suara Salikin (rakaman)

Butang **Dengar suara** memainkan rakaman suara lelaki "Chris" (ElevenLabs, model `eleven_multilingual_v2`), dalam BM dan BI. Rakaman ini dijana sekali sahaja (≈ USD 0.24 untuk 43 ayat) dan disimpan sebagai fail statik, jadi tiada kos berjalan dan tiada data pengguna dihantar ke mana-mana.

- Ayat: `src/components/layout/salikin-tips.ts`. Rakaman: `public/audio/salikin/<kunci>.mp3`. Senarai kunci + gerakan mulut: `src/components/layout/salikin-audio.ts` (dijana, jangan sunting).
- Kunci ialah cap jari teks yang dipaparkan. Jika ayat diubah atau ditambah, ayat itu dibaca dengan suara peranti sehingga rakaman baharu dibuat.
- Untuk buat rakaman baharu:
  1. `npx tsx scripts/salikin-voice-list.ts > senarai.json`. Medan `speech` ialah teks untuk dibaca (999 sudah dieja).
  2. Jana setiap ayat dengan ElevenLabs, voice_id `iP95p4xoKVk53GoZ742B` ("Chris"), stability 0.55, similarity 0.75. Simpan sebagai `<kunci>.mp3` dalam satu folder.
  3. `python3 scripts/salikin-voice-build.py <folder>`. Skrip ini memangkas senyap, menyeragamkan kekuatan bunyi, mengekod ke 64 kbps dan menulis semula `salikin-audio.ts`.

## Dokumen Klinik (portal kakitangan)

Buka **/admin → Dokumen Klinik** (log masuk sebagai pendaftar, admin, superadmin atau anggota klinikal). Pautan terus: `/admin?bahagian=dokumen`.

- 10 templat berdasarkan templat Word/PDF klinik:
  - Surat Rujukan
  - Pengesahan Menjaga Anak Sakit
  - Surat Jaga Anak (sijil penjaga dwibahasa; diagnosis boleh dirahsiakan)
  - Perakuan Cuti Kuarantin
  - Akuan Discaj Atas Risiko Sendiri (AOR), dalam BM atau English, dengan tandatangan pesakit/wakil, saksi dan doktor
  - Borang Pemeriksaan Kesihatan
  - Laporan Makmal Influenza & COVID-19
  - Laporan Ujian Dadah Urin
  - Laporan UFEME (dipstik 11 parameter)
  - Surat Am (kepala surat)
- Cara guna: isi borang → semak pratonton A4. Kemudian:
  - **Cetak**, atau
  - **PDF** (muat turun), atau
  - **WhatsApp**: di telefon, pilih WhatsApp terus. Di komputer, PDF dimuat turun dan WhatsApp dibuka, kemudian lampirkan fail itu.
- No. MyKad mengisi tarikh lahir, umur dan jantina secara automatik. Semua medan boleh diubah. Medan kosong dicetak sebagai garisan untuk ditulis tangan.
- Tandatangan digital doktor adalah pilihan. Ia dilukis setiap kali dan tidak disimpan.
- **Privasi:** maklumat pesakit tidak disimpan di Supabase atau pelayar; ia hilang apabila dokumen ditutup. Yang disimpan hanyalah:
  - senarai doktor penandatangan (nama + No. MMC, jadual `document_doctors`);
  - kepala surat (jadual `document_settings`).
  Kedua-duanya boleh dibaca oleh kakitangan log masuk sahaja.
- Pendaftar, admin dan superadmin mengurus doktor dan kepala surat di bahagian bawah halaman Dokumen Klinik.
- Kod:
  - templat: `src/components/admin/documents/templates.tsx`;
  - gaya kertas: `doc-css.ts`;
  - aset kepala surat: `public/dokumen/`.
- Ujian: `npx tsx scripts/test-documents.ts`.

## Akaun kakitangan dengan nama pengguna

- Log masuk di **/admin** dengan **nama pengguna** (cth `ain`, huruf besar/kecil tidak penting) atau emel, bersama kata laluan.
- Superadmin mengurus akaun di **Pengguna & Jemputan**:
  - **Cipta akaun dengan nama pengguna**: untuk kakitangan tanpa emel.
  - **Ikon kunci**: tetapkan kata laluan baharu jika kakitangan terlupa.
  - **Jemput kakitangan (dengan emel)**: aliran kod jemputan lama, masih boleh digunakan.
- Kakitangan menukar kata laluan sendiri di **Akaun Saya**.
- Teknikal:
  - Nama pengguna disimpan sebagai emel dalaman `<nama>@flooreka-health-hub.vercel.app` (tiada emel dihantar).
  - Fungsi: `_staff_create_user`, `admin_create_staff_account`, `admin_set_staff_password` dalam `supabase/schema.sql`.

## Program Mounjaro (portal kakitangan)

**Akses:** /admin → **Program Mounjaro**, untuk superadmin, admin, pendaftar dan anggota klinikal. Hanya admin dan superadmin boleh memadam.

**Data dan privasi:**
- Data pesakit disimpan dalam Supabase. Jadual: `wm_patients`, `wm_visits`, `wm_files`.
- Gambar dan PDF disimpan dalam bucket **peribadi** `wm-files`, dan dibuka melalui pautan sementara 1 jam.
- Tidak dipaparkan di laman awam.
- Tirzepatide ialah Racun Kumpulan B dan tidak boleh diiklankan kepada orang awam.

**Imbas gambar / PDF:**
- Cara guna: pilih jenis (Body fat analysis / Rekod susulan / Lain-lain), kemudian muat naik.
- OCR berjalan **dalam pelayar**: percuma, dan tiada data dihantar ke pihak luar. Ia menggunakan Tesseract.js dan pdf.js, yang dihos sendiri di `public/ocr/`.
- Kakitangan **mesti menyemak** setiap nilai sebelum menyimpan.
- Jika tarikh lawatan sama sudah ada, nilai baharu digabungkan ke lawatan itu.
- Teks bercetak (slip Tanita/InBody, PDF) dibaca dengan baik. Tulisan tangan kurang tepat.

**Analisis automatik** (berasaskan peraturan, untuk semakan doktor):
- % penurunan berat dan kadar seminggu
- pencapaian ≥5/10/15/20%
- BMI mengikut ambang Asia (23 / 27.5)
- perubahan lemak badan, dan bahagian berat hilang yang merupakan otot
- eskalasi dos < 4 minggu
- < 5% selepas 12 minggu
- penurunan pantas atau plateau
- kesan sampingan dan susulan tertunggak (> 35 hari)

**Eksport Excel:** butang di senarai pesakit. Ia menghasilkan helaian "Ringkasan pesakit" dan "Lawatan".

**Teknikal:**
- CSP membenarkan `'wasm-unsafe-eval'` untuk OCR WebAssembly. Ia tidak membenarkan `eval` JavaScript.
- Ujian: `npx tsx scripts/test-mounjaro.ts`.
- Untuk mengemas kini fail OCR:
  - salin `node_modules/tesseract.js/dist/worker.min.js` ke `public/ocr/tesseract-worker.min.js`;
  - salin `tesseract.js-core/*-lstm.wasm.js` dan `pdfjs-dist/build/pdf(.worker).min.mjs` ke `public/ocr/`.
