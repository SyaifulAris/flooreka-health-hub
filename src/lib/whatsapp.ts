import { CLINIC } from './clinic';

export const DEFAULT_WA_MESSAGE =
  'Assalamualaikum dan salam sejahtera. Saya ingin mendapatkan maklumat lanjut mengenai perkhidmatan di Poliklinik Flooreka Teras Jernang.';

export function waLink(message: string = DEFAULT_WA_MESSAGE) {
  return `https://wa.me/${CLINIC.waNumber}?text=${encodeURIComponent(message)}`;
}

const salam = 'Assalamualaikum dan salam sejahtera.';

export const WA_CATEGORIES = [
  { id: 'umum', label: 'Pertanyaan umum', labelEn: 'General enquiry', icon: 'MessageCircle', message: DEFAULT_WA_MESSAGE },
  { id: 'waktu', label: 'Waktu operasi', labelEn: 'Opening hours', icon: 'Clock', message: `${salam} Saya ingin bertanya mengenai waktu operasi Poliklinik Flooreka Teras Jernang.` },
  { id: 'pemeriksaan', label: 'Pemeriksaan kesihatan', labelEn: 'Health screening', icon: 'ClipboardCheck', message: `${salam} Saya ingin mendapatkan maklumat mengenai pemeriksaan kesihatan di Poliklinik Flooreka Teras Jernang.` },
  { id: 'vaksinasi', label: 'Vaksinasi', labelEn: 'Vaccination', icon: 'Syringe', message: `${salam} Saya ingin bertanya mengenai perkhidmatan vaksinasi di Poliklinik Flooreka Teras Jernang.` },
  { id: 'promosi', label: 'Promosi semasa', labelEn: 'Current promotions', icon: 'Tag', message: `${salam} Saya ingin mengetahui promosi semasa di Poliklinik Flooreka Teras Jernang.` },
  { id: 'temujanji', label: 'Temu janji', labelEn: 'Appointment', icon: 'CalendarCheck', message: `${salam} Saya ingin bertanya mengenai temu janji di Poliklinik Flooreka Teras Jernang.` },
] as const;

export function serviceMessage(serviceName: string) {
  return `${salam} Saya ingin bertanya mengenai perkhidmatan ${serviceName} di Poliklinik Flooreka Teras Jernang.`;
}

export function promoMessage(title: string) {
  return `${salam} Saya berminat dengan "${title}" di Poliklinik Flooreka Teras Jernang. Boleh berikan maklumat lanjut?`;
}
