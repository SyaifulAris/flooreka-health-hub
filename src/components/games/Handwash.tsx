'use client';
import { useEffect, useState } from 'react';
import { RotateCcw, Timer, Trophy, Droplets } from 'lucide-react';
import { HANDWASH_STEPS } from '@/content/games';
import { Confetti, MuteButton, fmtTime, shuffle, useSound, useTimer } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

const SKIN = '#f1c27d';
function Hand({ zone, bubbles }: { zone: string; bubbles?: boolean }) {
  const hi = '#22d3ee';
  const fingers = [
    { x: 54, y: 52, h: 70 }, { x: 80, y: 34, h: 88 }, { x: 106, y: 30, h: 92 }, { x: 132, y: 46, h: 76 },
  ];
  return (
    <svg viewBox="0 0 200 270" className="mx-auto h-64 w-auto sm:h-72" role="img" aria-label={`Ilustrasi tangan – bahagian: ${zone}`}>
      <defs>
        <pattern id="hw-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="8" fill={hi} opacity=".55" />
        </pattern>
      </defs>
      <g fill={SKIN} stroke="#c68a5c" strokeWidth="2">
        {fingers.map((f, i) => <rect key={i} x={f.x} y={f.y} width="22" height={f.h} rx="11" />)}
        <rect x="18" y="128" width="26" height="74" rx="13" transform="rotate(-35 31 165)" />
        <rect x="50" y="108" width="106" height="104" rx="34" />
        <rect x="68" y="196" width="70" height="66" rx="12" />
      </g>
      {zone === 'palm' && <rect x="60" y="118" width="86" height="84" rx="30" fill={hi} opacity=".6" />}
      {zone === 'back' && <g><rect x="50" y="108" width="106" height="104" rx="34" fill="url(#hw-stripe)" />{fingers.map((f, i) => <rect key={i} x={f.x} y={f.y} width="22" height={f.h} rx="11" fill="url(#hw-stripe)" />)}</g>}
      {zone === 'gaps' && [76, 102, 128].map((x) => <rect key={x} x={x - 3} y="70" width="6" height="50" rx="3" fill={hi} />)}
      {zone === 'knuckles' && fingers.map((f, i) => <rect key={i} x={f.x + 1} y="98" width="20" height="18" rx="6" fill={hi} opacity=".8" />)}
      {zone === 'thumb' && <rect x="18" y="128" width="26" height="74" rx="13" transform="rotate(-35 31 165)" fill={hi} opacity=".7" />}
      {zone === 'tips' && fingers.map((f, i) => <circle key={i} cx={f.x + 11} cy={f.y + 12} r="11" fill={hi} opacity=".8" />)}
      {zone === 'wrist' && <rect x="68" y="214" width="70" height="40" rx="10" fill={hi} opacity=".65" />}
      {(zone === 'all' || bubbles) && (
        <g fill="#fff" stroke={hi} strokeWidth="2" opacity=".9">
          {[[40, 60], [160, 80], [30, 230], [170, 200], [100, 18], [150, 250], [20, 120]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6 + (i % 3) * 3} />)}
        </g>
      )}
    </svg>
  );
}

export default function Handwash() {
  const { play, muted, toggle } = useSound();
  const [cards, setCards] = useState(() => HANDWASH_STEPS);
  const [next, setNext] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [phase, setPhase] = useState<'intro' | 'order' | 'scrub' | 'done'>('intro');
  const [sec, setSec] = useTimer(phase === 'order');
  const [scrub, setScrub] = useState(20);

  useEffect(() => {
    if (phase !== 'scrub') return;
    if (scrub <= 0) { setPhase('done'); play('win'); return; }
    const t = setTimeout(() => { setScrub((s) => s - 1); if (scrub % 2 === 0) play('pop'); }, 1000);
    return () => clearTimeout(t);
  }, [phase, scrub, play]);

  const start = () => { setCards(shuffle(HANDWASH_STEPS)); setNext(0); setMistakes(0); setSec(0); setScrub(20); setPhase('order'); track('game_play', 'basuh-tangan'); };
  const pick = (id: string) => {
    if (phase !== 'order') return;
    if (id === HANDWASH_STEPS[next].id) {
      play('correct');
      const n = next + 1;
      setNext(n);
      if (n === HANDWASH_STEPS.length) {
        recordGame('basuh-tangan', Math.max(0, 100 - mistakes * 10));
        if (mistakes <= 1) awardBadge('hygiene-hero');
        setTimeout(() => setPhase('scrub'), 600);
      }
    } else {
      play('wrong'); setMistakes((m) => m + 1); setWrong(id); setTimeout(() => setWrong(null), 600);
    }
  };

  const current = HANDWASH_STEPS[Math.min(next, HANDWASH_STEPS.length - 1)];
  const doneSteps = HANDWASH_STEPS.slice(0, next);

  if (phase === 'intro') {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
        <Hand zone="all" />
        <h2 className="mt-4 text-3xl">Handwashing Challenge</h2>
        <p className="mt-2 text-muted">Susun langkah mencuci tangan mengikut turutan yang betul secepat mungkin. Kemudian, gosok tangan selama 20 saat!</p>
        <button className="btn-primary mt-8 text-lg" onClick={start}><Droplets className="h-5 w-5" aria-hidden /> Mula</button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[360px_1fr]">
      <div className="card p-5 text-center lg:sticky lg:top-28 lg:self-start">
        <Hand zone={phase === 'order' ? (next > 0 ? HANDWASH_STEPS[next - 1].zone : 'all') : 'all'} bubbles={phase === 'scrub'} />
        {phase === 'order' && (
          <>
            <p className="mt-2 text-sm text-muted">Langkah seterusnya: #{next + 1}</p>
            <div className="mt-3 flex justify-center gap-2">
              <span className="chip bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"><Timer className="h-4 w-4" aria-hidden /> {fmtTime(sec)}</span>
              <span className="chip bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200">✖ {mistakes}</span>
              <MuteButton muted={muted} toggle={toggle} />
            </div>
          </>
        )}
        {phase === 'scrub' && (
          <div className="mt-2">
            <p className="text-lg font-bold">Gosok semua bahagian tangan!</p>
            <p className="text-6xl font-extrabold tabular-nums text-cyan-600" aria-live="polite">{scrub}</p>
            <p className="text-sm text-muted">saat lagi</p>
            <button className="btn-ghost mt-3" onClick={() => setScrub(0)}>Langkau</button>
          </div>
        )}
        {phase === 'done' && (
          <div className="mt-2">
            <Trophy className="mx-auto h-12 w-12 text-amber-500" aria-hidden />
            <p className="mt-2 text-2xl font-extrabold">Tangan bersih! 🎉</p>
            <p className="text-muted">Masa: {fmtTime(sec)} · Kesilapan: {mistakes}</p>
            {mistakes <= 1 && <p className="chip mt-2 bg-emerald-100 text-emerald-800">🏅 Hygiene Hero</p>}
            <button className="btn-primary mt-4 w-full" onClick={start}><RotateCcw className="h-4 w-4" aria-hidden /> Main lagi</button>
            <Confetti show />
          </div>
        )}
      </div>

      <div className="space-y-4">
        {doneSteps.length > 0 && (
          <ol className="space-y-2" aria-label="Langkah yang telah disusun">
            {doneSteps.map((s, i) => (
              <li key={s.id} className="flex animate-fadeup items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-600 font-bold text-white">{i + 1}</span>
                <span><strong>{s.title}</strong><span className="block text-sm opacity-80">{s.desc}</span></span>
              </li>
            ))}
          </ol>
        )}
        {phase === 'order' && (
          <>
            <p className="font-bold">Pilih langkah #{next + 1}:</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {cards.filter((c) => !doneSteps.includes(c)).map((c) => (
                <button key={c.id} onClick={() => pick(c.id)} className={`card card-hover p-4 text-left ${wrong === c.id ? 'animate-wiggle ring-2 ring-rose-400' : ''}`}>
                  <span className="font-bold">{c.title}</span>
                  <span className="block text-sm text-muted">{c.desc}</span>
                </button>
              ))}
            </div>
            {wrong && <p className="text-sm font-semibold text-rose-600" role="status">Belum tepat – fikirkan langkah selepas “{next > 0 ? HANDWASH_STEPS[next - 1].title : 'mula'}”.</p>}
          </>
        )}
        {phase !== 'order' && <p className="rounded-2xl bg-cyan-50 p-4 text-cyan-900 dark:bg-cyan-950 dark:text-cyan-100">Tahukah anda? Mencuci tangan dengan sabun selama sekurang-kurangnya 20 saat membantu mencegah cirit-birit, selesema, HFMD dan banyak lagi jangkitan.</p>}
        <span className="sr-only">{current.title}</span>
      </div>
    </div>
  );
}
