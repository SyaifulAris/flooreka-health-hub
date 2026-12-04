# Panduan Deployment – Flooreka Health Hub

Anggaran masa: 45–60 minit. Semua perkhidmatan di bawah mempunyai pelan percuma yang mencukupi untuk klinik.

## Langkah 1 – Muat naik kod ke GitHub

1. Log masuk ke **github.com** → **New repository** → nama: `flooreka-health-hub` → *Private* (disyorkan) → **Create**.
2. Di komputer, dalam folder projek:
   ```bash
   git init
   git add .
   git commit -m "Flooreka Health Hub v1.0"
   git branch -M main
   git remote add origin https://github.com/<akaun-anda>/flooreka-health-hub.git
   git push -u origin main
   ```
   Fail `.env.local` tidak akan dimuat naik (disenaraikan dalam `.gitignore`).

## Langkah 2 – Sediakan Supabase (untuk portal admin – pilihan tetapi disyorkan)

1. Daftar di **supabase.com** → **New project** → Region: **Southeast Asia (Singapore)** → tetapkan kata laluan pangkalan data yang kuat dan simpan dengan selamat.
2. Buka **SQL Editor → New query**, tampal **seluruh** kandungan `supabase/schema.sql`, tekan **Run**. Pastikan tiada ralat.
3. **Authentication → Providers → Email**: pastikan aktif. Di **Authentication → Sign In / Providers**, matikan *Allow new users to sign up* (hanya admin boleh menambah kakitangan).
4. **Authentication → Users → Add user**: masukkan emel dan kata laluan kuat (≥12 aksara) untuk admin pertama.
5. Kembali ke **SQL Editor** dan jalankan:
   ```sql
   update public.profiles set role = 'admin', full_name = 'Nama Admin' where email = 'emel-admin@contoh.com';
   ```
6. **Project Settings → API**: salin **Project URL** dan **anon public key**.
   > Jangan sekali-kali gunakan `service_role` key dalam laman web.

## Langkah 3 – Deploy ke Vercel

1. Daftar di **vercel.com** menggunakan akaun GitHub → **Add New → Project** → pilih repositori `flooreka-health-hub` → **Import**.
2. Framework: *Next.js* (dikesan automatik). Biarkan tetapan build lalai.
3. **Environment Variables** – tambah:

   | Nama | Nilai |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://www.domain-klinik.com.my` (atau URL `.vercel.app` buat sementara) |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
   | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | (isi selepas Langkah 5) |
   | `NEXT_PUBLIC_CLINIC_LAT` / `NEXT_PUBLIC_CLINIC_LNG` | (isi selepas lokasi peta disahkan) |
   | `NEXT_PUBLIC_CLINIC_SOCIAL_LINKS` | pautan Facebook/Instagram rasmi, dipisahkan koma (pilihan) |

4. Tekan **Deploy**. Selepas siap, buka URL yang diberikan dan semak semua halaman.
5. Setiap kali anda menukar pemboleh ubah persekitaran, pergi ke **Deployments → ⋯ → Redeploy**.

## Langkah 4 – Domain sendiri (contoh: `www.poliklinikflooreka.com.my`)

1. Beli domain daripada pendaftar (contoh: MYNIC reseller untuk `.com.my`, atau Namecheap/Cloudflare untuk `.com`).
2. Vercel → Project → **Settings → Domains** → tambah `poliklinikflooreka.com.my` **dan** `www.poliklinikflooreka.com.my`. Pilih `www` sebagai domain utama (yang satu lagi akan *redirect*).
3. Vercel akan memaparkan rekod DNS yang perlu ditambah. Lazimnya:

   | Jenis | Nama/Host | Nilai |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

   **Gunakan nilai tepat yang dipaparkan oleh Vercel** jika berbeza.
4. Tunggu 5 minit – 24 jam sehingga status “Valid Configuration”. Sijil HTTPS dijana secara automatik.
5. Kemas kini `NEXT_PUBLIC_SITE_URL` kepada domain baharu (tanpa `/` di hujung) dan **Redeploy**. Ini penting untuk canonical URL, sitemap dan JSON-LD.
6. Supabase → **Authentication → URL Configuration** → Site URL: domain baharu.

## Langkah 5 – Google Search Console (supaya ditemui di Google)

1. Buka **search.google.com/search-console** → **Add property**.
2. Pilih salah satu:
   - **Domain** (disyorkan): tambah rekod `TXT` yang diberikan Google di DNS domain anda.
   - **URL prefix**: masukkan `https://www.domain-anda.com.my` → kaedah **HTML tag** → salin nilai `content="…"` sahaja → letak dalam `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` di Vercel → Redeploy → tekan **Verify**.
3. **Sitemaps** → masukkan `sitemap.xml` → **Submit**. (Mengandungi ~70 URL termasuk 40 artikel.)
4. **URL Inspection** → masukkan URL laman utama → **Request indexing**. Ulang untuk `/hubungi`, `/info-kesihatan` dan beberapa artikel penting.
5. Semak **Pages** dan **Enhancements** (Breadcrumbs, FAQ) selepas 3–14 hari.
6. Pilihan: **Bing Webmaster Tools** (bing.com/webmasters) – boleh import terus dari Search Console. Letak kod pengesahan dalam `NEXT_PUBLIC_BING_SITE_VERIFICATION`.

## Langkah 6 – SEO tempatan (paling penting untuk carian “Klinik Kajang”)

Carian berasaskan lokasi seperti “klinik Kajang” atau “klinik Taman Jernang Jaya” kebanyakannya dipaparkan melalui **Google Maps / Google Business Profile**, bukan laman web sahaja.

1. Tuntut atau cipta **Google Business Profile** di **business.google.com** untuk *Poliklinik Flooreka Teras Jernang*.
2. Pastikan **Nama, Alamat, Telefon (NAP) sama tepat** seperti di laman web:
   - Poliklinik Flooreka Teras Jernang
   - No. 43 (GF), Jalan Jernang Jaya 1, Taman Jernang Jaya, 43000 Kajang, Selangor
   - 011-5338 8984
3. Kategori: *Medical Clinic*. Masukkan waktu operasi sebenar, gambar klinik, dan pautan laman web.
4. Gunakan NAP yang sama di Facebook, Instagram, Waze dan direktori lain; masukkan pautan rasmi dalam `NEXT_PUBLIC_CLINIC_SOCIAL_LINKS`.
5. Galakkan pesakit sebenar memberi ulasan di Google (jangan sekali-kali menulis ulasan palsu).

> Tiada sesiapa boleh menjamin kedudukan pertama di Google. Laman ini telah disediakan dengan amalan SEO teknikal yang baik; kedudukan bergantung pada masa, ulasan, pautan dan konsistensi maklumat.

## Langkah 7 – Selepas pelancaran

- Lengkapkan **UAT** (`docs/UAT-CHECKLIST.md`).
- Tetapkan waktu operasi, sahkan perkhidmatan dan terbitkan semakan doktor.
- Uji pemasangan PWA pada Android dan iPhone.
- Sandaran: Supabase pelan percuma tidak termasuk sandaran automatik harian yang boleh dimuat turun – eksport data secara berkala melalui **Table Editor → Export CSV**, atau naik taraf pelan.

## Notifikasi tolak (pilihan, fasa akan datang)

Service worker sudah menyokong paparan notifikasi (`push`). Untuk mengaktifkan, perlukan kunci VAPID dan perkhidmatan penghantar (contoh: Supabase Edge Function + `web-push`). Notifikasi hanya boleh dihantar selepas pengguna memberi kebenaran.
