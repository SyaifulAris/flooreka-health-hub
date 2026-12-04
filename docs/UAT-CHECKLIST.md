# Senarai Semak Ujian Penerimaan Pengguna (UAT)

Uji pada sekurang-kurangnya: **telefon Android (Chrome)**, **iPhone (Safari)**, **tablet** dan **komputer (Chrome/Edge)**.
Tandakan ✅ lulus / ❌ gagal dan catat isu.

## A. Laman utama & navigasi
| # | Ujian | Keputusan |
|---|---|---|
| A1 | Logo rasmi dipaparkan tanpa herot; nama klinik betul | |
| A2 | Jam, hari, tarikh mengikut waktu Malaysia dan berdetik setiap saat | |
| A3 | Ucapan (pagi/tengah hari/petang/malam) sesuai dengan waktu | |
| A4 | Status operasi betul (atau “Hubungi untuk waktu operasi” jika belum ditetapkan) | |
| A5 | Butang WhatsApp Klinik, Terokai Info Kesihatan, Mari Bermain berfungsi | |
| A6 | 9 kad akses pantas membuka halaman yang betul | |
| A7 | Semua pautan menu (desktop & menu telefon) berfungsi; tiada pautan rosak | |
| A8 | Pertukaran BM ↔ EN menukar teks menu dan butang | |
| A9 | Butang WhatsApp terapung kelihatan di semua halaman awam | |

## B. WhatsApp & hubungi
| # | Ujian | Keputusan |
|---|---|---|
| B1 | Setiap kategori WhatsApp membuka nombor **+60 11-5338 8984** dengan mesej yang betul | |
| B2 | Butang telefon mendail 011-5338 8984 | |
| B3 | Google Maps & Waze membuka lokasi klinik yang betul (sahkan pin!) | |
| B4 | Amaran kecemasan 999 dipaparkan; tiada arahan menunggu WhatsApp ketika kecemasan | |

## C. Info kesihatan
| # | Ujian | Keputusan |
|---|---|---|
| C1 | Carian “kencing manis” → Diabetes; “darah tinggi” → Hipertensi; “semput” → Asma | |
| C2 | Setiap artikel mempunyai 9 bahagian, rujukan dan tarikh semakan | |
| C3 | Penafian perubatan dipaparkan | |
| C4 | Butang “Dengar artikel” berfungsi (jika peranti menyokong) | |
| C5 | Doktor klinik telah menyemak kandungan dan status ditukar kepada “Disemak” | |

## D. Permainan (tanpa pendaftaran)
| # | Ujian | Keputusan |
|---|---|---|
| D1 | Dam Ular: mod 1 pemain, 2 pemain, lawan komputer; dadu, pergerakan, tangga, ular, soalan, bunyi & senyap, tamat dengan perayaan | |
| D2 | Memory Match: 5 tema, 3 tahap | |
| D3 | Tangkap Aedes: 4 lokasi, mata, pemasa, penjelasan | |
| D4 | Pinggan Sihat: seret & lepas (komputer) dan sentuh-pilih (telefon) | |
| D5 | Myth Buster: penjelasan selepas setiap jawapan | |
| D6 | Handwashing: susun 9 langkah, pemasa 20 saat | |
| D7 | Word Puzzle: cari kata, silang kata, susun perkataan, teka istilah | |

## E. Kuiz & kalkulator
| # | Ujian | Keputusan |
|---|---|---|
| E1 | Kuiz: pilih kategori/tahap, bar kemajuan, pemasa pilihan, penjelasan, skor betul, semak jawapan salah, cuba lagi | |
| E2 | Cabaran Harian: 5 soalan yang sama bagi semua pengguna pada hari yang sama | |
| E3 | BMI 70 kg / 170 cm = **24.2** (Berat badan berlebihan) | |
| E4 | BMI tidak dikira tanpa pengesahan umur ≥18 & tidak mengandung | |
| E5 | Tekanan darah 142/86 = **Hipertensi Peringkat 1** | |
| E6 | Tarikh bersalin: LMP 1/9/2026, kitaran 28 hari = **8 Jun 2027** | |
| E7 | Tiada data kalkulator dihantar ke pelayan (semak tab Network) | |

## F. Admin (selepas Supabase dikonfigurasi)
| # | Ujian | Keputusan |
|---|---|---|
| F1 | Log masuk admin berjaya; kata laluan salah ditolak; terkunci selepas 5 percubaan | |
| F2 | Kemas kini waktu operasi → status di laman awam berubah | |
| F3 | Tambah promosi dengan poster, tarikh mula/tamat → dipaparkan dan hilang selepas tarikh tamat | |
| F4 | Editor boleh menyimpan draf/semakan tetapi **tidak boleh** menerbitkan | |
| F5 | Admin menerbitkan artikel → muncul di `/info-kesihatan/<slug>` | |
| F6 | Perkhidmatan hanya dipaparkan selepas ditanda “Disahkan” | |
| F7 | Hebahan kecemasan memaparkan bar merah di semua halaman | |
| F8 | Statistik memaparkan data sebenar sahaja (tiada data palsu) | |
| F9 | Pengguna tanpa peranan tidak boleh mengakses data | |

## G. PWA, SEO, kebolehcapaian & prestasi
| # | Ujian | Keputusan |
|---|---|---|
| G1 | Pasang aplikasi pada Android & iPhone; ikon Flooreka dipaparkan | |
| G2 | Mod kapal terbang: permainan/artikel yang pernah dibuka masih berfungsi; halaman lain → halaman luar talian | |
| G3 | `/sitemap.xml` dan `/robots.txt` boleh dibuka; `/admin` tidak diindeks | |
| G4 | Google Rich Results Test: MedicalClinic, Article, Breadcrumb, FAQ dikesan tanpa ralat | |
| G5 | Lighthouse (mudah alih): Prestasi ≥ 85, Kebolehcapaian ≥ 95, SEO = 100 | |
| G6 | Saiz tulisan, kontras tinggi, mod gelap, kurangkan animasi berfungsi | |
| G7 | Navigasi papan kekunci (Tab/Enter/Esc) dan pembaca skrin (TalkBack/VoiceOver) | |
| G8 | Mod Ruang Menunggu pada smart TV: skrin penuh, slaid bertukar, kod QR boleh diimbas | |
