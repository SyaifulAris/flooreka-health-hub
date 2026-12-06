export type Session = { open: string; close: string };
export type DayHours = { closed: boolean; sessions: Session[] };
export type WeeklyHours = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DayHours>>;

export type ServiceItem = {
  id: string;
  name: string;
  nameEn?: string;
  icon: string;
  description: string;
  details?: string;
  image_url?: string | null;
  confirmed: boolean;
  /** Slug promosi berkaitan (src/content/promotions.ts) */
  promo?: string;
};

export type DoctorItem = { id: string; name: string; title?: string; qualifications?: string; photo_url?: string | null };

export type Reference = { title: string; url?: string };

export type Article = {
  slug: string;
  title: string;
  titleEn: string;
  category: ArticleCategory;
  summary: string;
  keywords: string[]; // istilah harian & perubatan untuk carian pintar
  what: string;
  causes: string[];
  symptoms: string[];
  prevention: string[];
  homeCare: string[];
  seeDoctor: string[];
  danger: string[];
  references: Reference[];
  lastReviewed: string; // YYYY-MM-DD
  reviewed: boolean; // true hanya selepas disemak doktor klinik
  reviewedBy?: string;
  publishedAt: string;
  source?: 'static' | 'db';
};

export type ArticleCategory = 'penyakit-lazim' | 'penyakit-tidak-berjangkit' | 'penyakit-berjangkit' | 'kesihatan-keluarga';

export type QuizCategory =
  | 'kanak-kanak' | 'keluarga' | 'pemakanan' | 'berjangkit' | 'kronik'
  | 'pertolongan-cemas' | 'mental' | 'warga-emas' | 'ubat' | 'umum';

export type QuizLevel = 1 | 2 | 3; // 1 Mudah, 2 Sederhana, 3 Mencabar

export type QuizQuestion = {
  id: string;
  category: QuizCategory;
  level: QuizLevel;
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type Tip = { id: number; text: string; theme: string; source: Reference };

export type NewsItem = {
  id: string;
  title: string;
  category: string;
  body: string;
  source: Reference;
  publishedAt: string;
  updatedAt: string;
  emergency?: boolean;
};

export type PromoPrice = { label: string; price: number; was?: number };
export type PromoPriceGroup = { title?: string; items: PromoPrice[] };
export type PromoPoster = { src: string; jpg?: string; width?: number; height?: number; alt: string };

export type Promotion = {
  id: string;
  title: string;
  description: string;
  type: string;
  poster_url?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  whatsapp_message?: string | null;
  active: boolean;
  sort?: number;
  // Medan tambahan untuk promosi statik (src/content/promotions.ts)
  slug?: string;
  summary?: string;
  priceGroups?: PromoPriceGroup[];
  excludesConsultation?: boolean;
  includes?: { title: string; items: string[] }[];
  about?: string[];
  emergency?: boolean;
  posters?: PromoPoster[];
  related?: { href: string; label: string }[];
  keywords?: string[];
  kkliu?: string;
};
