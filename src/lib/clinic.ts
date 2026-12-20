import type { WeeklyHours } from './types';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://flooreka-health-hub.vercel.app').replace(/\/$/, '');

export const CLINIC = {
  name: 'Poliklinik Flooreka Teras Jernang',
  shortName: 'Flooreka Teras Jernang',
  platform: 'Flooreka Health Hub',
  tagline: 'Kesihatan Anda, Keutamaan Kami.',
  taglineEn: 'Your Health, Our Priority.',
  address: {
    street: 'No. 43 (GF), Jalan Jernang Jaya 1',
    area: 'Taman Jernang Jaya',
    postcode: '43000',
    city: 'Kajang',
    state: 'Selangor',
    country: 'Malaysia',
    countryCode: 'MY',
  },
  phoneDisplay: '011-5338 8984',
  phoneIntl: '+601153388984',
  waNumber: '601153388984',
  timezone: 'Asia/Kuala_Lumpur',
} as const;

export const FULL_ADDRESS = `${CLINIC.address.street}, ${CLINIC.address.area}, ${CLINIC.address.postcode} ${CLINIC.address.city}, ${CLINIC.address.state}, ${CLINIC.address.country}`;

export const GEO = (() => {
  const lat = parseFloat(process.env.NEXT_PUBLIC_CLINIC_LAT || '');
  const lng = parseFloat(process.env.NEXT_PUBLIC_CLINIC_LNG || '');
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
})();

/**
 * Profil Perniagaan Google klinik ("Poliklinik Flooreka • Teras Jernang").
 * Place ID disahkan Disember 2026 (alamat sepadan: No 43 GF, Jalan Jernang Jaya 1).
 * Boleh diganti melalui NEXT_PUBLIC_GOOGLE_PLACE_ID jika profil berubah.
 */
export const GOOGLE_PLACE_ID = (process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID || 'ChIJk6ZrnN_JzTERUbcSPnsZQvE').trim();
export const GOOGLE_CID = (process.env.NEXT_PUBLIC_GOOGLE_CID || '17384485528716621649').trim();
export const GOOGLE_LINKS = {
  /** Terus buka kotak "Tulis ulasan" (perlu log masuk akaun Google). */
  writeReview: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(GOOGLE_PLACE_ID)}`,
  /** Senarai ulasan sedia ada. */
  reviews: `https://search.google.com/local/reviews?placeid=${encodeURIComponent(GOOGLE_PLACE_ID)}`,
  /** Profil klinik di Google Maps. */
  profile: GOOGLE_CID ? `https://maps.google.com/?cid=${GOOGLE_CID}` : `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(GOOGLE_PLACE_ID)}`,
};

const mapQuery = GEO ? `${GEO.lat},${GEO.lng}` : `${CLINIC.name}, ${FULL_ADDRESS}`;
const placeParam = (key: string) => (GOOGLE_PLACE_ID ? `&${key}=${encodeURIComponent(GOOGLE_PLACE_ID)}` : '');
export const MAP_LINKS = {
  embed: `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`,
  view: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}${placeParam('query_place_id')}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}${placeParam('destination_place_id')}`,
  waze: GEO
    ? `https://waze.com/ul?ll=${GEO.lat},${GEO.lng}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(FULL_ADDRESS)}&navigate=yes`,
};

/** Akaun media sosial rasmi klinik (disahkan pemilik laman, Disember 2026). Boleh diganti melalui NEXT_PUBLIC_CLINIC_SOCIAL_LINKS (dipisah koma). */
const DEFAULT_SOCIAL_LINKS = [
  'https://www.facebook.com/p/Poliklinik-Flooreka-TJ-Bangi-61572656283250/',
  'https://www.youtube.com/@PoliklinikFloorekaTerasJEr',
];
export const SOCIAL_LINKS = (process.env.NEXT_PUBLIC_CLINIC_SOCIAL_LINKS?.trim() ? process.env.NEXT_PUBLIC_CLINIC_SOCIAL_LINKS.split(',') : DEFAULT_SOCIAL_LINKS)
  .map((s) => s.trim())
  .filter((s) => /^https:\/\//.test(s));

export function socialLabel(url: string): { name: 'Facebook' | 'YouTube' | 'Instagram' | 'TikTok' | 'Pautan'; label: string } {
  const h = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  if (h.endsWith('facebook.com')) return { name: 'Facebook', label: 'Facebook Poliklinik Flooreka' };
  if (h.endsWith('youtube.com')) return { name: 'YouTube', label: 'YouTube Poliklinik Flooreka' };
  if (h.endsWith('instagram.com')) return { name: 'Instagram', label: 'Instagram Poliklinik Flooreka' };
  if (h.endsWith('tiktok.com')) return { name: 'TikTok', label: 'TikTok Poliklinik Flooreka' };
  return { name: 'Pautan', label: h || 'Pautan' };
}

export const DAY_NAMES_MS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
export const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Masa semasa di Malaysia tanpa mengira zon waktu peranti. */
export function malaysiaNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: CLINIC.timezone,
    weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '0';
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const hour = parseInt(get('hour'), 10) % 24;
  return {
    day: wd, hour, minute: parseInt(get('minute'), 10), second: parseInt(get('second'), 10),
    year: parseInt(get('year'), 10), month: parseInt(get('month'), 10), date: parseInt(get('day'), 10),
  };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

export type OpenStatus = { state: 'open' | 'closed' | 'unknown'; label: string; labelEn: string; detail?: string; detailEn?: string };

/** Ringkasan neutral (tanpa masa semasa) untuk HTML awal sebelum jam pelayar tersedia. */
export function summarizeHours(hours: WeeklyHours | null | undefined): OpenStatus {
  if (!hours || Object.keys(hours).length === 0) return computeOpenStatus(null);
  const days = [0, 1, 2, 3, 4, 5, 6].map((d) => hours[d as 0]);
  const sig = (h: (typeof days)[number]) => (!h || h.closed ? 'x' : h.sessions.map((s) => `${s.open}-${s.close}`).join(','));
  const first = days[0];
  if (first && !first.closed && first.sessions.length === 1 && days.every((h) => sig(h) === sig(first))) {
    const { open, close } = first.sessions[0];
    return { state: 'unknown', label: 'Dibuka setiap hari', labelEn: 'Open daily', detail: `${open} – ${close}`, detailEn: `${open} – ${close}` };
  }
  return { state: 'unknown', label: 'Lihat waktu operasi', labelEn: 'See opening hours' };
}

export function computeOpenStatus(hours: WeeklyHours | null | undefined, date = new Date()): OpenStatus {
  if (!hours || Object.keys(hours).length === 0) {
    return { state: 'unknown', label: 'Hubungi untuk waktu operasi', labelEn: 'Contact us for opening hours' };
  }
  const now = malaysiaNow(date);
  const mins = now.hour * 60 + now.minute;
  const today = hours[now.day as 0];
  if (today && !today.closed) {
    for (const s of today.sessions) {
      const o = toMin(s.open);
      let c = toMin(s.close);
      if (c <= o) c += 24 * 60; // sesi melepasi tengah malam
      if (mins >= o && mins < c) {
        return { state: 'open', label: 'Dibuka sekarang', labelEn: 'Open now', detail: `Tutup ${s.close}`, detailEn: `Closes ${s.close}` };
      }
    }
    const later = today.sessions.map((s) => s.open).filter((o) => toMin(o) > mins).sort()[0];
    if (later) return { state: 'closed', label: 'Ditutup sekarang', labelEn: 'Closed now', detail: `Dibuka ${later}`, detailEn: `Opens ${later}` };
  }
  // sesi semalam yang melepasi tengah malam
  const yest = hours[((now.day + 6) % 7) as 0];
  if (yest && !yest.closed) {
    for (const s of yest.sessions) {
      if (toMin(s.close) <= toMin(s.open) && mins < toMin(s.close)) {
        return { state: 'open', label: 'Dibuka sekarang', labelEn: 'Open now', detail: `Tutup ${s.close}`, detailEn: `Closes ${s.close}` };
      }
    }
  }
  for (let i = 1; i <= 7; i++) {
    const d = (now.day + i) % 7;
    const h = hours[d as 0];
    if (h && !h.closed && h.sessions.length) {
      const first = [...h.sessions].sort((a, b) => toMin(a.open) - toMin(b.open))[0];
      return {
        state: 'closed', label: 'Ditutup sekarang', labelEn: 'Closed now',
        detail: `Dibuka ${i === 1 ? 'esok' : DAY_NAMES_MS[d]} ${first.open}`,
        detailEn: `Opens ${i === 1 ? 'tomorrow' : DAY_NAMES_EN[d]} ${first.open}`,
      };
    }
  }
  return { state: 'closed', label: 'Ditutup sekarang', labelEn: 'Closed now' };
}

export function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return { ms: 'Selamat pagi', en: 'Good morning' };
  if (hour >= 12 && hour < 14) return { ms: 'Selamat tengah hari', en: 'Good afternoon' };
  if (hour >= 14 && hour < 19) return { ms: 'Selamat petang', en: 'Good afternoon' };
  return { ms: 'Selamat malam', en: 'Good evening' };
}
