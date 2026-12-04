'use client';
import { useEffect, useState } from 'react';
import { RotateCcw, Timer, MousePointerClick, Trophy } from 'lucide-react';
import { MEMORY_THEMES } from '@/content/games';
import { Confetti, Modal, MuteButton, fmtTime, shuffle, useSound, useTimer } from './kit';
import { recordGame, awardBadge } from '@/lib/storage';
import { track } from '@/lib/analytics';

const LEVELS = [
  { id: 1, name: 'Mudah', pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' },
  { id: 2, name: 'Sederhana', pairs: 8, cols: 'grid-cols-4' },
  { id: 3, name: 'Mencabar', pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
];

type Card = { key: number; id: string; e: string; n: string };

export default function MemoryMatch() {
  const { play, muted, toggle } = useSound();
  const [theme, setTheme] = useState(MEMORY_THEMES[0].id);
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useTimer(started && !done);

  const deal = (t = theme, l = level) => {
    const lv = LEVELS.find((x) => x.id === l)!;
    const items = shuffle(MEMORY_THEMES.find((x) => x.id === t)!.items).slice(0, lv.pairs);
    setCards(shuffle(items.flatMap((it, i) => [{ key: i * 2, id: it.n, ...it }, { key: i * 2 + 1, id: it.n, ...it }])));
    setOpen([]); setMatched(new Set()); setMoves(0); setStarted(false); setDone(false); setSec(0);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => deal(), []);

  const flip = (idx: number) => {
    if (open.length === 2 || open.includes(idx) || matched.has(cards[idx].id)) return;
    if (!started) { setStarted(true); track('game_play', 'padan-memori'); }
    play('flip');
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((i) => cards[i]);
      if (a.id === b.id) {
        setTimeout(() => {
          play('correct');
          setMatched((m) => {
            const n = new Set(m).add(a.id);
            if (n.size === cards.length / 2) {
              setDone(true);
              play('win');
              const score = Math.max(10, 100 - (moves + 1 - cards.length / 2) * 4);
              recordGame(`padan-memori-${level}`, score);
              if (level === 3) awardBadge('memory-master');
            }
            return n;
          });
          setOpen([]);
        }, 350);
      } else {
        setTimeout(() => { play('wrong'); setOpen([]); }, 900);
      }
    }
  };

  const lv = LEVELS.find((x) => x.id === level)!;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">Tema</span>
            <select className="input" value={theme} onChange={(e) => { setTheme(e.target.value); deal(e.target.value, level); }}>
              {MEMORY_THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <div>
            <span className="label">Tahap</span>
            <div className="flex gap-2" role="group" aria-label="Tahap kesukaran">
              {LEVELS.map((l) => (
                <button key={l.id} aria-pressed={level === l.id} onClick={() => { setLevel(l.id); deal(theme, l.id); }}
                  className={`min-h-[48px] flex-1 rounded-2xl px-2 font-semibold ${level === l.id ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-900 dark:bg-violet-950 dark:text-violet-100'}`}>{l.name}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"><Timer className="h-4 w-4" aria-hidden /> {fmtTime(sec)}</span>
          <span className="chip bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"><MousePointerClick className="h-4 w-4" aria-hidden /> {moves} langkah</span>
          <MuteButton muted={muted} toggle={toggle} />
          <button className="btn-ghost h-12 w-12 !px-0" onClick={() => deal()} aria-label="Kocok semula"><RotateCcw className="h-5 w-5" aria-hidden /></button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{matched.size} daripada {cards.length / 2} pasangan dipadankan</p>
      <div className={`grid gap-2 sm:gap-3 ${lv.cols}`}>
        {cards.map((c, i) => {
          const shown = open.includes(i) || matched.has(c.id);
          const ok = matched.has(c.id);
          return (
            <button key={c.key} type="button" onClick={() => flip(i)} aria-label={shown ? c.n : `Kad tertutup ${i + 1}`} disabled={ok}
              className="group aspect-[3/4] [perspective:800px]">
              <span className={`relative block h-full w-full rounded-2xl transition-transform duration-500 [transform-style:preserve-3d] ${shown ? '[transform:rotateY(180deg)]' : ''}`}>
                <span className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-3xl text-white shadow-soft [backface-visibility:hidden] group-hover:brightness-110">
                  <span aria-hidden>✚</span>
                </span>
                <span className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-1 text-center shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)] ${ok ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950' : 'border-violet-200 bg-white dark:bg-ink-900'}`}>
                  <span className="text-3xl sm:text-5xl" aria-hidden>{c.e}</span>
                  <span className="text-[11px] font-bold leading-tight sm:text-sm">{c.n}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <Modal open={done} label="Tahniah" onClose={() => setDone(false)}>
        <div className="text-center">
          <Trophy className="mx-auto h-14 w-14 text-amber-500" aria-hidden />
          <h3 className="mt-3 text-3xl">Hebat!</h3>
          <p className="mt-2 text-muted">Semua {cards.length / 2} pasangan dipadankan dalam {moves} langkah ({fmtTime(sec)}).</p>
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn-primary" onClick={() => deal()}><RotateCcw className="h-4 w-4" aria-hidden /> Main lagi</button>
            {level < 3 && <button className="btn-accent" onClick={() => { setLevel(level + 1); deal(theme, level + 1); }}>Tahap seterusnya</button>}
          </div>
        </div>
      </Modal>
      <Confetti show={done} />
    </div>
  );
}
