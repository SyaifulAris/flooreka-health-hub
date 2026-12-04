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
 *    oleh pihak klinik.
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
export const OPERATING_HOURS: WeeklyHours | null = null;

/** Nota tambahan waktu operasi, contoh: "Tutup pada cuti umum tertentu". */
export const OPERATING_HOURS_NOTE: string | null = null;

/**
 * Senarai perkhidmatan. `confirmed: true` HANYA selepas disahkan oleh pihak klinik.
 * Perkhidmatan yang belum disahkan TIDAK dipaparkan kepada umum.
 */
export const SERVICES: ServiceItem[] = [
  { id: 'pesakit-luar', name: 'Rawatan Pesakit Luar', nameEn: 'Outpatient Care', icon: 'Stethoscope', description: 'Rawatan bagi penyakit lazim seperti demam, batuk, selesema dan masalah kesihatan harian.', confirmed: false },
  { id: 'pemeriksaan-kesihatan', name: 'Pemeriksaan Kesihatan', nameEn: 'Health Screening', icon: 'ClipboardCheck', description: 'Pemeriksaan kesihatan berkala untuk mengesan risiko penyakit lebih awal.', confirmed: false },
  { id: 'penyakit-kronik', name: 'Pengurusan Penyakit Kronik', nameEn: 'Chronic Disease Care', icon: 'HeartPulse', description: 'Susulan dan pemantauan bagi penyakit seperti diabetes, darah tinggi dan kolesterol tinggi.', confirmed: false },
  { id: 'vaksinasi', name: 'Vaksinasi', nameEn: 'Vaccination', icon: 'Syringe', description: 'Pemberian vaksin mengikut kelayakan dan saranan semasa.', confirmed: false },
  { id: 'kanak-kanak', name: 'Kesihatan Kanak-kanak', nameEn: 'Child Health', icon: 'Baby', description: 'Penjagaan kesihatan kanak-kanak termasuk pemantauan tumbesaran.', confirmed: false },
  { id: 'wanita', name: 'Kesihatan Wanita', nameEn: "Women's Health", icon: 'Flower2', description: 'Perkhidmatan berkaitan kesihatan wanita.', confirmed: false },
  { id: 'pemeriksaan-perubatan', name: 'Pemeriksaan Perubatan', nameEn: 'Medical Examination', icon: 'FileCheck2', description: 'Pemeriksaan perubatan untuk tujuan pekerjaan, pengajian atau keperluan lain.', confirmed: false },
  { id: 'ujian-makmal', name: 'Ujian Makmal', nameEn: 'Laboratory Tests', icon: 'FlaskConical', description: 'Ujian darah dan ujian makmal asas.', confirmed: false },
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
