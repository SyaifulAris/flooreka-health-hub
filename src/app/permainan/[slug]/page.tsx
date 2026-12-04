import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { GAMES } from '@/content/games';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { GameLoader } from '@/components/games/GameLoader';

export const dynamicParams = false;
export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GAMES.find((x) => x.slug === slug);
  if (!g) return {};
  return pageMeta({ title: `${g.title} – Permainan Pendidikan Kesihatan`, description: `${g.desc} Permainan percuma oleh Poliklinik Flooreka Teras Jernang.`, path: `/permainan/${g.slug}` });
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GAMES.find((x) => x.slug === slug);
  if (!g) notFound();
  return (
    <>
      <PageHeader tone="play" title={<><span aria-hidden>{g.emoji}</span> {g.title}</>} description={g.desc} crumbs={[{ name: 'Main & Belajar', path: '/permainan' }, { name: g.title, path: `/permainan/${g.slug}` }]}>
        <Link href="/permainan" className="btn-ghost shrink-0 bg-white/70 dark:bg-ink-900/60"><ArrowLeft className="h-4 w-4" aria-hidden /> Semua permainan</Link>
      </PageHeader>
      <div className="game-surface min-h-[60vh] border-b py-8 border-line">
        <div className="container-x">
          <GameLoader slug={g.slug} />
        </div>
      </div>
    </>
  );
}
