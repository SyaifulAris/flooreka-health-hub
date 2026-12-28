/** @type {import('next').NextConfig} */
// Mesti sepadan dengan src/config/supabase-public.ts
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://opejbgxsjcyocquvnbbw.supabase.co';
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).origin : '';
// Mesti sepadan dengan GOOGLE_PLACE_ID dalam src/lib/clinic.ts
const googlePlaceId = (process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID || 'ChIJk6ZrnN_JzTERUbcSPnsZQvE').trim();
const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(googlePlaceId)}`;

const csp = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': OCR dalam pelayar (Tesseract WebAssembly) untuk Program Mounjaro – tidak membenarkan eval JavaScript
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseHost}`.trim(),
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseHost} ${supabaseHost ? supabaseHost.replace('https://', 'wss://') : ''}`.trim(),
  'frame-src https://www.google.com https://maps.google.com',
  "media-src 'self' data: blob:",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: '/log-masuk', destination: '/admin', permanent: false },
      { source: '/pendaftar', destination: '/admin', permanent: false },
      { source: '/login', destination: '/admin', permanent: false },
      { source: '/klinikal', destination: '/kalkulator/klinikal', permanent: false },
      // Pautan pendek ke kotak "Tulis ulasan" Google (untuk QR, WhatsApp, SMS). Place ID sama seperti src/lib/clinic.ts.
      { source: '/ulasan', destination: GOOGLE_REVIEW_URL, permanent: false },
      { source: '/review', destination: GOOGLE_REVIEW_URL, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // Data formulari: nama fail berhash, kandungan tidak berubah
      { source: '/data/:file(formulari-[0-9a-f]+\\.json)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default nextConfig;
