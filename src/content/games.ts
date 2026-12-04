/* =========================== SENARAI PERMAINAN =========================== */
export const GAMES = [
  { slug: 'dam-ular', title: 'Dam Ular Kesihatan', subtitle: 'Flooreka Healthy Adventure', desc: 'Naik tangga amalan sihat, elak ular tabiat berisiko! 1–2 pemain atau lawan komputer.', emoji: '🎲', color: 'from-emerald-400 to-teal-500', age: '5+' },
  { slug: 'padan-memori', title: 'Health Memory Match', subtitle: 'Padankan kad', desc: 'Padankan kad organ badan, buah dan sayur, kebersihan, peralatan perubatan dan aktiviti fizikal.', emoji: '🧠', color: 'from-violet-400 to-fuchsia-500', age: '4+' },
  { slug: 'tangkap-aedes', title: 'Tangkap Aedes', subtitle: 'Misi cari & musnah', desc: 'Kenal pasti tempat pembiakan nyamuk Aedes di halaman, bilik air, dapur dan taman permainan.', emoji: '🦟', color: 'from-amber-400 to-orange-500', age: '6+' },
  { slug: 'pinggan-sihat', title: 'Pinggan Sihat Malaysia', subtitle: 'Suku-Suku-Separuh', desc: 'Seret makanan ke bahagian pinggan yang betul dan belajar pemakanan seimbang.', emoji: '🍽️', color: 'from-lime-400 to-green-500', age: '5+' },
  { slug: 'mitos-atau-fakta', title: 'Health Myth Buster', subtitle: 'Mitos atau Fakta?', desc: 'Uji pengetahuan anda tentang mitos kesihatan yang biasa didengar dalam masyarakat.', emoji: '🕵️', color: 'from-sky-400 to-indigo-500', age: '8+' },
  { slug: 'basuh-tangan', title: 'Handwashing Challenge', subtitle: '7 langkah mencuci tangan', desc: 'Susun langkah mencuci tangan dengan betul secepat mungkin.', emoji: '🧼', color: 'from-cyan-400 to-blue-500', age: '4+' },
  { slug: 'teka-kata', title: 'Health Word Puzzle', subtitle: 'Cari kata • Silang kata • Susun • Teka', desc: 'Empat permainan perkataan bertema pemakanan, kebersihan, penyakit lazim dan gaya hidup sihat.', emoji: '🔤', color: 'from-rose-400 to-pink-500', age: '7+' },
] as const;

/* ============================ DAM ULAR KESIHATAN ============================ */
export const LADDERS: { from: number; to: number; label: string; emoji: string }[] = [
  { from: 4, to: 25, label: 'Membasuh tangan dengan sabun', emoji: '🧼' },
  { from: 13, to: 46, label: 'Bersenam secara berkala', emoji: '🏃' },
  { from: 33, to: 49, label: 'Mendapatkan vaksinasi yang disarankan', emoji: '💉' },
  { from: 42, to: 63, label: 'Mengamalkan pemakanan seimbang', emoji: '🥗' },
  { from: 50, to: 69, label: 'Menghapuskan tempat pembiakan nyamuk', emoji: '🦟' },
  { from: 62, to: 81, label: 'Mendapatkan tidur yang mencukupi', emoji: '😴' },
  { from: 74, to: 92, label: 'Minum air kosong secukupnya', emoji: '💧' },
];

export const SNAKES: { from: number; to: number; label: string; emoji: string }[] = [
  { from: 27, to: 5, label: 'Merokok', emoji: '🚬' },
  { from: 40, to: 3, label: 'Mengambil minuman manis secara berlebihan', emoji: '🥤' },
  { from: 43, to: 18, label: 'Tidak membasuh tangan', emoji: '🦠' },
  { from: 54, to: 31, label: 'Membiarkan air bertakung', emoji: '🪣' },
  { from: 66, to: 45, label: 'Menggunakan antibiotik tanpa nasihat profesional kesihatan', emoji: '💊' },
  { from: 76, to: 58, label: 'Bermain gajet sehingga lewat malam', emoji: '📱' },
  { from: 89, to: 53, label: 'Kerap makan makanan segera', emoji: '🍟' },
  { from: 99, to: 41, label: 'Berhenti ubat tanpa nasihat doktor', emoji: '⛔' },
];

export const QUESTION_SQUARES = [8, 15, 21, 30, 37, 48, 57, 64, 71, 79, 85, 95];

export const KID_QUESTIONS: { q: string; options: string[]; answer: number; explain: string }[] = [
  { q: 'Berapa lama kita perlu menggosok tangan dengan sabun?', options: ['5 saat', '20 saat', '2 saat'], answer: 1, explain: 'Gosok sekurang-kurangnya 20 saat – kira-kira tempoh menyanyikan lagu "Selamat Hari Jadi" dua kali.' },
  { q: 'Minuman manakah paling sihat?', options: ['Air kosong', 'Air bergas', 'Air sirap'], answer: 0, explain: 'Air kosong menghilangkan dahaga tanpa gula.' },
  { q: 'Nyamuk Aedes membiak di dalam...', options: ['Air bertakung', 'Tanah kering', 'Pasir pantai'], answer: 0, explain: 'Buang air bertakung dalam bekas untuk menghalang nyamuk Aedes membiak.' },
  { q: 'Bilakah kita perlu memberus gigi?', options: ['Seminggu sekali', 'Pagi dan malam sebelum tidur', 'Bila sakit gigi'], answer: 1, explain: 'Berus gigi 2 kali sehari dengan ubat gigi berfluorida.' },
  { q: 'Apakah yang perlu dilakukan ketika bersin?', options: ['Bersin ke arah kawan', 'Tutup dengan tisu atau lengan', 'Tidak perlu buat apa-apa'], answer: 1, explain: 'Menutup mulut dan hidung menghalang kuman tersebar kepada orang lain.' },
  { q: 'Separuh pinggan sihat diisi dengan...', options: ['Nasi', 'Sayur dan buah', 'Kuih'], answer: 1, explain: 'Pinggan Sihat Malaysia: separuh sayur dan buah, suku protein, suku karbohidrat.' },
  { q: 'Berapa jam tidur yang diperlukan kanak-kanak sekolah?', options: ['4–5 jam', '9–12 jam', '15–16 jam'], answer: 1, explain: 'Kanak-kanak usia sekolah memerlukan 9–12 jam tidur untuk membesar dengan sihat.' },
  { q: 'Apakah nombor kecemasan di Malaysia?', options: ['999', '123', '555'], answer: 0, explain: 'Hubungi 999 untuk ambulans, polis atau bomba.' },
  { q: 'Mengapakah kita perlu divaksin?', options: ['Supaya kebal daripada penyakit berbahaya', 'Supaya cepat tinggi', 'Supaya tidak perlu mandi'], answer: 0, explain: 'Vaksin melatih badan melawan kuman tertentu.' },
  { q: 'Antibiotik boleh merawat selesema yang disebabkan oleh virus.', options: ['Betul', 'Salah'], answer: 1, explain: 'Antibiotik hanya membunuh bakteria, bukan virus.' },
  { q: 'Berapa lama kanak-kanak perlu aktif bergerak setiap hari?', options: ['60 minit', '5 minit', 'Tidak perlu'], answer: 0, explain: 'Bermain dan bergerak 60 minit sehari menjadikan badan kuat dan cergas.' },
  { q: 'Makanan manakah kaya dengan protein?', options: ['Ikan', 'Gula-gula', 'Keropok'], answer: 0, explain: 'Ikan, ayam, telur, tauhu dan kekacang ialah sumber protein.' },
  { q: 'Apakah yang perlu dilakukan dengan baldi kosong di luar rumah?', options: ['Biarkan terbuka', 'Terbalikkan atau tutup', 'Isi dengan air'], answer: 1, explain: 'Baldi yang diterbalikkan tidak boleh menakung air hujan.' },
  { q: 'Asap rokok berbahaya kepada...', options: ['Perokok sahaja', 'Semua orang di sekeliling', 'Tiada sesiapa'], answer: 1, explain: 'Asap rokok terpakai membahayakan kanak-kanak dan keluarga.' },
  { q: 'Bila tangan perlu dibasuh?', options: ['Sebelum makan', 'Selepas ke tandas', 'Kedua-duanya'], answer: 2, explain: 'Basuh tangan sebelum makan dan selepas ke tandas untuk mencegah jangkitan.' },
];

export const HEALTH_FACTS = [
  'Jantung anda berdegup kira-kira 100,000 kali sehari!',
  'Ketawa membantu mengurangkan tekanan.',
  'Tulang paha ialah tulang paling panjang dalam badan manusia.',
  'Badan orang dewasa mempunyai 206 tulang.',
  'Kulit ialah organ paling besar dalam badan.',
  'Seekor nyamuk Aedes betina boleh bertelur dalam air sebanyak satu penutup botol.',
  'Tidur membantu otak menyimpan perkara yang dipelajari.',
];

/* ============================== MEMORY MATCH ============================== */
export const MEMORY_THEMES: { id: string; name: string; items: { e: string; n: string }[] }[] = [
  { id: 'organ', name: 'Organ Badan', items: [
    { e: '🫀', n: 'Jantung' }, { e: '🫁', n: 'Paru-paru' }, { e: '🧠', n: 'Otak' }, { e: '🦷', n: 'Gigi' }, { e: '👁️', n: 'Mata' }, { e: '👂', n: 'Telinga' },
    { e: '🦴', n: 'Tulang' }, { e: '👃', n: 'Hidung' }, { e: '👅', n: 'Lidah' }, { e: '💪', n: 'Otot' }, { e: '🩸', n: 'Darah' }, { e: '🦶', n: 'Kaki' } ] },
  { id: 'buah', name: 'Buah & Sayur', items: [
    { e: '🍎', n: 'Epal' }, { e: '🍌', n: 'Pisang' }, { e: '🥕', n: 'Lobak merah' }, { e: '🥦', n: 'Brokoli' }, { e: '🍉', n: 'Tembikai' }, { e: '🍍', n: 'Nanas' },
    { e: '🥒', n: 'Timun' }, { e: '🍅', n: 'Tomato' }, { e: '🌽', n: 'Jagung' }, { e: '🍇', n: 'Anggur' }, { e: '🥭', n: 'Mangga' }, { e: '🍆', n: 'Terung' } ] },
  { id: 'bersih', name: 'Amalan Kebersihan', items: [
    { e: '🧼', n: 'Sabun' }, { e: '🪥', n: 'Berus gigi' }, { e: '🚿', n: 'Mandi' }, { e: '🧻', n: 'Tisu' }, { e: '😷', n: 'Pelitup muka' }, { e: '🧴', n: 'Pembersih tangan' },
    { e: '🗑️', n: 'Tong sampah' }, { e: '✂️', n: 'Potong kuku' }, { e: '🧹', n: 'Penyapu' }, { e: '🧺', n: 'Basuh baju' }, { e: '🚽', n: 'Tandas bersih' }, { e: '💧', n: 'Air bersih' } ] },
  { id: 'alat', name: 'Peralatan Perubatan', items: [
    { e: '🩺', n: 'Stetoskop' }, { e: '💉', n: 'Picagari' }, { e: '🌡️', n: 'Termometer' }, { e: '🩹', n: 'Plaster' }, { e: '💊', n: 'Ubat' }, { e: '🩼', n: 'Tongkat ketiak' },
    { e: '🦽', n: 'Kerusi roda' }, { e: '🩻', n: 'X-ray' }, { e: '🔬', n: 'Mikroskop' }, { e: '🧪', n: 'Tabung uji' }, { e: '🚑', n: 'Ambulans' }, { e: '🏥', n: 'Hospital' } ] },
  { id: 'aktif', name: 'Aktiviti Fizikal', items: [
    { e: '🏃', n: 'Berlari' }, { e: '🚴', n: 'Berbasikal' }, { e: '🏊', n: 'Berenang' }, { e: '⚽', n: 'Bola sepak' }, { e: '🏸', n: 'Badminton' }, { e: '🧘', n: 'Yoga' },
    { e: '🤸', n: 'Gimnastik' }, { e: '🚶', n: 'Berjalan' }, { e: '🏀', n: 'Bola keranjang' }, { e: '🏓', n: 'Ping pong' }, { e: '💃', n: 'Menari' }, { e: '🥾', n: 'Mendaki' } ] },
];

/* ============================== PINGGAN SIHAT ============================== */
export type PlateZone = 'karbo' | 'protein' | 'sayur' | 'hadkan';
export const PLATE_FOODS: { id: string; e: string; n: string; zone: PlateZone }[] = [
  { id: 'nasi', e: '🍚', n: 'Nasi perang', zone: 'karbo' },
  { id: 'roti', e: '🍞', n: 'Roti mil penuh', zone: 'karbo' },
  { id: 'ubi', e: '🍠', n: 'Ubi keledek', zone: 'karbo' },
  { id: 'oat', e: '🥣', n: 'Oat', zone: 'karbo' },
  { id: 'ikan', e: '🐟', n: 'Ikan', zone: 'protein' },
  { id: 'ayam', e: '🍗', n: 'Ayam (tanpa kulit)', zone: 'protein' },
  { id: 'telur', e: '🥚', n: 'Telur', zone: 'protein' },
  { id: 'dhal', e: '🍲', n: 'Dhal / kekacang', zone: 'protein' },
  { id: 'brokoli', e: '🥦', n: 'Brokoli', zone: 'sayur' },
  { id: 'sawi', e: '🥬', n: 'Sawi', zone: 'sayur' },
  { id: 'lobak', e: '🥕', n: 'Lobak merah', zone: 'sayur' },
  { id: 'timun', e: '🥒', n: 'Timun', zone: 'sayur' },
  { id: 'tembikai', e: '🍉', n: 'Tembikai', zone: 'sayur' },
  { id: 'pisang', e: '🍌', n: 'Pisang', zone: 'sayur' },
  { id: 'donut', e: '🍩', n: 'Donut', zone: 'hadkan' },
  { id: 'goreng', e: '🍟', n: 'Kentang goreng', zone: 'hadkan' },
  { id: 'airmanis', e: '🥤', n: 'Air manis bergas', zone: 'hadkan' },
  { id: 'gula', e: '🍬', n: 'Gula-gula', zone: 'hadkan' },
];

export const PLATE_ZONES: Record<PlateZone, { name: string; hint: string; color: string }> = {
  karbo: { name: 'Suku: Karbohidrat', hint: 'Utamakan bijirin penuh', color: '#f59e0b' },
  protein: { name: 'Suku: Protein', hint: 'Ikan, ayam, telur, kekacang', color: '#ef4444' },
  sayur: { name: 'Separuh: Sayur & Buah', hint: 'Pelbagai warna', color: '#22c55e' },
  hadkan: { name: 'Hadkan', hint: 'Tinggi gula, garam atau lemak', color: '#64748b' },
};

/* ============================== BASUH TANGAN ============================== */
export const HANDWASH_STEPS: { id: string; title: string; desc: string; zone: string }[] = [
  { id: 'h0', title: 'Basahkan tangan & ambil sabun', desc: 'Basahkan tangan dengan air bersih dan ambil sabun secukupnya.', zone: 'all' },
  { id: 'h1', title: 'Gosok tapak tangan', desc: 'Gosok kedua-dua tapak tangan bersama-sama.', zone: 'palm' },
  { id: 'h2', title: 'Gosok belakang tangan', desc: 'Tapak tangan kanan di atas belakang tangan kiri dengan jari bersilang, kemudian sebaliknya.', zone: 'back' },
  { id: 'h3', title: 'Gosok celah jari', desc: 'Tapak bertemu tapak dengan jari bersilang.', zone: 'gaps' },
  { id: 'h4', title: 'Gosok belakang jari', desc: 'Kuncikan jari dan gosok belakang jari pada tapak tangan bertentangan.', zone: 'knuckles' },
  { id: 'h5', title: 'Gosok ibu jari', desc: 'Genggam ibu jari dan gosok secara memusing.', zone: 'thumb' },
  { id: 'h6', title: 'Gosok hujung jari', desc: 'Gosok hujung jari pada tapak tangan bertentangan secara memusing.', zone: 'tips' },
  { id: 'h7', title: 'Gosok pergelangan tangan', desc: 'Genggam dan gosok pergelangan tangan secara memusing.', zone: 'wrist' },
  { id: 'h8', title: 'Bilas & keringkan', desc: 'Bilas dengan air bersih dan keringkan dengan tuala bersih atau tisu.', zone: 'all' },
];

/* ============================== WORD PUZZLE ============================== */
export const WORD_THEMES: { id: string; name: string; words: { w: string; clue: string }[] }[] = [
  { id: 'pemakanan', name: 'Pemakanan', words: [
    { w: 'SAYUR', clue: 'Patut mengisi separuh pinggan bersama buah' },
    { w: 'PROTEIN', clue: 'Zat dalam ikan, ayam dan telur untuk membina badan' },
    { w: 'SERAT', clue: 'Membantu penghadaman dan mencegah sembelit' },
    { w: 'KALSIUM', clue: 'Mineral untuk tulang dan gigi yang kuat' },
    { w: 'VITAMIN', clue: 'Zat kecil yang penting, contohnya C dan D' },
    { w: 'IKAN', clue: 'Sumber protein yang baik, makan 2 kali seminggu' },
    { w: 'SUSU', clue: 'Minuman kaya kalsium' },
    { w: 'BUAH', clue: 'Pisang, betik dan tembikai ialah contohnya' },
  ] },
  { id: 'kebersihan', name: 'Kebersihan', words: [
    { w: 'SABUN', clue: 'Digunakan bersama air untuk membasuh tangan' },
    { w: 'TANGAN', clue: 'Perlu dibasuh sebelum makan' },
    { w: 'KUMAN', clue: 'Makhluk seni yang boleh menyebabkan penyakit' },
    { w: 'TUALA', clue: 'Untuk mengeringkan badan – jangan dikongsi' },
    { w: 'MANDI', clue: 'Membersihkan seluruh badan setiap hari' },
    { w: 'GIGI', clue: 'Diberus dua kali sehari' },
    { w: 'KUKU', clue: 'Perlu dipotong pendek dan bersih' },
    { w: 'TISU', clue: 'Gunakan untuk menutup mulut ketika bersin' },
  ] },
  { id: 'penyakit', name: 'Penyakit Lazim', words: [
    { w: 'DEMAM', clue: 'Suhu badan 38°C atau lebih' },
    { w: 'BATUK', clue: 'Lebih 2 minggu perlu diperiksa' },
    { w: 'DENGGI', clue: 'Disebarkan oleh nyamuk Aedes' },
    { w: 'ASMA', clue: 'Juga dikenali sebagai lelah' },
    { w: 'SELESEMA', clue: 'Hidung berair dan bersin akibat virus' },
    { w: 'ALAHAN', clue: 'Tindak balas berlebihan sistem imun' },
    { w: 'MIGRAIN', clue: 'Sakit kepala berdenyut yang berulang' },
    { w: 'GOUT', clue: 'Sakit sendi akibat asid urik' },
  ] },
  { id: 'gaya-hidup', name: 'Gaya Hidup Sihat', words: [
    { w: 'SENAMAN', clue: 'Lakukan 150 minit seminggu' },
    { w: 'TIDUR', clue: 'Dewasa perlukan 7–9 jam setiap malam' },
    { w: 'BERJALAN', clue: 'Aktiviti fizikal paling mudah' },
    { w: 'AKTIF', clue: 'Lawan kepada duduk terlalu lama' },
    { w: 'REHAT', clue: 'Badan perlukannya selepas penat' },
    { w: 'SENYUM', clue: 'Ekspresi gembira yang menceriakan' },
    { w: 'BASIKAL', clue: 'Kenderaan dua roda untuk bersenam' },
    { w: 'AIR', clue: 'Minuman terbaik untuk badan' },
  ] },
];
