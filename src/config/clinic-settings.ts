/**
 * ============================================================================
 *  TETAPAN KLINIK (tanpa backend)
 * ============================================================================
 *  Fail ini ialah sumber maklumat AWAL/STATIK. Apabila Supabase dikonfigurasi,
 *  tetapan yang dikemas kini oleh admin melalui /admin akan menggantikan nilai
 *  di sini secara automatik.
 *
 *  PERATURAN PENTING:
 *  - JANGAN isi waktu operasi, nama doktor atau perkhidmatan sebelum disahkan
 *    oleh pihak klinik. (Waktu operasi & perkhidmatan bertanda `confirmed: true`
 *    diambil daripada poster rasmi klinik, Disember 2026.)
 *  - Nilai `null` bermaksud "belum disahkan" dan laman web akan memaparkan
 *    arahan untuk menghubungi klinik.
 * ============================================================================
 */
import type { WeeklyHours, ServiceItem, DoctorItem } from '@/lib/types';

/**
 * Waktu operasi mingguan. 0 = Ahad, 1 = Isnin ... 6 = Sabtu.
 * Contoh format (JANGAN guna sebelum disahkan):
 * {
 *   1: { closed: false, sessions: [{ open: '08:00', close: '22:00' }] },
 *   0: { closed: true, sessions: [] },
 * }
 */
/** Disahkan melalui poster rasmi klinik (Disember 2026): Setiap hari, 9.00 pagi – 10.00 malam. */
const DAILY = { closed: false, sessions: [{ open: '09:00', close: '22:00' }] };
export const OPERATING_HOURS: WeeklyHours | null = { 0: DAILY, 1: DAILY, 2: DAILY, 3: DAILY, 4: DAILY, 5: DAILY, 6: DAILY };

/** Nota tambahan waktu operasi, contoh: "Tutup pada cuti umum tertentu". */
export const OPERATING_HOURS_NOTE: string | null = 'Dibuka setiap hari, 9.00 pagi – 10.00 malam. Waktu pada cuti umum mungkin berbeza; sila hubungi klinik untuk pengesahan.';

/**
 * Senarai perkhidmatan. `confirmed: true` HANYA selepas disahkan oleh pihak klinik.
 * Perkhidmatan yang belum disahkan TIDAK dipaparkan kepada umum.
 */
export const SERVICES: ServiceItem[] = [
  // ---- Disahkan melalui poster rasmi klinik (Disember 2026) ----
  { id: 'pemeriksaan-kesihatan', name: 'Pemeriksaan Kesihatan & Ujian Darah', nameEn: 'Health Screening & Blood Tests', icon: 'ClipboardCheck', description: 'Pakej ujian kesihatan menyeluruh termasuk kiraan darah penuh, fungsi buah pinggang dan hati, gula dalam darah, kolesterol, urin, Hepatitis B, tiroid dan lain-lain.', promo: 'pakej-51-ujian-kesihatan', confirmed: true },
  { id: 'vaksinasi', name: 'Vaksinasi', nameEn: 'Vaccination', icon: 'Syringe', description: 'Vaksin influenza, meningokokal dan pneumokokal, termasuk vaksin untuk jemaah umrah dan haji. Kesesuaian dinilai oleh doktor.', promo: 'vaksin-umrah-haji', confirmed: true },
  { id: 'ecg', name: 'Pemeriksaan ECG', nameEn: 'Electrocardiogram (ECG)', icon: 'Activity', description: 'Rakaman aktiviti elektrik jantung yang cepat dan tidak menyakitkan untuk membantu doktor menilai simptom jantung.', promo: 'ecg-elektrokardiogram', confirmed: true },
  { id: 'ultrasound-kehamilan', name: 'Ultrasound Kehamilan (2D)', nameEn: 'Pregnancy Ultrasound (2D)', icon: 'Baby', description: 'Early scan serta imbasan pertumbuhan dan jantina bayi untuk memantau perkembangan kandungan.', promo: 'ultrasound-kehamilan-2d', confirmed: true },
  { id: 'wanita', name: 'Saringan Kesihatan Wanita', nameEn: "Women's Health Screening", icon: 'Flower2', description: 'Ujian saringan Pap smear untuk mengesan perubahan awal sel serviks.', promo: 'pap-smear', confirmed: true },
  { id: 'saringan-hiv', name: 'Ujian Saringan HIV', nameEn: 'HIV Screening', icon: 'ShieldPlus', description: 'Ujian saringan HIV yang cepat dan dikendalikan secara sulit.', promo: 'ujian-hiv', confirmed: true },
  { id: 'ujian-alahan', name: 'Ujian Alahan', nameEn: 'Allergy Testing', icon: 'FlaskConical', description: 'Pakej ujian alahan 36 dan 52 alergen merangkumi makanan, hama, kulat, haiwan peliharaan, serangga, pokok dan rumput serta lateks.', promo: 'ujian-alahan', confirmed: true },
  { id: 'pengurusan-berat-badan', name: 'Program Pengurusan Berat Badan', nameEn: 'Weight Management Programme', icon: 'HeartPulse', description: 'Penilaian dan susulan oleh doktor untuk pengurusan berat badan, termasuk nasihat pemakanan dan aktiviti fizikal. Pilihan rawatan ditentukan oleh doktor selepas penilaian sejarah perubatan.', promo: 'program-pengurusan-berat-badan', confirmed: true },
  // ---- Belum disahkan (tidak dipaparkan kepada umum) ----
  { id: 'pesakit-luar', name: 'Rawatan Pesakit Luar', nameEn: 'Outpatient Care', icon: 'Stethoscope', description: 'Rawatan bagi penyakit lazim seperti demam, batuk, selesema dan masalah kesihatan harian.', confirmed: false },
  { id: 'penyakit-kronik', name: 'Pengurusan Penyakit Kronik', nameEn: 'Chronic Disease Care', icon: 'HeartPulse', description: 'Susulan dan pemantauan bagi penyakit seperti diabetes, darah tinggi dan kolesterol tinggi.', confirmed: false },
  { id: 'kanak-kanak', name: 'Kesihatan Kanak-kanak', nameEn: 'Child Health', icon: 'Baby', description: 'Penjagaan kesihatan kanak-kanak termasuk pemantauan tumbesaran.', confirmed: false },
  { id: 'pemeriksaan-perubatan', name: 'Pemeriksaan Perubatan', nameEn: 'Medical Examination', icon: 'FileCheck2', description: 'Pemeriksaan perubatan untuk tujuan pekerjaan, pengajian atau keperluan lain.', confirmed: false },
  { id: 'rawatan-luka', name: 'Rawatan Luka', nameEn: 'Wound Care', icon: 'Bandage', description: 'Pencucian dan pembalutan luka.', confirmed: false },
  { id: 'prosedur-kecil', name: 'Prosedur Kecil', nameEn: 'Minor Procedures', icon: 'Scissors', description: 'Prosedur kecil yang sesuai dijalankan di klinik.', confirmed: false },
];

/** Maklumat doktor – kosongkan sehingga dibekalkan dan disahkan oleh klinik. */
export const DOCTORS: DoctorItem[] = [];

/**
 * Gambar klinik (letakkan fail dalam public/images/klinik/ dan senaraikan di sini).
 * Contoh: { src: '/images/klinik/hadapan.jpg', alt: 'Bahagian hadapan Poliklinik Flooreka Teras Jernang' }
 */
export const CLINIC_PHOTOS: { src: string; alt: string }[] = [];
