/**
 * ============================================================================
 *  PROMOSI KLINIK (statik)
 * ============================================================================
 *  Sumber: poster rasmi yang dibekalkan oleh pihak klinik (Disember 2026).
 *  Fail poster: public/promosi/<nama>.webp (+ .jpg untuk pratonton media sosial).
 *
 *  PERATURAN:
 *  - Masukkan HANYA harga dan tawaran yang tertera pada poster rasmi klinik.
 *  - Promosi dipaparkan dari `start_date` hingga `end_date` (waktu Malaysia).
 *    Selepas tamat, ia hilang daripada senarai & sitemap; halamannya kekal
 *    dengan notis "telah tamat" dan tidak diindeks.
 *  - Ubat preskripsi (Racun Kumpulan B/C, Akta Racun 1952) TIDAK boleh
 *    diiklankan kepada orang awam (Polisi Lembaga Iklan Ubat MAB 1/2025).
 *  - Jika klinik memperoleh nombor kelulusan iklan (KKLIU), isi medan `kkliu`.
 * ============================================================================
 */
import type { Promotion } from '@/lib/types';

const NO_CONSULT = true;

export const STATIC_PROMOTIONS: Promotion[] = [
  {
    id: 'pakej-51-ujian-kesihatan',
    slug: 'pakej-51-ujian-kesihatan',
    title: 'Pakej 51 Ujian Kesihatan – RM90',
    type: 'pakej',
    active: true,
    sort: 1,
    start_date: null,
    end_date: '2026-12-31',
    description: '51 ujian kesihatan menyeluruh. Harga promo hujung tahun RM90 (harga biasa RM120).',
    summary:
      'Promosi hujung tahun: 51 ujian kesihatan menyeluruh merangkumi kiraan darah penuh, fungsi buah pinggang dan hati, gula dalam darah, kolesterol, urin, kumpulan darah, saringan sifilis, Hepatitis B, tiroid dan faktor reumatoid pada harga RM90 (harga biasa RM120).',
    priceGroups: [{ items: [{ label: 'Pakej 51 ujian kesihatan', price: 90, was: 120 }] }],
    includes: [
      { title: 'Kiraan Darah Penuh – FBC (13)', items: ['Haemoglobin', 'Red Blood Cell Count – RBC', 'White Blood Cell Count – WBC', 'Platelet Count', 'Haematocrit – HCT', 'Mean Corpuscular Volume – MCV', 'Mean Corpuscular Haemoglobin – MCH', 'Mean Corpuscular Haemoglobin Concentration – MCHC', 'Red Cell Distribution Width – RDW', 'Neutrophils', 'Lymphocytes', 'Monocytes', 'Eosinophils'] },
      { title: 'FIB-4 – Fibrosis-4 Index (1)', items: ['FIB-4 Score'] },
      { title: 'Fungsi Buah Pinggang – Renal Function Test (6)', items: ['Urea', 'Creatinine', 'Estimated Glomerular Filtration Rate – eGFR', 'Sodium', 'Potassium', 'Chloride'] },
      { title: 'Fungsi Hati – Liver Function Test (9)', items: ['Total Protein', 'Albumin', 'Globulin', 'Total Bilirubin', 'Alkaline Phosphatase – ALP', 'Alanine Aminotransferase – ALT', 'Aspartate Aminotransferase – AST', 'Gamma-Glutamyl Transferase – GGT', 'Albumin/Globulin Ratio'] },
      { title: 'Saringan Gula dalam Darah (2)', items: ['Fasting Blood Sugar', 'HbA1c'] },
      { title: 'Kolesterol – Lipid Studies (5)', items: ['Total Cholesterol', 'HDL Cholesterol', 'LDL Cholesterol', 'Triglycerides', 'Total Cholesterol/HDL Ratio'] },
      { title: 'Urin – Urine FEME (8)', items: ['Urine Protein', 'Urine Glucose', 'Urine Blood', 'Urine pH', 'Specific Gravity', 'Urine Red Blood Cells', 'Urine White Blood Cells', 'Epithelial Cells'] },
      { title: 'Kumpulan Darah – ABO Rhesus (2)', items: ['ABO Blood Group', 'Rhesus D Status'] },
      { title: 'Saringan Sifilis (1)', items: ['RPR Syphilis (pengesahan TPPA jika RPR reaktif)'] },
      { title: 'Saringan Hepatitis B (2)', items: ['Hepatitis B Surface Antigen – HBsAg', 'Hepatitis B Surface Antibody – Anti-HBs'] },
      { title: 'Saringan Tiroid (1)', items: ['Thyroid Stimulating Hormone – TSH'] },
      { title: 'Saringan Reumatoid (1)', items: ['Rheumatoid Factor – RF'] },
    ],
    about: [
      'Pemeriksaan kesihatan asas untuk pengesanan awal risiko kesihatan.',
      'Ujian gula darah berpuasa memerlukan anda berpuasa sebelum sampel diambil. Tanya klinik melalui WhatsApp mengenai persediaan sebelum datang.',
      'Keputusan ujian sebaiknya dibincangkan bersama doktor untuk tafsiran dan tindakan susulan.',
    ],
    posters: [
      { src: '/promosi/pakej-51-ujian-kesihatan.webp', jpg: '/promosi/pakej-51-ujian-kesihatan.jpg', width: 960, height: 1280, alt: 'Poster End of Year Sales Poliklinik Flooreka: 51 ujian kesihatan hanya RM90 (harga biasa RM120), beserta senarai 12 kumpulan ujian.' },
    ],
    related: [
      { href: '/info-kesihatan/diabetes-mellitus', label: 'Diabetes mellitus' },
      { href: '/info-kesihatan/kolesterol-tinggi', label: 'Kolesterol tinggi' },
      { href: '/info-kesihatan/penyakit-buah-pinggang-kronik', label: 'Penyakit buah pinggang kronik' },
    ],
    keywords: ['pemeriksaan kesihatan Kajang', 'ujian darah Kajang', 'health screening Kajang', 'blood test Kajang', 'pakej ujian darah', 'medical check up Kajang', 'ujian kolesterol', 'ujian HbA1c'],
  },
  {
    id: 'ujian-alahan',
    slug: 'ujian-alahan',
    title: 'Ujian Alahan (Allergy Test) – 36 & 52 Alergen',
    type: 'ujian',
    active: true,
    sort: 2,
    start_date: null,
    end_date: '2026-12-31',
    description: 'Ujian alahan 36 alergen RM425 (harga biasa RM590) dan 52 alergen RM485 (harga biasa RM640).',
    summary:
      'Promosi 2026 bagi dua pakej ujian alahan: Allergic Test 1 (36 alergen) RM425 dan Allergic Test 2 (52 alergen) RM485, merangkumi alergen makanan, hama, kulat, haiwan peliharaan, serangga, pokok dan rumput serta lateks.',
    priceGroups: [
      {
        items: [
          { label: 'Allergic Test 1 – 36 alergen', price: 425, was: 590 },
          { label: 'Allergic Test 2 – 52 alergen', price: 485, was: 640 },
        ],
      },
    ],
    includes: [
      { title: 'Allergic Test 1 – 36 alergen', items: ['Makanan – 19 ujian', 'Hama (mites) – 3 ujian', 'Kulat (moulds) – 6 ujian', 'Haiwan peliharaan – 2 ujian', 'Serangga – 2 ujian', 'Pokok & rumput – 2 ujian', 'Lateks – 1 ujian'] },
      { title: 'Allergic Test 2 – 52 alergen', items: ['Makanan – 29 ujian', 'Hama (mites) – 3 ujian', 'Kulat (moulds) – 5 ujian', 'Haiwan peliharaan – 4 ujian', 'Serangga – 3 ujian', 'Pokok & rumput – 7 ujian', 'Lateks – 1 ujian'] },
    ],
    about: [
      'Ujian alahan membantu mengenal pasti bahan yang mungkin mencetuskan alahan seperti makanan, hama habuk, kulat, bulu haiwan dan debunga.',
      'Keputusan perlu ditafsir bersama doktor berdasarkan sejarah simptom anda.',
      'Bengkak bibir atau muka, sesak nafas atau pengsan selepas terdedah kepada alergen ialah kecemasan. Hubungi 999 dengan segera.',
    ],
    posters: [
      { src: '/promosi/ujian-alahan-36.webp', jpg: '/promosi/ujian-alahan-36.jpg', width: 1080, height: 1528, alt: 'Poster Promosi 2026 Poliklinik Flooreka: Allergic Test 1, 36 alergen, RM425 (harga asal RM590).' },
      { src: '/promosi/ujian-alahan-52.webp', jpg: '/promosi/ujian-alahan-52.jpg', width: 1080, height: 1528, alt: 'Poster Promosi 2026 Poliklinik Flooreka: Allergic Test 2, 52 alergen, RM485 (harga asal RM640).' },
    ],
    related: [{ href: '/info-kesihatan/alahan', label: 'Alahan' }, { href: '/info-kesihatan/ekzema', label: 'Ekzema' }, { href: '/info-kesihatan/asma', label: 'Asma' }],
    keywords: ['ujian alahan Kajang', 'allergy test Kajang', 'ujian alergi', 'food allergy test', 'ujian alahan makanan', 'allergy test Bangi'],
  },
  {
    id: 'program-pengurusan-berat-badan',
    slug: 'program-pengurusan-berat-badan',
    title: 'Program Pengurusan Berat Badan',
    type: 'program',
    active: true,
    sort: 3,
    start_date: null,
    end_date: null,
    description: 'Penilaian dan susulan oleh doktor untuk membantu anda mengurus berat badan dengan selamat.',
    summary:
      'Program pengurusan berat badan di Poliklinik Flooreka Teras Jernang, Kajang: penilaian kesihatan dan susulan oleh doktor, nasihat pemakanan dan aktiviti fizikal. Pelan rawatan ditentukan oleh doktor selepas penilaian sejarah perubatan anda.',
    about: [
      'Bermula dengan penilaian kesihatan dan sejarah perubatan oleh doktor.',
      'Nasihat pemakanan seimbang dan aktiviti fizikal yang sesuai dengan keadaan anda.',
      'Pelan rawatan ditentukan oleh doktor selepas penilaian, dengan susulan berkala untuk memantau kemajuan.',
      'Gunakan kalkulator BMI dan lilitan pinggang di laman ini sebagai panduan awal sebelum berjumpa doktor.',
    ],
    related: [
      { href: '/info-kesihatan/obesiti', label: 'Obesiti' },
      { href: '/info-kesihatan/pemakanan-sihat', label: 'Pemakanan sihat' },
      { href: '/info-kesihatan/aktiviti-fizikal', label: 'Aktiviti fizikal' },
      { href: '/kalkulator', label: 'Kalkulator BMI' },
    ],
    keywords: ['program kurus Kajang', 'pengurusan berat badan Kajang', 'weight management Kajang', 'klinik berat badan Bangi', 'turun berat badan'],
  },
  {
    id: 'vaksin-umrah-haji',
    slug: 'vaksin-umrah-haji',
    title: 'Vaksin Umrah & Haji – Pakej Combo',
    type: 'vaksinasi',
    active: true,
    sort: 4,
    start_date: null,
    end_date: null,
    description: 'Meningokokal RM180, Influenza RM98, Pneumokokal RM150. Pakej combo dari RM250.',
    summary:
      'Bersedia menuju Tanah Suci: vaksin meningokokal, influenza dan pneumokokal untuk jemaah umrah dan haji, termasuk pakej combo dari RM250.',
    priceGroups: [
      {
        title: 'Vaksin individu',
        items: [
          { label: 'Meningokokal', price: 180 },
          { label: 'Influenza', price: 98 },
          { label: 'Pneumokokal', price: 150 },
        ],
      },
      {
        title: 'Pakej combo',
        items: [
          { label: 'Meningokokal + Influenza', price: 250, was: 278 },
          { label: 'Meningokokal + Pneumokokal', price: 315, was: 330 },
          { label: 'Meningokokal + Influenza + Pneumokokal', price: 395, was: 425 },
        ],
      },
    ],
    about: [
      'Dapatkan vaksin lebih awal sebelum tarikh berlepas supaya ada masa untuk perlindungan terbentuk dan sijil disediakan.',
      'Semak keperluan vaksin terkini dengan agensi pelancongan atau pihak berkuasa yang berkaitan sebelum berangkat.',
      'Doktor akan menilai kesesuaian setiap vaksin berdasarkan umur dan keadaan kesihatan anda.',
    ],
    posters: [
      { src: '/promosi/vaksin-umrah-haji.webp', jpg: '/promosi/vaksin-umrah-haji.jpg', width: 1080, height: 1183, alt: 'Poster Bersedia Menuju Tanah Suci Poliklinik Flooreka: harga vaksin umrah/haji dan pakej combo.' },
    ],
    related: [{ href: '/info-kesihatan/influenza', label: 'Influenza' }],
    keywords: ['vaksin umrah Kajang', 'vaksin haji Kajang', 'vaksin meningococcal Kajang', 'vaksin meningokokal', 'suntikan umrah', 'vaksin pneumokokal', 'vaksin umrah Bangi'],
  },
  {
    id: 'vaksin-influenza',
    slug: 'vaksin-influenza',
    title: 'Vaksin Influenza – RM98',
    type: 'vaksinasi',
    active: true,
    sort: 5,
    start_date: null,
    end_date: null,
    description: 'Lindungi diri daripada jangkitan influenza. Harga vaksin RM98.',
    summary: 'Vaksin influenza di Poliklinik Flooreka Teras Jernang, Kajang pada harga RM98 untuk membantu melindungi diri daripada jangkitan influenza.',
    priceGroups: [{ items: [{ label: 'Vaksin influenza', price: 98 }] }],
    about: [
      'Vaksin influenza disyorkan setiap tahun kerana strain virus influenza sentiasa berubah.',
      'Vaksin ini amat digalakkan bagi golongan berisiko tinggi seperti warga emas, ibu mengandung dan pesakit penyakit kronik. Bincang dengan doktor tentang kesesuaian anda.',
      'Vaksin influenza tidak sama dengan suntikan tifoid yang diwajibkan bagi pengendali makanan.',
    ],
    posters: [
      { src: '/promosi/vaksin-influenza.webp', jpg: '/promosi/vaksin-influenza.jpg', width: 1055, height: 1075, alt: 'Poster Poliklinik Flooreka: vaksin influenza, hindari jangkitan influenza, harga RM98.' },
    ],
    related: [{ href: '/info-kesihatan/influenza', label: 'Influenza' }, { href: '/info-kesihatan/batuk-dan-selesema', label: 'Batuk dan selesema' }],
    keywords: ['vaksin influenza Kajang', 'flu vaccine Kajang', 'suntikan flu', 'vaksin selesema', 'influenza vaccine Bangi'],
  },
  {
    id: 'ecg-elektrokardiogram',
    slug: 'ecg-elektrokardiogram',
    title: 'Pemeriksaan ECG (Elektrokardiogram) – RM50',
    type: 'ujian',
    active: true,
    sort: 6,
    start_date: null,
    end_date: null,
    description: 'Pemeriksaan jantung yang cepat, selamat dan tidak menyakitkan. RM50 (tidak termasuk konsultasi).',
    summary:
      'ECG merekod aktiviti elektrik jantung. Pemeriksaan ini cepat, selamat dan tidak menyakitkan, serta membantu doktor menilai simptom seperti sakit dada, jantung berdebar dan sesak nafas. Harga RM50, tidak termasuk konsultasi.',
    priceGroups: [{ items: [{ label: 'Pemeriksaan ECG', price: 50 }] }],
    excludesConsultation: NO_CONSULT,
    about: [
      'ECG (elektrokardiogram) merekod isyarat elektrik jantung melalui pelekat elektrod pada dada, tangan dan kaki.',
      'Membantu doktor menilai simptom seperti sakit dada, jantung berdebar dan sesak nafas.',
      'Sakit dada yang teruk, berpanjangan, atau disertai peluh dan sesak nafas ialah kecemasan. Hubungi 999 atau pergi ke Jabatan Kecemasan dengan segera. Jangan tunggu temu janji.',
    ],
    emergency: true,
    posters: [
      { src: '/promosi/ecg-elektrokardiogram.webp', jpg: '/promosi/ecg-elektrokardiogram.jpg', width: 1080, height: 1350, alt: 'Poster Poliklinik Flooreka: pemeriksaan ECG (elektrokardiogram), harga hanya RM50, tidak termasuk konsultasi.' },
    ],
    related: [{ href: '/info-kesihatan/penyakit-jantung', label: 'Penyakit jantung' }, { href: '/info-kesihatan/hipertensi', label: 'Hipertensi' }],
    keywords: ['ECG Kajang', 'ujian ECG', 'elektrokardiogram', 'pemeriksaan jantung Kajang', 'ECG murah', 'ECG Bangi'],
  },
  {
    id: 'ultrasound-kehamilan-2d',
    slug: 'ultrasound-kehamilan-2d',
    title: 'Ultrasound Kehamilan (2D) – Dari RM30',
    type: 'ujian',
    active: true,
    sort: 7,
    start_date: null,
    end_date: null,
    description: 'Early scan RM30, growth/gender scan RM50 (tidak termasuk konsultasi).',
    summary:
      'Imbasan ultrasound 2D untuk ibu mengandung: memantau perkembangan bayi, menentukan usia kandungan serta memeriksa kedudukan uri (plasenta) dan air ketuban. Early scan RM30, growth/gender scan RM50.',
    priceGroups: [
      {
        items: [
          { label: 'Early scan', price: 30 },
          { label: 'Growth / gender scan', price: 50 },
        ],
      },
    ],
    excludesConsultation: NO_CONSULT,
    about: [
      'Memantau perkembangan bayi dan menentukan usia kandungan.',
      'Memeriksa kedudukan uri (plasenta) dan air ketuban.',
      'Prosedur yang selamat, cepat dan tidak menyakitkan.',
      'Imbasan ini melengkapkan, bukan menggantikan, pemeriksaan antenatal berkala anda.',
      'Pendarahan faraj, sakit perut yang teruk atau pergerakan bayi berkurangan memerlukan rawatan segera di hospital.',
    ],
    posters: [
      { src: '/promosi/ultrasound-kehamilan-2d.webp', jpg: '/promosi/ultrasound-kehamilan-2d.jpg', width: 1055, height: 1491, alt: 'Poster Poliklinik Flooreka: ultrasound kehamilan 2D, early scan RM30, growth/gender RM50, tidak termasuk konsultasi.' },
    ],
    related: [{ href: '/info-kesihatan/kesihatan-ibu-mengandung', label: 'Kesihatan ibu mengandung' }],
    keywords: ['ultrasound kehamilan Kajang', 'scan baby Kajang', 'scan jantina bayi', 'gender scan Kajang', 'early scan', 'ultrasound murah Bangi'],
  },
  {
    id: 'pap-smear',
    slug: 'pap-smear',
    title: 'Ujian Saringan Pap Smear – RM50',
    type: 'saringan',
    active: true,
    sort: 8,
    start_date: null,
    end_date: null,
    description: 'Saringan perubahan sel serviks untuk pengesanan awal. RM50 (tidak termasuk konsultasi doktor).',
    summary:
      'Ujian saringan Pap smear untuk mengesan perubahan awal pada sel serviks (mulut rahim) dan membantu mencegah kanser serviks. Harga RM50, tidak termasuk konsultasi doktor.',
    priceGroups: [{ items: [{ label: 'Ujian saringan Pap smear', price: 50 }] }],
    excludesConsultation: NO_CONSULT,
    about: [
      'Mengesan perubahan awal pada sel serviks sebelum menjadi kanser.',
      'Serviks ialah bahagian bawah rahim (mulut rahim) yang menghubungkan rahim dengan faraj.',
      'Saringan disyorkan secara berkala mengikut saranan doktor.',
    ],
    posters: [
      { src: '/promosi/pap-smear.webp', jpg: '/promosi/pap-smear.jpg', width: 853, height: 1280, alt: 'Poster Poliklinik Flooreka: ujian saringan Pap smear, hanya RM50, tidak termasuk konsultasi doktor.' },
    ],
    keywords: ['pap smear Kajang', 'saringan kanser serviks', 'pap smear murah', 'ujian pap smear Bangi', 'cervical screening Kajang'],
  },
  {
    id: 'ujian-hiv',
    slug: 'ujian-hiv',
    title: 'Ujian Saringan HIV – RM50',
    type: 'saringan',
    active: true,
    sort: 9,
    start_date: null,
    end_date: null,
    description: 'Ketahui status anda. Keputusan cepat dan sulit. RM50 (tidak termasuk konsultasi).',
    summary:
      'Ujian saringan HIV yang cepat, sulit dan dikendalikan secara profesional di Poliklinik Flooreka Teras Jernang, Kajang. Harga RM50, tidak termasuk konsultasi.',
    priceGroups: [{ items: [{ label: 'Ujian saringan HIV', price: 50 }] }],
    excludesConsultation: NO_CONSULT,
    about: [
      'Mengesan jangkitan HIV pada peringkat awal.',
      'Keputusan cepat dan dikendalikan secara sulit.',
      'Keputusan saringan yang reaktif perlu disahkan dengan ujian pengesahan dan dibincangkan bersama doktor.',
    ],
    posters: [
      { src: '/promosi/ujian-hiv.webp', jpg: '/promosi/ujian-hiv.jpg', width: 853, height: 1280, alt: 'Poster Poliklinik Flooreka: ujian HIV, ketahui status anda, hanya RM50, tidak termasuk konsultasi.' },
    ],
    keywords: ['ujian HIV Kajang', 'HIV test Kajang', 'saringan HIV', 'ujian HIV sulit', 'HIV test Bangi'],
  },
];

/** Tarikh hari ini (YYYY-MM-DD) mengikut waktu Malaysia. */
export function myToday(d = new Date()) {
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
}

export function isPromoActive(p: Promotion, today = myToday()) {
  return p.active && (!p.start_date || p.start_date <= today) && (!p.end_date || p.end_date >= today);
}

export function activePromotions(today = myToday()) {
  return STATIC_PROMOTIONS.filter((p) => isPromoActive(p, today)).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

export function getStaticPromotion(slug: string) {
  return STATIC_PROMOTIONS.find((p) => p.slug === slug) || null;
}

export function fmtRM(n: number) {
  return `RM${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function allPrices(p: Promotion) {
  return (p.priceGroups || []).flatMap((g) => g.items);
}

export const PROMO_TYPE_LABEL: Record<string, string> = {
  pakej: 'Pakej pemeriksaan',
  ujian: 'Pemeriksaan & ujian',
  saringan: 'Program saringan',
  vaksinasi: 'Vaksinasi',
  program: 'Program kesihatan',
  kempen: 'Kempen kesihatan',
  waktu: 'Perubahan waktu operasi',
  cuti: 'Hebahan cuti umum',
  komuniti: 'Program komuniti',
  lain: 'Pengumuman',
};
