import Link from 'next/link';
import { Gamepad2, ArrowRight } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { GAMES } from '@/content/games';
import { AchievementShelf } from '@/components/games/Achievements';

export const metadata = pageMeta({
  title: 'Flooreka Play & Learn – Permainan Pendidikan Kesihatan Kanak-kanak',
  description: 'Permainan pendidikan kesihatan percuma untuk kanak-kanak dan keluarga: Dam Ular Kesihatan, Memory Match, Tangkap Aedes, Pinggan Sihat Malaysia, Myth Buster, Handwashing Challenge dan Word Puzzle.',
  path: '/permainan',
  keywords: ['permainan pendidikan kesihatan kanak-kanak', 'dam ular kesihatan', 'permainan denggi', 'pinggan sihat', 'basuh tangan'],
});

export default function GamesPage() {
  return (
    <>
      <PageHeader tone="play" title="Flooreka Play & Learn" description="Belajar tentang kesihatan sambil bermain! Semua permainan percuma, tanpa pendaftaran dan sesuai untuk telefon, tablet serta komputer." crumbs={[{ name: 'Main & Belajar', path: '/permainan' }]} icon={<Gamepad2 className="h-8 w-8" aria-hidden />} />
      <div className="container-x space-y-10 py-10">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((g) => (
            <li key={g.slug}>
              <Link href={`/permainan/${g.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden p-0">
                <div className={`relative grid h-40 place-items-center bg-gradient-to-br ${g.color}`}>
                  <span className="text-7xl drop-shadow-lg transition group-hover:scale-110" aria-hidden>{g.emoji}</span>
                  <span className="chip absolute right-3 top-3 bg-white/90 text-xs text-ink-800">Umur {g.age}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-xl">{g.title}</h2>
                  <p className="text-sm font-semibold text-muted">{g.subtitle}</p>
                  <p className="mt-2 flex-1 text-muted">{g.desc}</p>
                  <span className="btn-accent mt-4">Main sekarang <ArrowRight className="h-5 w-5" aria-hidden /></span>
                </div>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/kuiz" className="card card-hover group flex h-full flex-col overflow-hidden p-0">
              <div className="grid h-40 place-items-center bg-gradient-to-br from-teal-400 to-emerald-600"><span className="text-7xl" aria-hidden>🏅</span></div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl">Kuiz Kesihatan</h2>
                <p className="text-sm font-semibold text-muted">150 soalan · 3 tahap · Cabaran Harian</p>
                <p className="mt-2 flex-1 text-muted">Uji pengetahuan kesihatan anda dan kumpul lencana pencapaian.</p>
                <span className="btn-primary mt-4">Mula kuiz <ArrowRight className="h-5 w-5" aria-hidden /></span>
              </div>
            </Link>
          </li>
        </ul>
        <AchievementShelf />
      </div>
    </>
  );
}
