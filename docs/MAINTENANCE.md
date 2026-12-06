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

## Promosi daripada poster (tanpa Supabase)

1. Simpan poster dalam `public/promosi/` (WebP untuk paparan, JPG untuk pratonton media sosial).
2. Tambah satu entri dalam `src/content/promotions.ts`: tajuk, harga (`priceGroups`), `excludesConsultation`, `start_date`/`end_date`, teks alt poster.
3. Promosi hilang sendiri daripada senarai dan sitemap selepas `end_date` (halaman kekal dengan notis "telah tamat" dan `noindex`).
4. Jangan iklankan ubat preskripsi (Racun Kumpulan B/C) kepada orang awam – Polisi Lembaga Iklan Ubat MAB 1/2025.
5. Jika klinik memperoleh nombor kelulusan iklan (KKLIU), isi medan `kkliu` supaya dipaparkan pada halaman promosi.
