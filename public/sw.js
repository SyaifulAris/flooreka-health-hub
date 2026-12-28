/* Flooreka Health Hub – Service Worker
 * - Tiada maklumat peribadi atau data admin disimpan dalam cache.
 * - /admin, permintaan API dan semua permintaan ke domain lain (Supabase, Google Maps, WhatsApp) TIDAK dicache.
 */
const VERSION = 'fhh-v1.1.0';
const STATIC_CACHE = `${VERSION}-static`;
const PAGE_CACHE = `${VERSION}-pages`;

// Halaman terpilih untuk kegunaan luar talian (permainan & artikel penting)
const OFFLINE_PAGES = [
  '/',
  '/permainan',
  '/permainan/dam-ular',
  '/permainan/padan-memori',
  '/permainan/basuh-tangan',
  '/permainan/mitos-atau-fakta',
  '/permainan/pinggan-sihat',
  '/info-kesihatan/demam',
  '/info-kesihatan/denggi',
  '/info-kesihatan/cirit-birit',
  '/info-kesihatan/hfmd',
  '/info-kesihatan/asma',
  '/info-kesihatan/kebersihan-tangan',
  '/hubungi',
  '/formulari',
];
const CORE_ASSETS = ['/offline.html', '/logo/flooreka-teras-jernang.png', '/icons/icon-192.png', '/icons/icon-512.png', '/manifest.webmanifest'];

const NEVER_CACHE = [/^\/admin/, /^\/api\//, /^\/ruang-menunggu\/paparan/];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const s = await caches.open(STATIC_CACHE);
    await s.addAll(CORE_ASSETS).catch(() => undefined);
    const p = await caches.open(PAGE_CACHE);
    for (const url of OFFLINE_PAGES) {
      try {
        const res = await fetch(url, { credentials: 'same-origin' });
        if (!res.ok) continue;
        const html = await res.clone().text();
        await p.put(url, res);
        // simpan juga fail JS/CSS yang dirujuk oleh halaman
        const assets = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]);
        await Promise.all([...new Set(assets)].map((a) => s.add(a).catch(() => undefined)));
      } catch { /* abaikan semasa luar talian */ }
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase, Google, WhatsApp: terus ke rangkaian
  if (NEVER_CACHE.some((r) => r.test(url.pathname))) return;

  // Fail statik Next.js (nama fail berhash – kekal)
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(caches.open(STATIC_CACHE).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // Data formulari ubat (nama fail berhash, data awam tanpa maklumat peribadi): cache dahulu
  if (/^\/data\/formulari-[0-9a-f]+\.json$/.test(url.pathname)) {
    event.respondWith(caches.open(STATIC_CACHE).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // Imej, ikon, fon: stale-while-revalidate
  if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(caches.open(STATIC_CACHE).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // Halaman HTML: rangkaian dahulu, sandaran cache, kemudian halaman luar talian
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok && !url.search) (await caches.open(PAGE_CACHE)).put(url.pathname, res.clone());
        return res;
      } catch {
        const c = await caches.open(PAGE_CACHE);
        return (await c.match(url.pathname)) || (await caches.match('/offline.html')) || Response.error();
      }
    })());
  }
});

/* Notifikasi tolak (pilihan) – hanya selepas pengguna memberi kebenaran dan pelayan push dikonfigurasi. */
self.addEventListener('push', (event) => {
  let data = { title: 'Flooreka Health Hub', body: 'Hebahan kesihatan baharu', url: '/hebahan' };
  try { data = { ...data, ...event.data.json() }; } catch { /* teks biasa */ }
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: data.url } }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.openWindow(url));
});
