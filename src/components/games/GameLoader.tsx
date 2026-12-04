'use client';
import dynamic from 'next/dynamic';

const Loading = () => (
  <div className="grid min-h-[320px] place-items-center" role="status">
    <div className="flex flex-col items-center gap-3 text-muted">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" aria-hidden />
      Memuatkan permainan…
    </div>
  </div>
);

const MAP = {
  'dam-ular': dynamic(() => import('./SnakesLadders'), { ssr: false, loading: Loading }),
  'padan-memori': dynamic(() => import('./MemoryMatch'), { ssr: false, loading: Loading }),
  'tangkap-aedes': dynamic(() => import('./AedesHunt'), { ssr: false, loading: Loading }),
  'pinggan-sihat': dynamic(() => import('./HealthyPlate'), { ssr: false, loading: Loading }),
  'mitos-atau-fakta': dynamic(() => import('./MythBuster'), { ssr: false, loading: Loading }),
  'basuh-tangan': dynamic(() => import('./Handwash'), { ssr: false, loading: Loading }),
  'teka-kata': dynamic(() => import('./WordPuzzle'), { ssr: false, loading: Loading }),
} as const;

export function GameLoader({ slug }: { slug: keyof typeof MAP }) {
  const C = MAP[slug];
  return <C />;
}
