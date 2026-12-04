'use client';
import { useEffect, useState } from 'react';
import { getAchievements, type Achievements } from '@/lib/storage';

export const BADGES: Record<string, { name: string; emoji: string; how: string }> = {
  'health-explorer': { name: 'Health Explorer', emoji: '🧭', how: 'Selesaikan kuiz pertama atau main Dam Ular 3 kali' },
  'hygiene-hero': { name: 'Hygiene Hero', emoji: '🧼', how: 'Handwashing Challenge dengan ≤1 kesilapan, atau ≥80% kuiz Ubat' },
  'nutrition-champion': { name: 'Nutrition Champion', emoji: '🥗', how: 'Pinggan Sihat dengan ≤2 kesilapan, atau ≥80% kuiz Pemakanan' },
  'dengue-fighter': { name: 'Dengue Fighter', emoji: '🦟', how: 'Temui ≥80% tempat pembiakan Aedes, atau ≥80% kuiz Penyakit Berjangkit' },
  'flooreka-champion': { name: 'Flooreka Health Champion', emoji: '🏆', how: 'Skor 100% pada kuiz tahap Mencabar' },
  'healthy-adventurer': { name: 'Healthy Adventurer', emoji: '🎲', how: 'Tamatkan Dam Ular Kesihatan' },
  'memory-master': { name: 'Memory Master', emoji: '🧠', how: 'Selesaikan Memory Match tahap Mencabar' },
  'myth-buster': { name: 'Myth Buster', emoji: '🕵️', how: 'Skor ≥8/10 dalam Mitos atau Fakta' },
  'word-wizard': { name: 'Word Wizard', emoji: '🔤', how: 'Selesaikan mana-mana teka-teki perkataan' },
  'daily-streak': { name: 'Cabaran Harian', emoji: '📅', how: 'Selesaikan Cabaran Kesihatan Harian' },
};

export function AchievementShelf() {
  const [a, setA] = useState<Achievements | null>(null);
  useEffect(() => {
    const load = () => setA(getAchievements());
    load();
    window.addEventListener('fhh-ach', load);
    return () => window.removeEventListener('fhh-ach', load);
  }, []);
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl">Pencapaian Saya</h2>
          <p className="text-sm text-muted">Disimpan dalam peranti ini sahaja – tiada maklumat peribadi dikumpul.</p>
        </div>
        {a && <p className="text-sm font-semibold">{a.badges.length}/{Object.keys(BADGES).length} lencana · {a.quizzesDone} kuiz selesai</p>}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Object.entries(BADGES).map(([id, b]) => {
          const got = a?.badges.includes(id);
          return (
            <li key={id} className={`rounded-2xl border p-3 text-center border-line ${got ? 'bg-amber-50 dark:bg-amber-950/40' : 'grayscale [&>span:first-child]:opacity-50'}`} title={b.how}>
              <span className="text-3xl" aria-hidden>{b.emoji}</span>
              <p className="mt-1 text-sm font-bold leading-tight">{b.name}</p>
              <p className="mt-1 text-xs text-muted">{got ? 'Diperoleh ✓' : b.how}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
