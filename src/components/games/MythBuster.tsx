'use client';
import { useState } from 'react';
import { Check, X, RotateCcw, Trophy, ExternalLink } from 'lucide-react';
import { MYTHS } from '@/content/misc';
import { Confetti, MuteButton, shuffle, useSound } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

const ROUND = 10;

export default function MythBuster() {
  const { play, muted, toggle } = useSound();
  const [deck, setDeck] = useState(() => MYTHS.slice(0, ROUND));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [started, setStarted] = useState(false);
  const done = i >= deck.length;
  const m = deck[i];

  const start = () => { setDeck(shuffle(MYTHS).slice(0, ROUND)); setI(0); setPick(null); setScore(0); setStreak(0); setStarted(true); track('game_play', 'mitos-atau-fakta'); };
  const answer = (v: boolean) => {
    if (pick !== null) return;
    setPick(v);
    const ok = v === m.truth;
    play(ok ? 'correct' : 'wrong');
    if (ok) { setScore((s) => s + 1); setStreak((s) => s + 1); } else setStreak(0);
  };
  const next = () => {
    setPick(null);
    const n = i + 1;
    setI(n);
    if (n >= deck.length) {
      play('win');
      recordGame('mitos-atau-fakta', Math.round((score / deck.length) * 100));
      if (score >= 8) awardBadge('myth-buster');
    }
  };

  if (!started) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
        <p className="text-6xl" aria-hidden>🕵️‍♀️</p>
        <h2 className="mt-4 text-3xl">Mitos atau Fakta?</h2>
        <p className="mt-2 text-muted">{ROUND} kenyataan kesihatan yang sering didengar. Pilih <strong>FAKTA</strong> jika betul, atau <strong>MITOS</strong> jika salah. Setiap jawapan disertakan penjelasan saintifik.</p>
        <button className="btn-primary mt-8 text-lg" onClick={start}>Mula bermain</button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
        <Trophy className="mx-auto h-16 w-16 text-amber-500" aria-hidden />
        <h2 className="mt-4 text-3xl">{score}/{deck.length} betul!</h2>
        <p className="mt-2 text-muted">{score >= 8 ? '🏅 Hebat! Anda seorang Myth Buster sejati.' : score >= 5 ? 'Bagus! Teruskan belajar fakta kesihatan.' : 'Tidak mengapa – setiap kesilapan ialah peluang belajar.'}</p>
        <button className="btn-primary mt-8" onClick={start}><RotateCcw className="h-4 w-4" aria-hidden /> Main lagi</button>
        <Confetti show={score >= 8} />
      </div>
    );
  }

  const ok = pick !== null && pick === m.truth;
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-brand-100 dark:bg-brand-950" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={deck.length} aria-label="Kemajuan">
          <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all" style={{ width: `${((i + (pick !== null ? 1 : 0)) / deck.length) * 100}%` }} />
        </div>
        <span className="text-sm font-bold">{i + 1}/{deck.length}</span>
        <span className="chip bg-amber-100 text-amber-900">⭐ {score} {streak >= 3 ? `🔥${streak}` : ''}</span>
        <MuteButton muted={muted} toggle={toggle} />
      </div>
      <div className="card overflow-hidden p-0">
        <div className="bg-gradient-to-br from-sky-500 to-indigo-600 p-8 text-center text-white sm:p-10">
          <p className="text-sm font-bold uppercase tracking-widest text-white/80">Kenyataan</p>
          <p className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">“{m.statement}”</p>
        </div>
        <div className="grid grid-cols-2 gap-3 p-5">
          {[{ v: true, label: 'FAKTA', icon: Check, c: 'bg-emerald-700 hover:bg-emerald-800' }, { v: false, label: 'MITOS', icon: X, c: 'bg-rose-600 hover:bg-rose-700' }].map((b) => (
            <button key={b.label} onClick={() => answer(b.v)} disabled={pick !== null}
              className={`btn !py-5 text-xl text-white ${b.c} ${pick !== null && b.v !== m.truth ? 'opacity-40' : ''} ${pick === b.v ? 'ring-4 ring-offset-2 ring-ink-300' : ''}`}>
              <b.icon className="h-6 w-6" aria-hidden /> {b.label}
            </button>
          ))}
        </div>
        {pick !== null && (
          <div className={`mx-5 mb-5 animate-fadeup rounded-2xl p-5 ${ok ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-100'}`} role="status" aria-live="polite">
            <p className="text-lg font-bold">{ok ? '🎉 Tepat!' : '📘 Belum tepat.'} Ini ialah {m.truth ? 'FAKTA' : 'MITOS'}.</p>
            <p className="mt-1">{m.explain}</p>
            <p className="mt-2 text-xs opacity-80">Sumber: {m.source.url ? <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">{m.source.title} <ExternalLink className="h-3 w-3" aria-hidden /></a> : m.source.title}</p>
            <button className="btn-primary mt-4 w-full" onClick={next} autoFocus>{i + 1 < deck.length ? 'Seterusnya' : 'Lihat keputusan'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
