import type { NewsItem, Reference } from '@/lib/types';
import { R } from './refs';

/* ============================ MITOS ATAU FAKTA ============================ */
export type Myth = { id: string; statement: string; truth: boolean; explain: string; source: Reference };

export const MYTHS: Myth[] = [
  { id: 'm1', statement: 'Antibiotik boleh merawat semua jenis selesema.', truth: false, explain: 'Kebanyakan selesema disebabkan oleh virus. Antibiotik hanya berkesan terhadap bakteria dan penggunaan yang tidak perlu menyebabkan kerintangan antibiotik.', source: R.nag },
  { id: 'm2', statement: 'Seseorang yang mempunyai darah tinggi tidak semestinya mengalami simptom.', truth: true, explain: 'Darah tinggi dikenali sebagai "pembunuh senyap" kerana kebanyakan pesakit tidak merasakan gejala. Satu-satunya cara untuk mengetahuinya ialah dengan mengukur tekanan darah.', source: R.cpgHtn },
  { id: 'm3', statement: 'Denggi boleh menjadi serius walaupun demam sudah berkurangan.', truth: true, explain: 'Fasa kritikal denggi biasanya berlaku ketika demam mula turun. Terus pantau tanda amaran seperti sakit perut, muntah berterusan dan pendarahan.', source: R.cpgDengue },
  { id: 'm4', statement: 'Pengambilan minuman manis secara berlebihan meningkatkan risiko masalah kesihatan.', truth: true, explain: 'Minuman manis meningkatkan risiko obesiti, diabetes jenis 2 dan gigi berlubang.', source: R.nutrition },
  { id: 'm5', statement: 'Vaksin menyebabkan autisme.', truth: false, explain: 'Kajian saintifik berskala besar di pelbagai negara tidak menemui sebarang hubungan antara vaksin dan autisme.', source: R.who },
  { id: 'm6', statement: 'Diabetes hanya berlaku kepada orang yang makan terlalu banyak gula.', truth: false, explain: 'Diabetes jenis 2 dipengaruhi oleh banyak faktor termasuk keturunan, berat badan, kurang aktiviti fizikal dan usia – bukan gula semata-mata.', source: R.cpgDm },
  { id: 'm7', statement: 'Orang yang kurus tidak mungkin menghidap darah tinggi atau diabetes.', truth: false, explain: 'Walaupun obesiti meningkatkan risiko, individu yang kurus juga boleh menghidap penyakit ini. Saringan berkala penting untuk semua orang dewasa.', source: R.myhealth },
  { id: 'm8', statement: 'Kanak-kanak yang demam perlu diselimut tebal supaya berpeluh dan cepat kebah.', truth: false, explain: 'Selimut tebal boleh menaikkan suhu badan. Pakaikan pakaian nipis dan lap badan dengan air suam.', source: R.myhealth },
  { id: 'm9', statement: 'Ubat gigi baik untuk disapu pada luka bakar.', truth: false, explain: 'Ubat gigi boleh memerangkap haba dan menyebabkan jangkitan. Siram luka bakar dengan air paip biasa selama 20 minit.', source: R.myhealth },
  { id: 'm10', statement: 'Sudu perlu dimasukkan ke dalam mulut orang yang sedang sawan supaya dia tidak tergigit lidah.', truth: false, explain: 'Memasukkan objek boleh mematahkan gigi atau menyekat saluran pernafasan. Alihkan objek berbahaya dan lindungi kepalanya.', source: R.myhealth },
  { id: 'm11', statement: 'Batuk berterusan lebih daripada 2 minggu perlu diperiksa untuk tuberkulosis.', truth: true, explain: 'Batuk lebih 2 minggu ialah gejala utama TB paru-paru. TB boleh disembuhkan jika dikesan dan dirawat dengan lengkap.', source: R.cpgTb },
  { id: 'm12', statement: 'Berhenti merokok selepas bertahun-tahun tidak memberi sebarang manfaat.', truth: false, explain: 'Manfaat berhenti merokok bermula dalam beberapa jam dan risiko penyakit jantung berkurangan dengan ketara dari tahun ke tahun.', source: R.cpgTobacco },
  { id: 'm13', statement: 'Senaman hanya berguna jika dilakukan lebih daripada sejam.', truth: false, explain: 'Setiap pergerakan memberi manfaat. Sesi pendek 10 minit yang dikumpulkan sepanjang hari juga membantu kesihatan.', source: R.whoPa },
  { id: 'm14', statement: 'Masalah kesihatan mental hanyalah tanda lemah semangat.', truth: false, explain: 'Masalah kesihatan mental ialah keadaan kesihatan sebenar yang dipengaruhi faktor biologi, psikologi dan sosial. Ia boleh dirawat.', source: R.who },
  { id: 'm15', statement: 'Ubat darah tinggi boleh dihentikan sendiri apabila bacaan sudah normal.', truth: false, explain: 'Bacaan normal biasanya bermaksud ubat sedang berkesan. Berhenti sendiri boleh menyebabkan tekanan darah naik semula.', source: R.cpgHtn },
  { id: 'm16', statement: 'Produk herba sentiasa selamat kerana ia semula jadi.', truth: false, explain: 'Produk herba boleh mempunyai kesan sampingan, berinteraksi dengan ubat lain, atau dicampur bahan terlarang jika tidak berdaftar.', source: R.kkm },
  { id: 'm17', statement: 'Membasuh tangan dengan sabun lebih berkesan berbanding air sahaja.', truth: true, explain: 'Sabun membantu menanggalkan kotoran dan kuman daripada kulit. Gosok sekurang-kurangnya 20 saat.', source: R.whoHand },
  { id: 'm18', statement: 'Semburan kabus (fogging) sahaja sudah cukup untuk mengawal denggi.', truth: false, explain: 'Fogging membunuh nyamuk dewasa tetapi tidak jentik-jentik. Memusnahkan tempat pembiakan ialah langkah paling penting.', source: R.cpgDengue },
  { id: 'm19', statement: 'Bayi perlu diberi air kosong selain susu ibu dalam 6 bulan pertama.', truth: false, explain: 'Susu ibu sudah mengandungi air yang mencukupi untuk bayi, termasuk dalam cuaca panas.', source: R.whoBf },
  { id: 'm20', statement: 'Influenza boleh berjangkit sebelum gejala muncul.', truth: true, explain: 'Seseorang boleh menyebarkan virus influenza kira-kira sehari sebelum gejala bermula. Amalkan kebersihan tangan dan adab batuk setiap masa.', source: R.who },
  { id: 'm21', statement: 'Mandi pada waktu malam menyebabkan "paru-paru berair".', truth: false, explain: 'Tiada bukti saintifik. Radang paru-paru disebabkan jangkitan kuman, bukan masa mandi.', source: R.myhealth },
  { id: 'm22', statement: 'Strok hanya berlaku kepada warga emas.', truth: false, explain: 'Walaupun risiko meningkat dengan usia, strok boleh berlaku pada usia muda terutamanya jika ada darah tinggi, diabetes atau merokok.', source: R.cpgStroke },
  { id: 'm23', statement: 'Gigi susu kanak-kanak tidak perlu dijaga kerana akan tanggal.', truth: false, explain: 'Gigi susu penting untuk mengunyah, bercakap dan menjadi panduan untuk gigi kekal. Gigi berlubang boleh menyebabkan sakit dan jangkitan.', source: R.myhealth },
  { id: 'm24', statement: 'Tidur yang cukup membantu sistem imun badan.', truth: true, explain: 'Kurang tidur boleh melemahkan pertahanan badan terhadap jangkitan.', source: R.myhealth },
];

/* ================================== FAQ ================================== */
export const FAQ: { q: string; a: string }[] = [
  { q: 'Apakah waktu operasi Poliklinik Flooreka Teras Jernang?', a: 'Waktu operasi terkini dipaparkan di bahagian atas laman web dan di halaman Hubungi Kami setelah ditetapkan oleh pihak klinik. Untuk pengesahan, sila hubungi klinik melalui WhatsApp atau telefon di 011-5338 8984.' },
  { q: 'Di manakah lokasi klinik?', a: 'Poliklinik Flooreka Teras Jernang terletak di No. 43 (GF), Jalan Jernang Jaya 1, Taman Jernang Jaya, 43000 Kajang, Selangor. Anda boleh menggunakan butang Google Maps atau Waze di halaman Hubungi Kami.' },
  { q: 'Bagaimanakah cara membuat pertanyaan atau temu janji?', a: 'Tekan butang WhatsApp di mana-mana halaman dan pilih jenis pertanyaan. Mesej akan disediakan secara automatik untuk dihantar kepada klinik.' },
  { q: 'Apakah yang perlu saya bawa ketika datang ke klinik?', a: 'Secara umum, bawa dokumen pengenalan diri, senarai atau bungkusan ubat yang sedang diambil, buku rekod kesihatan (contohnya buku rekod kesihatan kanak-kanak atau buku antenatal) dan keputusan ujian terdahulu jika ada.' },
  { q: 'Apakah perkhidmatan yang ditawarkan?', a: 'Senarai perkhidmatan yang telah disahkan oleh pihak klinik dipaparkan di halaman Perkhidmatan. Untuk perkhidmatan lain, sila hubungi klinik melalui WhatsApp.' },
  { q: 'Bolehkah laman web ini mendiagnosis penyakit saya?', a: 'Tidak. Maklumat di laman web ini adalah untuk pendidikan kesihatan sahaja dan tidak menggantikan pemeriksaan, diagnosis atau nasihat daripada doktor.' },
  { q: 'Apakah yang perlu dilakukan dalam kecemasan perubatan?', a: 'Hubungi 999 atau pergi terus ke Jabatan Kecemasan hospital terdekat. Jangan tunggu balasan WhatsApp klinik dalam keadaan kecemasan.' },
  { q: 'Adakah maklumat yang saya masukkan dalam kalkulator disimpan?', a: 'Tidak. Semua pengiraan dibuat dalam peranti anda dan tidak dihantar atau disimpan di pelayan.' },
  { q: 'Perlukah saya mendaftar untuk bermain permainan atau menjawab kuiz?', a: 'Tidak perlu. Semua permainan dan kuiz boleh digunakan tanpa pendaftaran. Pencapaian anda hanya disimpan dalam peranti anda sendiri.' },
  { q: 'Bolehkah saya menghantar keputusan ujian atau nombor kad pengenalan melalui laman web?', a: 'Laman web ini tidak meminta maklumat sensitif. Sila bincangkan keputusan ujian dan maklumat peribadi secara terus dengan doktor semasa lawatan ke klinik.' },
  { q: 'Bagaimanakah cara memasang Flooreka Health Hub sebagai aplikasi di telefon?', a: 'Lihat halaman Pasang Aplikasi. Di Android, pilih "Pasang aplikasi" atau "Tambah ke skrin utama" dalam Chrome. Di iPhone/iPad, tekan butang Kongsi dalam Safari dan pilih "Tambah ke Skrin Utama".' },
  { q: 'Siapakah yang menyemak maklumat kesihatan di laman web ini?', a: 'Kandungan pendidikan kesihatan disediakan berdasarkan sumber rasmi seperti KKM, MyHEALTH dan WHO, dan perlu disemak oleh doktor klinik. Status semakan dipaparkan pada setiap artikel.' },
];

/* =========================== HEBAHAN / NASIHAT =========================== */
/**
 * Nasihat kesihatan umum (bukan laporan wabak). Hebahan semasa dan data wabak
 * HANYA boleh ditambah oleh admin berdasarkan kenyataan rasmi KKM/WHO.
 */
const D = '2026-12-04';
export const STATIC_NEWS: NewsItem[] = [
  { id: 'n-denggi', category: 'Denggi', title: 'Musnahkan tempat pembiakan nyamuk Aedes setiap minggu', body: 'Luangkan sekurang-kurangnya 10 minit seminggu untuk memeriksa dan membuang air bertakung di dalam dan sekitar rumah seperti pasu bunga, bekas plastik, tayar lama dan talang atap. Dapatkan rawatan jika demam lebih daripada 2 hari.', source: R.myhealth, publishedAt: D, updatedAt: D },
  { id: 'n-influenza', category: 'Influenza', title: 'Lindungi keluarga daripada influenza', body: 'Amalkan kebersihan tangan dan adab batuk, pakai pelitup muka apabila bergejala dan duduk di rumah ketika demam. Warga emas, ibu mengandung dan pesakit kronik digalakkan berbincang dengan doktor mengenai vaksin influenza.', source: R.who, publishedAt: D, updatedAt: D },
  { id: 'n-hfmd', category: 'HFMD', title: 'Ibu bapa dan pengusaha taska: kenali gejala HFMD', body: 'Demam, ulser mulut dan ruam pada tapak tangan serta kaki ialah gejala lazim. Asingkan kanak-kanak yang sakit di rumah, bersihkan mainan secara kerap dan dapatkan rawatan segera jika anak sangat mengantuk, terkejut-kejut atau muntah berterusan.', source: R.myhealth, publishedAt: D, updatedAt: D },
  { id: 'n-haba', category: 'Cuaca panas', title: 'Cegah penyakit berkaitan haba', body: 'Minum air secukupnya, kurangkan aktiviti berat di luar antara jam 11 pagi hingga 4 petang dan pakai pakaian longgar berwarna cerah. Hubungi 999 jika seseorang keliru, berhenti berpeluh dan suhu badannya sangat tinggi.', source: R.myhealth, publishedAt: D, updatedAt: D },
  { id: 'n-makanan', category: 'Keracunan makanan', title: 'Keselamatan makanan semasa majlis dan kenduri', body: 'Pastikan makanan dimasak sepenuhnya, dihidangkan dalam tempoh yang selamat dan disimpan dengan betul. Pengendali makanan perlu membasuh tangan dan tidak menyediakan makanan ketika sakit.', source: R.who, publishedAt: D, updatedAt: D },
  { id: 'n-vaksin', category: 'Kempen vaksinasi', title: 'Semak status imunisasi anak anda', body: 'Semak Buku Rekod Kesihatan Bayi dan Kanak-kanak untuk memastikan semua imunisasi telah lengkap mengikut jadual. Jika ada dos tertinggal, dapatkan dos susulan secepat mungkin.', source: R.nip, publishedAt: D, updatedAt: D },
  { id: 'n-ncd', category: 'Penyakit tidak berjangkit', title: 'Saringan kesihatan berkala menyelamatkan nyawa', body: 'Darah tinggi, diabetes dan kolesterol tinggi selalunya tiada gejala. Jalani saringan secara berkala walaupun berasa sihat, terutamanya jika mempunyai sejarah keluarga.', source: R.myhealth, publishedAt: D, updatedAt: D },
  { id: 'n-covid', category: 'COVID-19', title: 'Lindungi golongan berisiko apabila bergejala', body: 'Jika mempunyai gejala jangkitan pernafasan, pakai pelitup muka dan kurangkan kontak dengan warga emas serta pesakit kronik. Ikuti panduan semasa yang dikeluarkan oleh KKM.', source: R.ministryNotice, publishedAt: D, updatedAt: D },
  { id: 'n-kanak', category: 'Kesihatan kanak-kanak', title: 'Keselamatan air untuk kanak-kanak', body: 'Kanak-kanak boleh lemas dengan senyap dalam air yang cetek. Sentiasa awasi mereka berhampiran kolam, sungai, pantai dan juga baldi di rumah.', source: R.who, publishedAt: D, updatedAt: D },
];
