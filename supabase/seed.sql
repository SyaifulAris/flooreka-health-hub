-- Dijana oleh scripts/gen-seed.ts – data awal Flooreka Health Hub (selamat dijalankan semula)

-- Perkhidmatan
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('pemeriksaan-kesihatan', 'Pemeriksaan Kesihatan & Ujian Darah', 'Health Screening & Blood Tests', 'ClipboardCheck', 'Pakej ujian kesihatan menyeluruh termasuk kiraan darah penuh, fungsi buah pinggang dan hati, gula dalam darah, kolesterol, urin, Hepatitis B, tiroid dan lain-lain.', null, true, 'pakej-51-ujian-kesihatan', 1) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('vaksinasi', 'Vaksinasi', 'Vaccination', 'Syringe', 'Vaksin influenza, meningokokal dan pneumokokal, termasuk vaksin untuk jemaah umrah dan haji. Kesesuaian dinilai oleh doktor.', null, true, 'vaksin-umrah-haji', 2) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('ecg', 'Pemeriksaan ECG', 'Electrocardiogram (ECG)', 'Activity', 'Rakaman aktiviti elektrik jantung yang cepat dan tidak menyakitkan untuk membantu doktor menilai simptom jantung.', null, true, 'ecg-elektrokardiogram', 3) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('ultrasound-kehamilan', 'Ultrasound Kehamilan (2D)', 'Pregnancy Ultrasound (2D)', 'Baby', 'Early scan serta imbasan pertumbuhan dan jantina bayi untuk memantau perkembangan kandungan.', null, true, 'ultrasound-kehamilan-2d', 4) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('wanita', 'Saringan Kesihatan Wanita', 'Women''s Health Screening', 'Flower2', 'Ujian saringan Pap smear untuk mengesan perubahan awal sel serviks.', null, true, 'pap-smear', 5) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('saringan-hiv', 'Ujian Saringan HIV', 'HIV Screening', 'ShieldPlus', 'Ujian saringan HIV yang cepat dan dikendalikan secara sulit.', null, true, 'ujian-hiv', 6) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('ujian-alahan', 'Ujian Alahan', 'Allergy Testing', 'FlaskConical', 'Pakej ujian alahan 36 dan 52 alergen merangkumi makanan, hama, kulat, haiwan peliharaan, serangga, pokok dan rumput serta lateks.', null, true, 'ujian-alahan', 7) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('pengurusan-berat-badan', 'Program Pengurusan Berat Badan', 'Weight Management Programme', 'HeartPulse', 'Penilaian dan susulan oleh doktor untuk pengurusan berat badan, termasuk nasihat pemakanan dan aktiviti fizikal. Pilihan rawatan ditentukan oleh doktor selepas penilaian sejarah perubatan.', null, true, 'program-pengurusan-berat-badan', 8) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('pesakit-luar', 'Rawatan Pesakit Luar', 'Outpatient Care', 'Stethoscope', 'Rawatan bagi penyakit lazim seperti demam, batuk, selesema dan masalah kesihatan harian.', null, false, null, 9) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('penyakit-kronik', 'Pengurusan Penyakit Kronik', 'Chronic Disease Care', 'HeartPulse', 'Susulan dan pemantauan bagi penyakit seperti diabetes, darah tinggi dan kolesterol tinggi.', null, false, null, 10) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('kanak-kanak', 'Kesihatan Kanak-kanak', 'Child Health', 'Baby', 'Penjagaan kesihatan kanak-kanak termasuk pemantauan tumbesaran.', null, false, null, 11) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('pemeriksaan-perubatan', 'Pemeriksaan Perubatan', 'Medical Examination', 'FileCheck2', 'Pemeriksaan perubatan untuk tujuan pekerjaan, pengajian atau keperluan lain.', null, false, null, 12) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('rawatan-luka', 'Rawatan Luka', 'Wound Care', 'Bandage', 'Pencucian dan pembalutan luka.', null, false, null, 13) on conflict (id) do nothing;
insert into public.services (id, name, name_en, icon, description, details, confirmed, promo, sort) values ('prosedur-kecil', 'Prosedur Kecil', 'Minor Procedures', 'Scissors', 'Prosedur kecil yang sesuai dijalankan di klinik.', null, false, null, 14) on conflict (id) do nothing;

-- Waktu operasi (hanya jika belum ditetapkan)
update public.clinic_settings set operating_hours = '{"0":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"1":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"2":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"3":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"4":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"5":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]},"6":{"closed":false,"sessions":[{"open":"09:00","close":"22:00"}]}}'::jsonb, hours_note = 'Dibuka setiap hari, 9.00 pagi – 10.00 malam. Waktu pada cuti umum mungkin berbeza; sila hubungi klinik untuk pengesahan.' where id = 1 and operating_hours is null;

-- Promosi daripada poster rasmi klinik
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('pakej-51-ujian-kesihatan', 'Pakej 51 Ujian Kesihatan – RM90', '51 ujian kesihatan menyeluruh. Harga promo hujung tahun RM90 (harga biasa RM120).', 'pakej', 'https://flooreka-health-hub.vercel.app/promosi/pakej-51-ujian-kesihatan.webp', null, 'Poster End of Year Sales Poliklinik Flooreka: 51 ujian kesihatan hanya RM90 (harga biasa RM120), beserta senarai 12 kumpulan ujian.', null, '2026-12-31', null, true, 1, 'Promosi hujung tahun: 51 ujian kesihatan menyeluruh merangkumi kiraan darah penuh, fungsi buah pinggang dan hati, gula dalam darah, kolesterol, urin, kumpulan darah, saringan sifilis, Hepatitis B, tiroid dan faktor reumatoid pada harga RM90 (harga biasa RM120).', 'Pakej 51 ujian kesihatan | 90 | 120', false, '# Kiraan Darah Penuh – FBC (13)
Haemoglobin
Red Blood Cell Count – RBC
White Blood Cell Count – WBC
Platelet Count
Haematocrit – HCT
Mean Corpuscular Volume – MCV
Mean Corpuscular Haemoglobin – MCH
Mean Corpuscular Haemoglobin Concentration – MCHC
Red Cell Distribution Width – RDW
Neutrophils
Lymphocytes
Monocytes
Eosinophils
# FIB-4 – Fibrosis-4 Index (1)
FIB-4 Score
# Fungsi Buah Pinggang – Renal Function Test (6)
Urea
Creatinine
Estimated Glomerular Filtration Rate – eGFR
Sodium
Potassium
Chloride
# Fungsi Hati – Liver Function Test (9)
Total Protein
Albumin
Globulin
Total Bilirubin
Alkaline Phosphatase – ALP
Alanine Aminotransferase – ALT
Aspartate Aminotransferase – AST
Gamma-Glutamyl Transferase – GGT
Albumin/Globulin Ratio
# Saringan Gula dalam Darah (2)
Fasting Blood Sugar
HbA1c
# Kolesterol – Lipid Studies (5)
Total Cholesterol
HDL Cholesterol
LDL Cholesterol
Triglycerides
Total Cholesterol/HDL Ratio
# Urin – Urine FEME (8)
Urine Protein
Urine Glucose
Urine Blood
Urine pH
Specific Gravity
Urine Red Blood Cells
Urine White Blood Cells
Epithelial Cells
# Kumpulan Darah – ABO Rhesus (2)
ABO Blood Group
Rhesus D Status
# Saringan Sifilis (1)
RPR Syphilis (pengesahan TPPA jika RPR reaktif)
# Saringan Hepatitis B (2)
Hepatitis B Surface Antigen – HBsAg
Hepatitis B Surface Antibody – Anti-HBs
# Saringan Tiroid (1)
Thyroid Stimulating Hormone – TSH
# Saringan Reumatoid (1)
Rheumatoid Factor – RF', array['Pemeriksaan kesihatan asas untuk pengesanan awal risiko kesihatan.', 'Ujian gula darah berpuasa memerlukan anda berpuasa sebelum sampel diambil. Tanya klinik melalui WhatsApp mengenai persediaan sebelum datang.', 'Keputusan ujian sebaiknya dibincangkan bersama doktor untuk tafsiran dan tindakan susulan.']::text[], false, array['Diabetes mellitus | /info-kesihatan/diabetes-mellitus', 'Kolesterol tinggi | /info-kesihatan/kolesterol-tinggi', 'Penyakit buah pinggang kronik | /info-kesihatan/penyakit-buah-pinggang-kronik']::text[], array['pemeriksaan kesihatan Kajang', 'ujian darah Kajang', 'health screening Kajang', 'blood test Kajang', 'pakej ujian darah', 'medical check up Kajang', 'ujian kolesterol', 'ujian HbA1c']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('ujian-alahan', 'Ujian Alahan (Allergy Test) – 36 & 52 Alergen', 'Ujian alahan 36 alergen RM425 (harga biasa RM590) dan 52 alergen RM485 (harga biasa RM640).', 'ujian', 'https://flooreka-health-hub.vercel.app/promosi/ujian-alahan-36.webp', 'https://flooreka-health-hub.vercel.app/promosi/ujian-alahan-52.webp', 'Poster Promosi 2026 Poliklinik Flooreka: Allergic Test 1, 36 alergen, RM425 (harga asal RM590).', null, '2026-12-31', null, true, 2, 'Promosi 2026 bagi dua pakej ujian alahan: Allergic Test 1 (36 alergen) RM425 dan Allergic Test 2 (52 alergen) RM485, merangkumi alergen makanan, hama, kulat, haiwan peliharaan, serangga, pokok dan rumput serta lateks.', 'Allergic Test 1 – 36 alergen | 425 | 590
Allergic Test 2 – 52 alergen | 485 | 640', false, '# Allergic Test 1 – 36 alergen
Makanan – 19 ujian
Hama (mites) – 3 ujian
Kulat (moulds) – 6 ujian
Haiwan peliharaan – 2 ujian
Serangga – 2 ujian
Pokok & rumput – 2 ujian
Lateks – 1 ujian
# Allergic Test 2 – 52 alergen
Makanan – 29 ujian
Hama (mites) – 3 ujian
Kulat (moulds) – 5 ujian
Haiwan peliharaan – 4 ujian
Serangga – 3 ujian
Pokok & rumput – 7 ujian
Lateks – 1 ujian', array['Ujian alahan membantu mengenal pasti bahan yang mungkin mencetuskan alahan seperti makanan, hama habuk, kulat, bulu haiwan dan debunga.', 'Keputusan perlu ditafsir bersama doktor berdasarkan sejarah simptom anda.', 'Bengkak bibir atau muka, sesak nafas atau pengsan selepas terdedah kepada alergen ialah kecemasan. Hubungi 999 dengan segera.']::text[], false, array['Alahan | /info-kesihatan/alahan', 'Ekzema | /info-kesihatan/ekzema', 'Asma | /info-kesihatan/asma']::text[], array['ujian alahan Kajang', 'allergy test Kajang', 'ujian alergi', 'food allergy test', 'ujian alahan makanan', 'allergy test Bangi']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('program-pengurusan-berat-badan', 'Program Pengurusan Berat Badan', 'Penilaian dan susulan oleh doktor untuk membantu anda mengurus berat badan dengan selamat.', 'program', null, null, null, null, null, null, true, 3, 'Program pengurusan berat badan di Poliklinik Flooreka Teras Jernang, Kajang: penilaian kesihatan dan susulan oleh doktor, nasihat pemakanan dan aktiviti fizikal. Pelan rawatan ditentukan oleh doktor selepas penilaian sejarah perubatan anda.', null, false, null, array['Bermula dengan penilaian kesihatan dan sejarah perubatan oleh doktor.', 'Nasihat pemakanan seimbang dan aktiviti fizikal yang sesuai dengan keadaan anda.', 'Pelan rawatan ditentukan oleh doktor selepas penilaian, dengan susulan berkala untuk memantau kemajuan.', 'Gunakan kalkulator BMI dan lilitan pinggang di laman ini sebagai panduan awal sebelum berjumpa doktor.']::text[], false, array['Obesiti | /info-kesihatan/obesiti', 'Pemakanan sihat | /info-kesihatan/pemakanan-sihat', 'Aktiviti fizikal | /info-kesihatan/aktiviti-fizikal', 'Kalkulator BMI | /kalkulator']::text[], array['program kurus Kajang', 'pengurusan berat badan Kajang', 'weight management Kajang', 'klinik berat badan Bangi', 'turun berat badan']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('vaksin-umrah-haji', 'Vaksin Umrah & Haji – Pakej Combo', 'Meningokokal RM180, Influenza RM98, Pneumokokal RM150. Pakej combo dari RM250.', 'vaksinasi', 'https://flooreka-health-hub.vercel.app/promosi/vaksin-umrah-haji.webp', null, 'Poster Bersedia Menuju Tanah Suci Poliklinik Flooreka: harga vaksin umrah/haji dan pakej combo.', null, null, null, true, 4, 'Bersedia menuju Tanah Suci: vaksin meningokokal, influenza dan pneumokokal untuk jemaah umrah dan haji, termasuk pakej combo dari RM250.', '# Vaksin individu
Meningokokal | 180
Influenza | 98
Pneumokokal | 150
# Pakej combo
Meningokokal + Influenza | 250 | 278
Meningokokal + Pneumokokal | 315 | 330
Meningokokal + Influenza + Pneumokokal | 395 | 425', false, null, array['Dapatkan vaksin lebih awal sebelum tarikh berlepas supaya ada masa untuk perlindungan terbentuk dan sijil disediakan.', 'Semak keperluan vaksin terkini dengan agensi pelancongan atau pihak berkuasa yang berkaitan sebelum berangkat.', 'Doktor akan menilai kesesuaian setiap vaksin berdasarkan umur dan keadaan kesihatan anda.']::text[], false, array['Influenza | /info-kesihatan/influenza']::text[], array['vaksin umrah Kajang', 'vaksin haji Kajang', 'vaksin meningococcal Kajang', 'vaksin meningokokal', 'suntikan umrah', 'vaksin pneumokokal', 'vaksin umrah Bangi']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('vaksin-influenza', 'Vaksin Influenza – RM98', 'Lindungi diri daripada jangkitan influenza. Harga vaksin RM98.', 'vaksinasi', 'https://flooreka-health-hub.vercel.app/promosi/vaksin-influenza.webp', null, 'Poster Poliklinik Flooreka: vaksin influenza, hindari jangkitan influenza, harga RM98.', null, null, null, true, 5, 'Vaksin influenza di Poliklinik Flooreka Teras Jernang, Kajang pada harga RM98 untuk membantu melindungi diri daripada jangkitan influenza.', 'Vaksin influenza | 98', false, null, array['Vaksin influenza disyorkan setiap tahun kerana strain virus influenza sentiasa berubah.', 'Vaksin ini amat digalakkan bagi golongan berisiko tinggi seperti warga emas, ibu mengandung dan pesakit penyakit kronik. Bincang dengan doktor tentang kesesuaian anda.', 'Vaksin influenza tidak sama dengan suntikan tifoid yang diwajibkan bagi pengendali makanan.']::text[], false, array['Influenza | /info-kesihatan/influenza', 'Batuk dan selesema | /info-kesihatan/batuk-dan-selesema']::text[], array['vaksin influenza Kajang', 'flu vaccine Kajang', 'suntikan flu', 'vaksin selesema', 'influenza vaccine Bangi']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('ecg-elektrokardiogram', 'Pemeriksaan ECG (Elektrokardiogram) – RM50', 'Pemeriksaan jantung yang cepat, selamat dan tidak menyakitkan. RM50 (tidak termasuk konsultasi).', 'ujian', 'https://flooreka-health-hub.vercel.app/promosi/ecg-elektrokardiogram.webp', null, 'Poster Poliklinik Flooreka: pemeriksaan ECG (elektrokardiogram), harga hanya RM50, tidak termasuk konsultasi.', null, null, null, true, 6, 'ECG merekod aktiviti elektrik jantung. Pemeriksaan ini cepat, selamat dan tidak menyakitkan, serta membantu doktor menilai simptom seperti sakit dada, jantung berdebar dan sesak nafas. Harga RM50, tidak termasuk konsultasi.', 'Pemeriksaan ECG | 50', true, null, array['ECG (elektrokardiogram) merekod isyarat elektrik jantung melalui pelekat elektrod pada dada, tangan dan kaki.', 'Membantu doktor menilai simptom seperti sakit dada, jantung berdebar dan sesak nafas.', 'Sakit dada yang teruk, berpanjangan, atau disertai peluh dan sesak nafas ialah kecemasan. Hubungi 999 atau pergi ke Jabatan Kecemasan dengan segera. Jangan tunggu temu janji.']::text[], true, array['Penyakit jantung | /info-kesihatan/penyakit-jantung', 'Hipertensi | /info-kesihatan/hipertensi']::text[], array['ECG Kajang', 'ujian ECG', 'elektrokardiogram', 'pemeriksaan jantung Kajang', 'ECG murah', 'ECG Bangi']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('ultrasound-kehamilan-2d', 'Ultrasound Kehamilan (2D) – Dari RM30', 'Early scan RM30, growth/gender scan RM50 (tidak termasuk konsultasi).', 'ujian', 'https://flooreka-health-hub.vercel.app/promosi/ultrasound-kehamilan-2d.webp', null, 'Poster Poliklinik Flooreka: ultrasound kehamilan 2D, early scan RM30, growth/gender RM50, tidak termasuk konsultasi.', null, null, null, true, 7, 'Imbasan ultrasound 2D untuk ibu mengandung: memantau perkembangan bayi, menentukan usia kandungan serta memeriksa kedudukan uri (plasenta) dan air ketuban. Early scan RM30, growth/gender scan RM50.', 'Early scan | 30
Growth / gender scan | 50', true, null, array['Memantau perkembangan bayi dan menentukan usia kandungan.', 'Memeriksa kedudukan uri (plasenta) dan air ketuban.', 'Prosedur yang selamat, cepat dan tidak menyakitkan.', 'Imbasan ini melengkapkan, bukan menggantikan, pemeriksaan antenatal berkala anda.', 'Pendarahan faraj, sakit perut yang teruk atau pergerakan bayi berkurangan memerlukan rawatan segera di hospital.']::text[], false, array['Kesihatan ibu mengandung | /info-kesihatan/kesihatan-ibu-mengandung']::text[], array['ultrasound kehamilan Kajang', 'scan baby Kajang', 'scan jantina bayi', 'gender scan Kajang', 'early scan', 'ultrasound murah Bangi']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('pap-smear', 'Ujian Saringan Pap Smear – RM50', 'Saringan perubahan sel serviks untuk pengesanan awal. RM50 (tidak termasuk konsultasi doktor).', 'saringan', 'https://flooreka-health-hub.vercel.app/promosi/pap-smear.webp', null, 'Poster Poliklinik Flooreka: ujian saringan Pap smear, hanya RM50, tidak termasuk konsultasi doktor.', null, null, null, true, 8, 'Ujian saringan Pap smear untuk mengesan perubahan awal pada sel serviks (mulut rahim) dan membantu mencegah kanser serviks. Harga RM50, tidak termasuk konsultasi doktor.', 'Ujian saringan Pap smear | 50', true, null, array['Mengesan perubahan awal pada sel serviks sebelum menjadi kanser.', 'Serviks ialah bahagian bawah rahim (mulut rahim) yang menghubungkan rahim dengan faraj.', 'Saringan disyorkan secara berkala mengikut saranan doktor.']::text[], false, '{}'::text[], array['pap smear Kajang', 'saringan kanser serviks', 'pap smear murah', 'ujian pap smear Bangi', 'cervical screening Kajang']::text[], null) on conflict (slug) do nothing;
insert into public.promotions (slug, title, description, type, poster_url, poster2_url, poster_alt, start_date, end_date, whatsapp_message, active, sort, summary, prices, excludes_consultation, includes, about, emergency, related, keywords, kkliu) values ('ujian-hiv', 'Ujian Saringan HIV – RM50', 'Ketahui status anda. Keputusan cepat dan sulit. RM50 (tidak termasuk konsultasi).', 'saringan', 'https://flooreka-health-hub.vercel.app/promosi/ujian-hiv.webp', null, 'Poster Poliklinik Flooreka: ujian HIV, ketahui status anda, hanya RM50, tidak termasuk konsultasi.', null, null, null, true, 9, 'Ujian saringan HIV yang cepat, sulit dan dikendalikan secara profesional di Poliklinik Flooreka Teras Jernang, Kajang. Harga RM50, tidak termasuk konsultasi.', 'Ujian saringan HIV | 50', true, null, array['Mengesan jangkitan HIV pada peringkat awal.', 'Keputusan cepat dan dikendalikan secara sulit.', 'Keputusan saringan yang reaktif perlu disahkan dengan ujian pengesahan dan dibincangkan bersama doktor.']::text[], false, '{}'::text[], array['ujian HIV Kajang', 'HIV test Kajang', 'saringan HIV', 'ujian HIV sulit', 'HIV test Bangi']::text[], null) on conflict (slug) do nothing;
