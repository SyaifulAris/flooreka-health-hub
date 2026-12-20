/**
 * Teks tip Salikin – dikongsi oleh komponen dan skrip penjana suara (scripts/salikin-voice-list.ts).
 * Jika teks diubah, jana semula audio; teks tanpa audio akan guna suara peranti sebagai ganti.
 */
export type Lang = 'ms' | 'en';
export type Tips = { ms: string[]; en: string[] };
export const TIPS: { prefix: string; tips: Tips }[] = [
  { prefix: '/info-kesihatan', tips: {
    ms: ['Taip simptom atau nama penyakit dalam kotak carian – contohnya “demam” atau “darah tinggi”.', 'Maklumat di sini untuk pendidikan kesihatan. Jika anda risau tentang simptom, jumpa doktor ya.'],
    en: ['Type a symptom or condition in the search box – for example “fever” or “high blood pressure”.', 'This information is for health education. If you are worried about a symptom, please see a doctor.'] } },
  { prefix: '/kalkulator/klinikal', tips: {
    ms: ['Kalkulator ini untuk doktor dan anggota kesihatan. Masukkan umur dan berat badan kanak-kanak dahulu.', 'Amaran merah bermaksud ubat itu tidak sesuai untuk umur tersebut. Sentiasa semak dengan rujukan rasmi.'],
    en: ['These calculators are for doctors and health staff. Enter the child’s age and weight first.', 'A red warning means the medicine is not suitable for that age. Always check official references.'] } },
  { prefix: '/kalkulator', tips: {
    ms: ['Pilih kalkulator di atas. Semua pengiraan dibuat dalam peranti anda dan tidak disimpan.', 'Untuk dos ubat anak, masukkan umur DAN berat badan. Ikut label ubat atau nasihat doktor.'],
    en: ['Choose a calculator above. All calculations stay on your device and are not saved.', 'For children’s medicine doses, enter both age AND weight. Follow the medicine label or your doctor’s advice.'] } },
  { prefix: '/promosi', tips: {
    ms: ['Tekan mana-mana promosi untuk butiran, kemudian tanya terus melalui WhatsApp.'],
    en: ['Tap any promotion for details, then ask us directly on WhatsApp.'] } },
  { prefix: '/perkhidmatan', tips: {
    ms: ['Ini perkhidmatan klinik kami. Ada soalan? Tekan butang WhatsApp hijau di kanan bawah.'],
    en: ['These are our clinic services. Questions? Tap the green WhatsApp button at the bottom right.'] } },
  { prefix: '/permainan', tips: {
    ms: ['Jom main sambil belajar! Sesuai untuk adik-adik semasa menunggu giliran. 🎮'],
    en: ['Let’s play and learn! Great for kids while waiting for their turn. 🎮'] } },
  { prefix: '/kuiz', tips: {
    ms: ['Uji pengetahuan kesihatan anda – cuba cabaran harian juga! 🧠'],
    en: ['Test your health knowledge – try the daily challenge too! 🧠'] } },
  { prefix: '/hebahan', tips: {
    ms: ['Hebahan dan nasihat kesihatan terkini berdasarkan sumber rasmi ada di sini.'],
    en: ['Latest health advisories based on official sources are here.'] } },
  { prefix: '/tip-harian', tips: {
    ms: ['Satu tip kesihatan setiap hari – kongsikan dengan keluarga anda!'],
    en: ['One health tip every day – share it with your family!'] } },
  { prefix: '/hubungi', tips: {
    ms: ['Tekan “Arah” untuk navigasi ke klinik. Kecemasan? Terus hubungi 999.'],
    en: ['Tap “Directions” to navigate to the clinic. Emergency? Call 999 immediately.'] } },
  { prefix: '/pasang-aplikasi', tips: {
    ms: ['Ikut langkah untuk telefon anda – nanti saya ada terus di skrin utama anda! 📲'],
    en: ['Follow the steps for your phone – then I’ll be right on your home screen! 📲'] } },
  { prefix: '/soalan-lazim', tips: {
    ms: ['Jawapan kepada soalan lazim pesakit ada di sini. Tak jumpa? Tanya kami di WhatsApp.'],
    en: ['Answers to common patient questions are here. Can’t find yours? Ask us on WhatsApp.'] } },
];
export const HOME: Tips = {
  ms: ['Saya Salikin 👋 Selamat datang ke Flooreka Health Hub! Nak cari info kesihatan, semak promosi atau hubungi klinik? Pilih di bawah.', 'Pasang laman ini sebagai aplikasi supaya senang buka lain kali – tekan “Pasang Aplikasi”.'],
  en: ['I’m Salikin 👋 Welcome to Flooreka Health Hub! Looking for health info, promotions or our contact? Pick one below.', 'Install this site as an app for quick access next time – tap “Install App”.'],
};
export const OTHER: Tips = { ms: ['Perlukan bantuan? Pilih destinasi di bawah.'], en: ['Need help? Pick a destination below.'] };


export const GREETINGS: Record<Lang, string[]> = {
  ms: ['Selamat pagi!', 'Selamat tengah hari!', 'Selamat petang!', 'Selamat malam!'],
  en: ['Good morning!', 'Good afternoon!', 'Good evening!'],
};
export function greeting(lang: Lang, d = new Date()) {
  const h = d.getHours();
  if (lang === 'en') return GREETINGS.en[h < 12 ? 0 : h < 19 ? 1 : 2];
  return GREETINGS.ms[h < 12 ? 0 : h < 14 ? 1 : h < 19 ? 2 : 3];
}
export function tipsFor(path: string, lang: Lang): string[] {
  const set = path === '/' ? HOME : TIPS.find((t) => path.startsWith(t.prefix))?.tips ?? OTHER;
  return set[lang];
}
/** Segmen yang dituturkan untuk tip ke-i (sapaan + tip pertama di laman utama). */
export function segmentsFor(path: string, lang: Lang, i: number, d = new Date()): string[] {
  const tips = tipsFor(path, lang);
  const tip = tips[i % tips.length];
  return i === 0 && path === '/' ? [greeting(lang, d), tip] : [tip];
}
/** Kunci fail audio: FNV-1a 32-bit bagi teks paparan. */
export function textKey(t: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
const ACRONYMS = new Set(['KKM', 'NPRA', 'MPP', 'BMI', 'ECG', 'HIV']);
/** Teks untuk enjin suara: emoji jadi jeda, huruf besar penuh dibaca biasa, petikan dibuang, 999 dieja. */
export function speechText(t: string, lang: Lang): string {
  return t
    .replace(/\s*[\p{Extended_Pictographic}\uFE0F\u200D]+\s*(?=\p{Lu})/gu, '. ')
    .replace(/\s*[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, ', ')
    .replace(/\b[A-Z]{3,}\b/g, (w) => (ACRONYMS.has(w) ? w : w.toLowerCase()))
    .replace(/999/g, lang === 'en' ? 'nine, nine, nine' : 'sembilan, sembilan, sembilan')
    .replace(/[“”"]/g, '')
    .replace(/\s[–-]\s/g, ', ')
    .replace(/([.!?])\s*,/g, '$1')
    .replace(/,\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}
