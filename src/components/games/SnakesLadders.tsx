'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Trophy, User, Users, Bot, Star, ArrowUp, ArrowDown, HelpCircle } from 'lucide-react';
import { LADDERS, SNAKES, QUESTION_SQUARES, KID_QUESTIONS } from '@/content/games';
import { Confetti, Modal, MuteButton, shuffle, useSound } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

type Mode = 'solo' | 'duo' | 'cpu';
type Player = { name: string; emoji: string; color: string; pos: number; score: number; cpu: boolean };
type Q = (typeof KID_QUESTIONS)[number];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Koordinat tengah petak (0–100) dalam sistem 100×100. */
function cellXY(n: number) {
  const idx = Math.max(1, Math.min(100, n)) - 1;
  const row = Math.floor(idx / 10);
  let col = idx % 10;
  if (row % 2 === 1) col = 9 - col;
  return { x: col * 10 + 5, y: (9 - row) * 10 + 5 };
}

const DICE_DOTS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[25, 25], [50, 50], [75, 75]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

function Dice({ value, rolling }: { value: number; rolling: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={`h-20 w-20 drop-shadow-md ${rolling ? 'dice-rolling' : ''}`} aria-hidden>
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#fff" stroke="#22645d" strokeWidth="4" />
      {DICE_DOTS[value].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="9" fill={value === 1 ? '#e14710' : '#22645d'} />)}
    </svg>
  );
}

function Ladder({ from, to }: { from: number; to: number }) {
  const a = cellXY(from), b = cellXY(to);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const px = (-dy / len) * 2.2, py = (dx / len) * 2.2;
  const rungs = Math.floor(len / 4.5);
  return (
    <g strokeLinecap="round">
      <line x1={a.x + px} y1={a.y + py} x2={b.x + px} y2={b.y + py} stroke="#8b5a2b" strokeWidth="1.3" />
      <line x1={a.x - px} y1={a.y - py} x2={b.x - px} y2={b.y - py} stroke="#8b5a2b" strokeWidth="1.3" />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.7) / (rungs + 0.4);
        const cx = a.x + dx * t, cy = a.y + dy * t;
        return <line key={i} x1={cx + px} y1={cy + py} x2={cx - px} y2={cy - py} stroke="#c08a4f" strokeWidth="0.9" />;
      })}
    </g>
  );
}

const SNAKE_COLORS = ['#e11d48', '#7c3aed', '#ea580c', '#0891b2', '#16a34a', '#db2777', '#ca8a04', '#4f46e5'];
function Snake({ from, to, i }: { from: number; to: number; i: number }) {
  const h = cellXY(from), t = cellXY(to);
  const dx = t.x - h.x, dy = t.y - h.y, len = Math.hypot(dx, dy);
  const px = -dy / len, py = dx / len;
  const segs = Math.max(2, Math.round(len / 12));
  let d = `M ${h.x} ${h.y}`;
  for (let s = 1; s <= segs; s++) {
    const t0 = (s - 0.5) / segs, t1 = s / segs, amp = (s % 2 ? 1 : -1) * 4;
    d += ` Q ${h.x + dx * t0 + px * amp} ${h.y + dy * t0 + py * amp} ${h.x + dx * t1} ${h.y + dy * t1}`;
  }
  const c = SNAKE_COLORS[i % SNAKE_COLORS.length];
  return (
    <g>
      <path d={d} fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" opacity=".9" />
      <path d={d} fill="none" stroke="#fff" strokeWidth=".6" strokeDasharray="1 2.2" strokeLinecap="round" opacity=".7" />
      <circle cx={h.x} cy={h.y} r="2.6" fill={c} />
      <circle cx={h.x - 0.9} cy={h.y - 0.6} r="0.6" fill="#fff" />
      <circle cx={h.x + 0.9} cy={h.y - 0.6} r="0.6" fill="#fff" />
    </g>
  );
}

const TOKENS = [
  { emoji: '🦸', color: '#0ea5e9' },
  { emoji: '🧑‍⚕️', color: '#f97316' },
  { emoji: '🤖', color: '#a855f7' },
];

export default function SnakesLadders() {
  const { play, muted, toggle } = useSound();
  const [mode, setMode] = useState<Mode | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [turn, setTurn] = useState(0);
  const [dice, setDice] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: 'info' | 'up' | 'down' | 'q' }>({ text: 'Pilih mod permainan untuk bermula.', tone: 'info' });
  const [question, setQuestion] = useState<{ q: Q; picked: number | null; cpu: boolean } | null>(null);
  const [winner, setWinner] = useState<Player | null>(null);
  const qPool = useRef<Q[]>(shuffle(KID_QUESTIONS));
  const resolveQ = useRef<((correct: boolean) => void) | null>(null);
  const playersRef = useRef<Player[]>([]);
  playersRef.current = players;

  const ladderAt = useMemo(() => new Map(LADDERS.map((l) => [l.from, l])), []);
  const snakeAt = useMemo(() => new Map(SNAKES.map((s) => [s.from, s])), []);

  const start = (m: Mode) => {
    const ps: Player[] =
      m === 'solo' ? [{ name: 'Anda', ...TOKENS[0], pos: 0, score: 0, cpu: false }]
      : m === 'duo' ? [{ name: 'Pemain 1', ...TOKENS[0], pos: 0, score: 0, cpu: false }, { name: 'Pemain 2', ...TOKENS[1], pos: 0, score: 0, cpu: false }]
      : [{ name: 'Anda', ...TOKENS[0], pos: 0, score: 0, cpu: false }, { name: 'Komputer', ...TOKENS[2], pos: 0, score: 0, cpu: true }];
    setMode(m); setPlayers(ps); setTurn(0); setWinner(null); setDice(1);
    setMsg({ text: `${ps[0].name}, tekan dadu untuk bermula!`, tone: 'info' });
    track('game_play', 'dam-ular');
  };

  const setPos = (i: number, pos: number, addScore = 0) =>
    setPlayers((ps) => ps.map((p, j) => (j === i ? { ...p, pos, score: p.score + addScore } : p)));

  const askQuestion = useCallback((cpu: boolean) => new Promise<boolean>((resolve) => {
    if (qPool.current.length === 0) qPool.current = shuffle(KID_QUESTIONS);
    const q = qPool.current.pop()!;
    resolveQ.current = resolve;
    setQuestion({ q, picked: null, cpu });
    if (cpu) {
      setTimeout(() => {
        const pick = Math.random() < 0.7 ? q.answer : (q.answer + 1) % q.options.length;
        setQuestion((cur) => (cur ? { ...cur, picked: pick } : cur));
      }, 1300);
    }
  }), []);

  const answer = (i: number) => {
    if (!question || question.picked !== null) return;
    setQuestion({ ...question, picked: i });
    play(i === question.q.answer ? 'correct' : 'wrong');
  };
  const closeQuestion = () => {
    if (!question || question.picked === null) return;
    const ok = question.picked === question.q.answer;
    setQuestion(null);
    resolveQ.current?.(ok);
  };
  useEffect(() => {
    if (question?.cpu && question.picked !== null) {
      play(question.picked === question.q.answer ? 'correct' : 'wrong');
      const t = setTimeout(closeQuestion, 2600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.picked]);

  const roll = useCallback(async () => {
    if (busy || winner || !players.length) return;
    setBusy(true);
    setRolling(true);
    play('roll');
    for (let i = 0; i < 8; i++) { setDice(1 + Math.floor(Math.random() * 6)); await sleep(80); }
    const v = 1 + Math.floor(Math.random() * 6);
    setDice(v);
    setRolling(false);
    const i = turn;
    const p = playersRef.current[i];
    if (p.pos + v > 100) {
      setMsg({ text: `${p.name} mendapat ${v}. Perlu tepat ${100 - p.pos} untuk sampai ke petak 100!`, tone: 'info' });
      await sleep(900);
    } else {
      setMsg({ text: `${p.name} mendapat ${v}!`, tone: 'info' });
      let pos = p.pos;
      for (let s = 0; s < v; s++) { pos++; setPos(i, pos); play('step'); await sleep(230); }
      const ladder = ladderAt.get(pos), snake = snakeAt.get(pos);
      if (ladder) {
        await sleep(250);
        play('up');
        setMsg({ text: `${ladder.emoji} Tangga! ${ladder.label} – naik ke petak ${ladder.to}. (+5 mata)`, tone: 'up' });
        setPos(i, ladder.to, 5);
        pos = ladder.to;
        await sleep(1300);
      } else if (snake) {
        await sleep(250);
        play('down');
        setMsg({ text: `${snake.emoji} Ular! ${snake.label} meningkatkan risiko penyakit – turun ke petak ${snake.to}.`, tone: 'down' });
        setPos(i, snake.to);
        pos = snake.to;
        await sleep(1500);
      } else if (QUESTION_SQUARES.includes(pos)) {
        setMsg({ text: `❓ Petak cabaran kesihatan untuk ${p.name}!`, tone: 'q' });
        await sleep(400);
        const ok = await askQuestion(p.cpu);
        if (ok) setPlayers((ps) => ps.map((pl, j) => (j === i ? { ...pl, score: pl.score + 10 } : pl)));
        setMsg({ text: ok ? `✅ Betul! ${p.name} mendapat +10 mata.` : `📘 Tidak mengapa – teruskan belajar!`, tone: ok ? 'up' : 'info' });
        await sleep(600);
      }
      if (pos === 100) {
        const final = playersRef.current[i];
        setWinner(final);
        play('win');
        const a = recordGame('dam-ular', final.score);
        if (!final.cpu) awardBadge('healthy-adventurer');
        if (a.gamesPlayed['dam-ular'] >= 3) awardBadge('health-explorer');
        setBusy(false);
        return;
      }
    }
    const next = playersRef.current.length > 1 ? (i + 1) % playersRef.current.length : i;
    setTurn(next);
    setMsg((m) => ({ ...m, text: `${m.text}  ➜ Giliran ${playersRef.current[next].name}.` }));
    setBusy(false);
  }, [busy, winner, players.length, turn, play, ladderAt, snakeAt, askQuestion]);

  // Giliran komputer
  useEffect(() => {
    if (!busy && !winner && players[turn]?.cpu && !question) {
      const t = setTimeout(roll, 1000);
      return () => clearTimeout(t);
    }
  }, [busy, winner, players, turn, roll, question]);

  const cells = useMemo(() => {
    const out: number[] = [];
    for (let dr = 0; dr < 10; dr++) {
      const row = 9 - dr;
      for (let c = 0; c < 10; c++) out.push(row % 2 === 0 ? row * 10 + c + 1 : row * 10 + (9 - c) + 1);
    }
    return out;
  }, []);

  if (!mode) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="card p-6 text-center sm:p-10">
          <p className="text-6xl" aria-hidden>🎲🪜🐍</p>
          <h2 className="mt-4 text-3xl">Pilih mod permainan</h2>
          <p className="mt-2 text-muted">Tangga mewakili amalan kesihatan yang baik. Ular mewakili tabiat yang meningkatkan risiko penyakit. Jawab soalan di petak ❓ untuk mata bonus!</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <button className="btn-primary flex-col !py-5" onClick={() => start('solo')}><User className="h-7 w-7" aria-hidden /> Seorang pemain</button>
            <button className="btn-accent flex-col !py-5" onClick={() => start('duo')}><Users className="h-7 w-7" aria-hidden /> 2 pemain</button>
            <button className="btn flex-col bg-violet-600 !py-5 text-white hover:bg-violet-700" onClick={() => start('cpu')}><Bot className="h-7 w-7" aria-hidden /> Lawan komputer</button>
          </div>
        </div>
      </div>
    );
  }

  const cur = players[turn];
  const toneCls = { info: 'bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100', up: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100', down: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100', q: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100' }[msg.tone];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,640px)_1fr] lg:items-start">
      <div className="relative mx-auto aspect-square w-full max-w-[640px] select-none overflow-hidden rounded-3xl border-4 border-brand-700 bg-white shadow-lift" aria-hidden>
        <div className="grid h-full w-full grid-cols-10 grid-rows-[repeat(10,minmax(0,1fr))]">
          {cells.map((n) => {
            const isL = ladderAt.has(n), isS = snakeAt.has(n), isQ = QUESTION_SQUARES.includes(n);
            const base = (Math.floor((n - 1) / 10) + n) % 2 === 0 ? 'bg-brand-50' : 'bg-leaf-50';
            const bg = isL ? 'bg-emerald-200' : isS ? 'bg-rose-200' : isQ ? 'bg-amber-200' : n === 100 ? 'bg-sunset-200' : base;
            return (
              <div key={n} className={`relative border border-white/70 ${bg}`}>
                <span className="absolute left-0.5 top-0 text-[9px] font-bold text-ink-600 sm:left-1 sm:text-xs">{n}</span>
                <span className="absolute inset-0 grid place-items-center text-sm sm:text-xl">
                  {isL ? ladderAt.get(n)!.emoji : isS ? snakeAt.get(n)!.emoji : isQ ? '❓' : n === 100 ? '🏆' : ''}
                </span>
              </div>
            );
          })}
        </div>
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
          {LADDERS.map((l) => <Ladder key={l.from} {...l} />)}
          {SNAKES.map((s, i) => <Snake key={s.from} {...s} i={i} />)}
        </svg>
        {players.map((p, i) => {
          const { x, y } = p.pos === 0 ? { x: -6, y: 95 } : cellXY(p.pos);
          const off = players.length > 1 ? (i === 0 ? -2 : 2) : 0;
          return (
            <div key={i} className="absolute z-10 grid h-[8%] w-[8%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white text-base shadow-lg transition-all duration-200 ease-out sm:text-2xl"
              style={{ left: `${x + off}%`, top: `${y + off}%`, background: p.color, opacity: p.pos === 0 ? 0 : 1 }}>
              {p.emoji}
            </div>
          );
        })}
      </div>

      <div className="space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted">Giliran</p>
              <p className="flex items-center gap-2 truncate text-2xl font-extrabold"><span aria-hidden>{cur?.emoji}</span> {cur?.name}</p>
            </div>
            <MuteButton muted={muted} toggle={toggle} />
          </div>
          <div className="mt-4 flex items-center gap-4">
            <Dice value={dice} rolling={rolling} />
            <button type="button" onClick={roll} disabled={busy || !!winner || cur?.cpu} className="btn-accent flex-1 !py-4 text-xl">
              🎲 {cur?.cpu ? 'Komputer bermain…' : 'Lempar dadu'}
            </button>
          </div>
          <p className={`mt-4 rounded-2xl p-3 text-[0.95rem] font-medium ${toneCls}`} role="status" aria-live="polite">{msg.text}</p>
        </div>

        <div className="card p-5">
          <p className="mb-3 font-bold">Skor</p>
          <ul className="space-y-2">
            {players.map((p, i) => (
              <li key={i} className={`flex items-center justify-between rounded-2xl px-3 py-2 ${i === turn ? 'bg-brand-50 ring-2 ring-brand-300 dark:bg-brand-950' : ''}`}>
                <span className="flex items-center gap-2 font-semibold"><span className="grid h-8 w-8 place-items-center rounded-full text-lg" style={{ background: p.color }}>{p.emoji}</span>{p.name}</span>
                <span className="text-sm text-muted">Petak <strong className="text-[rgb(var(--text))]">{p.pos || '–'}</strong> · <Star className="inline h-4 w-4 text-amber-500" aria-hidden /> {p.score}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => start(mode)}><RotateCcw className="h-4 w-4" aria-hidden /> Mula semula</button>
            <button className="btn-ghost" onClick={() => setMode(null)}>Tukar mod</button>
          </div>
        </div>

        <details className="card p-5">
          <summary className="cursor-pointer font-bold">Panduan tangga & ular</summary>
          <ul className="mt-3 space-y-1.5 text-sm">
            {LADDERS.map((l) => <li key={l.from} className="flex gap-2"><ArrowUp className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {l.from}→{l.to}: {l.label}</li>)}
            {SNAKES.map((s) => <li key={s.from} className="flex gap-2"><ArrowDown className="h-4 w-4 shrink-0 text-rose-600" aria-hidden /> {s.from}→{s.to}: {s.label}</li>)}
            <li className="flex gap-2"><HelpCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden /> Petak ❓: soalan kesihatan (+10 mata jika betul)</li>
          </ul>
        </details>
      </div>

      <Modal open={!!question} label="Soalan kesihatan">
        {question && (
          <div>
            <p className="chip mb-3 bg-amber-100 text-amber-900">❓ Cabaran Kesihatan {question.cpu ? '· Komputer menjawab' : ''}</p>
            <h3 className="text-xl">{question.q.q}</h3>
            <div className="mt-4 grid gap-2">
              {question.q.options.map((o, i) => {
                const done = question.picked !== null;
                const cls = !done ? 'btn-ghost justify-start' : i === question.q.answer ? 'btn justify-start bg-emerald-700 text-white' : i === question.picked ? 'btn justify-start bg-rose-600 text-white' : 'btn-ghost justify-start opacity-60';
                return <button key={o} className={cls} disabled={done || question.cpu} onClick={() => answer(i)}>{o}</button>;
              })}
            </div>
            {question.picked !== null && (
              <div className="mt-4 rounded-2xl bg-brand-50 p-4 text-brand-900 dark:bg-brand-950 dark:text-brand-100">
                <p className="font-bold">{question.picked === question.q.answer ? '🎉 Betul!' : '📘 Jawapan yang betul: ' + question.q.options[question.q.answer]}</p>
                <p className="mt-1 text-sm">{question.q.explain}</p>
                {!question.cpu && <button className="btn-primary mt-4 w-full" onClick={closeQuestion}>Teruskan</button>}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!winner} label="Permainan tamat" onClose={() => setWinner(null)}>
        {winner && (
          <div className="text-center">
            <Trophy className="mx-auto h-16 w-16 text-amber-500" aria-hidden />
            <h3 className="mt-3 text-3xl">{winner.cpu ? 'Komputer menang!' : `Tahniah, ${winner.name}!`}</h3>
            <p className="mt-2 text-muted">{winner.cpu ? 'Cuba lagi – amalkan tabiat sihat dan elak ular!' : 'Anda telah sampai ke petak 100 dengan amalan kesihatan yang baik.'}</p>
            <p className="mt-3 text-lg font-bold">⭐ {winner.score} mata</p>
            <div className="mt-6 flex justify-center gap-2">
              <button className="btn-primary" onClick={() => start(mode)}><RotateCcw className="h-4 w-4" aria-hidden /> Main semula</button>
              <button className="btn-ghost" onClick={() => setMode(null)}>Tukar mod</button>
            </div>
          </div>
        )}
      </Modal>
      <Confetti show={!!winner && !winner.cpu} />
    </div>
  );
}
