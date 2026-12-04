import Link from 'next/link';
import { MonitorPlay, Tv, Tablet, Maximize, Wifi, Settings2 } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { GAMES } from '@/content/games';

export const metadata = pageMeta({
  title: 'Flooreka Waiting Room Mode – Mod Ruang Menunggu',
  description: 'Mod paparan untuk tablet dan smart TV di ruang menunggu Poliklinik Flooreka Teras Jernang: tip kesihatan, kuiz automatik, promosi klinik, jam dan kod QR.',
  path: '/ruang-menunggu',
});

export default function WaitingRoomPage() {
  return (
    <>
      <PageHeader title="Flooreka Waiting Room Mode" description="Paparan khas untuk smart TV dan tablet di ruang menunggu klinik." crumbs={[{ name: 'Mod Ruang Menunggu', path: '/ruang-menunggu' }]} icon={<MonitorPlay className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-10 py-10">
        <div className="grid gap-5 md:grid-cols-2">
          <Link href="/ruang-menunggu/paparan" className="card card-hover group overflow-hidden p-0">
            <div className="grid h-44 place-items-center bg-gradient-to-br from-brand-600 to-brand-900 text-white"><Tv className="h-20 w-20" aria-hidden /></div>
            <div className="p-6">
              <h2 className="text-2xl">Paparan Smart TV</h2>
              <p className="mt-1 text-muted">Slaid automatik: tip kesihatan, fakta menarik, kuiz automatik, promosi klinik, jam besar dan kod QR untuk laman web dan WhatsApp.</p>
              <span className="btn-primary mt-4">Buka paparan TV</span>
            </div>
          </Link>
          <div className="card overflow-hidden p-0">
            <div className="grid h-44 place-items-center bg-gradient-to-br from-sunset-400 to-fuchsia-500 text-white"><Tablet className="h-20 w-20" aria-hidden /></div>
            <div className="p-6">
              <h2 className="text-2xl">Tablet Interaktif</h2>
              <p className="mt-1 text-muted">Akses terus kepada permainan kesihatan untuk pesakit dan kanak-kanak.</p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GAMES.map((g) => (
                  <Link key={g.slug} href={`/permainan/${g.slug}`} className="flex flex-col items-center gap-1 rounded-2xl bg-sunset-50 p-3 text-center text-xs font-bold text-sunset-700 hover:bg-sunset-100 dark:bg-sunset-700/20 dark:text-sunset-200">
                    <span className="text-3xl" aria-hidden>{g.emoji}</span>{g.title}
                  </Link>
                ))}
                <Link href="/kuiz" className="flex flex-col items-center gap-1 rounded-2xl bg-brand-50 p-3 text-center text-xs font-bold text-brand-700 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-200"><span className="text-3xl" aria-hidden>🏅</span>Kuiz</Link>
              </div>
            </div>
          </div>
        </div>
        <section className="card p-6 sm:p-8" aria-labelledby="setup">
          <h2 id="setup" className="flex items-center gap-2 text-2xl"><Settings2 className="h-6 w-6 text-brand-600" aria-hidden /> Panduan pemasangan untuk kakitangan</h2>
          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            <li className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950"><Tv className="mb-2 h-6 w-6 text-brand-600" aria-hidden /><strong>Smart TV:</strong> buka pelayar web TV, layari <em>/ruang-menunggu/paparan</em> dan tekan butang Skrin Penuh.</li>
            <li className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950"><Maximize className="mb-2 h-6 w-6 text-brand-600" aria-hidden /><strong>Tablet:</strong> pasang sebagai aplikasi (Pasang Aplikasi), aktifkan mod “Guided Access” (iPad) atau “Screen pinning” (Android) untuk mengunci skrin.</li>
            <li className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950"><Wifi className="mb-2 h-6 w-6 text-brand-600" aria-hidden /><strong>Kandungan:</strong> promosi dan slaid tersuai diurus melalui portal admin. Kandungan bertukar secara automatik.</li>
          </ol>
        </section>
      </div>
    </>
  );
}
