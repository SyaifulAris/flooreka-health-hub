import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Flooreka Health Hub – Poliklinik Flooreka Teras Jernang',
    short_name: 'Flooreka',
    description: 'Info kesihatan, permainan pendidikan, kuiz dan WhatsApp Poliklinik Flooreka Teras Jernang, Kajang.',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#f8fbfa',
    theme_color: '#277c73',
    lang: 'ms-MY',
    dir: 'ltr',
    categories: ['health', 'medical', 'education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Info Kesihatan', url: '/info-kesihatan', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Main & Belajar', url: '/permainan', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Kuiz Kesihatan', url: '/kuiz', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Hubungi Klinik', url: '/hubungi', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Log Masuk Pendaftar', short_name: 'Pendaftar', url: '/admin', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
