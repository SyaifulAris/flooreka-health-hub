import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { CLINIC, FULL_ADDRESS, GEO, GOOGLE_LINKS, MAP_LINKS, SITE_URL, SOCIAL_LINKS } from '@/lib/clinic';
import { jsonLd } from '@/lib/seo';
import { Providers } from '@/components/layout/Providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp';
import { SalikinHelper } from '@/components/layout/SalikinHelper';
import { PREFS_SCRIPT } from '@/components/layout/Prefs';
import { getServerClinicSettings } from '@/lib/server-data';
import { DAY_NAMES_EN } from '@/lib/clinic';

export const revalidate = 3600;

const description =
  'Poliklinik Flooreka Teras Jernang (TJ Bangi), Taman Jernang Jaya, 43000 Kajang, Selangor – dibuka setiap hari. Info kesihatan dalam Bahasa Melayu, permainan pendidikan kesihatan kanak-kanak, kuiz, kalkulator kesihatan dan hubungan WhatsApp klinik.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${CLINIC.name} – Klinik Keluarga di Kajang | ${CLINIC.platform}`,
    template: `%s | ${CLINIC.name}`,
  },
  description,
  applicationName: CLINIC.platform,
  keywords: [
    'Poliklinik Flooreka', 'Poliklinik Flooreka Teras Jernang', 'Klinik Teras Jernang', 'Klinik Taman Jernang Jaya',
    'Klinik Kajang', 'Klinik kesihatan keluarga Kajang', 'Info kesihatan Bahasa Melayu', 'Permainan pendidikan kesihatan kanak-kanak',
    'Flooreka Health Hub', 'klinik keluarga Kajang Selangor',
  ],
  authors: [{ name: CLINIC.name }],
  creator: CLINIC.name,
  publisher: CLINIC.name,
  formatDetection: { telephone: true, address: true },
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: 'website',
    locale: 'ms_MY',
    url: SITE_URL,
    siteName: `${CLINIC.platform} – ${CLINIC.name}`,
    title: `${CLINIC.name} – ${CLINIC.tagline}`,
    description,
    images: [{ url: '/images/og-image.png', width: 1200, height: 630, alt: `${CLINIC.name} – ${CLINIC.tagline}` }],
  },
  twitter: { card: 'summary_large_image', title: `${CLINIC.name} – ${CLINIC.tagline}`, description, images: ['/images/og-image.png'] },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
  appleWebApp: { capable: true, title: 'Flooreka', statusBarStyle: 'default' },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  category: 'health',
  other: { 'geo.region': 'MY-10', 'geo.placename': 'Kajang, Selangor' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#277c73' },
    { media: '(prefers-color-scheme: dark)', color: '#0c1615' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { hours } = await getServerClinicSettings();
  const openingHoursSpecification = hours
    ? Object.entries(hours).flatMap(([d, h]) =>
        h && !h.closed
          ? h.sessions.map((s) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${DAY_NAMES_EN[Number(d)]}`, opens: s.open, closes: s.close }))
          : [],
      )
    : undefined;

  const clinicLd = {
    '@context': 'https://schema.org',
    '@type': ['MedicalClinic', 'LocalBusiness'],
    '@id': `${SITE_URL}/#clinic`,
    name: CLINIC.name,
    alternateName: ['Poliklinik Flooreka • Teras Jernang', 'Poliklinik Flooreka TJ Bangi', 'Poliklinik Flooreka', 'Flooreka Teras Jernang', 'Klinik Flooreka Kajang'],
    slogan: CLINIC.tagline,
    url: SITE_URL,
    logo: `${SITE_URL}/logo/flooreka-teras-jernang.png`,
    image: `${SITE_URL}/images/og-image.png`,
    telephone: CLINIC.phoneIntl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${CLINIC.address.street}, ${CLINIC.address.area}`,
      addressLocality: CLINIC.address.city,
      postalCode: CLINIC.address.postcode,
      addressRegion: CLINIC.address.state,
      addressCountry: CLINIC.address.countryCode,
    },
    ...(GEO ? { geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng } } : {}),
    hasMap: MAP_LINKS.view,
    areaServed: [{ '@type': 'City', name: 'Kajang' }, { '@type': 'City', name: 'Bangi' }, { '@type': 'Place', name: 'Teras Jernang' }],
    medicalSpecialty: 'PrimaryCare',
    ...(openingHoursSpecification?.length ? { openingHoursSpecification } : {}),
    sameAs: [GOOGLE_LINKS.profile, ...SOCIAL_LINKS],
    contactPoint: { '@type': 'ContactPoint', telephone: CLINIC.phoneIntl, contactType: 'customer service', availableLanguage: ['ms', 'en'] },
  };
  const siteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: CLINIC.platform,
    alternateName: CLINIC.name,
    url: SITE_URL,
    inLanguage: 'ms-MY',
    publisher: { '@id': `${SITE_URL}/#clinic` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/info-kesihatan?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="ms" suppressHydrationWarning>
      <body>
        <Script id="fhh-prefs" strategy="beforeInteractive">{PREFS_SCRIPT}</Script>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(clinicLd)} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteLd)} />
        <Providers>
          <a href="#kandungan" className="sr-only z-[100] rounded-xl bg-sunset-500 px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Langkau ke kandungan utama
          </a>
          <Header />
          <main id="kandungan" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <FloatingWhatsApp />
          <SalikinHelper />
        </Providers>
      </body>
    </html>
  );
}
