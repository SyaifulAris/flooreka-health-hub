'use client';
import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Check, Eye, Lightbulb, Heart, ChevronRight } from 'lucide-react';
import { WORD_THEMES } from '@/content/games';
import { Confetti, MuteButton, shuffle, useSound } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

type Word = { w: string; clue: string };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MODES = [
  { id: 'cari', name: 'Cari Kata', emoji: '🔎' },
  { id: 'silang', name: 'Silang Kata', emoji: '✏️' },
  { id: 'susun', name: 'Susun Perkataan', emoji: '🔀' },
  { id: 'teka', name: 'Teka Istilah', emoji: '❓' },
] as const;
type ModeId = (typeof MODES)[number]['id'];

/* ================================ CARI KATA ================================ */
function buildSearch(words: string[], size = 10) {
  const dirs = [[0, 1], [1, 0], [1, 1]];
  for (let attempt = 0; attempt < 50; attempt++) {
    const g: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
    const placed: { w: string; cells: [number, number][] }[] = [];
    let ok = true;
    for (const w of [...words].sort((a, b) => b.length - a.length)) {
      let done = false;
      for (let t = 0; t < 200 && !done; t++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const r = Math.floor(Math.random() * (size - (dr ? w.length : 0) + (dr ? 0 : 0)) );
        const c = Math.floor(Math.random() * (size - (dc ? w.length : 0)));
        if (r + dr * (w.length - 1) >= size || c + dc * (w.length - 1) >= size) continue;
        const cells: [number, number][] = [];
        let fits = true;
        for (let i = 0; i < w.length; i++) {
          const rr = r + dr * i, cc = c + dc * i;
          if (g[rr][cc] && g[rr][cc] !== w[i]) { fits = false; break; }
          cells.push([rr, cc]);
        }
        if (!fits) continue;
        cells.forEach(([rr, cc], i) => (g[rr][cc] = w[i]));
        placed.push({ w, cells });
        done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (ok) {
      for (const row of g) for (let c = 0; c < size; c++) if (!row[c]) row[c] = ABC[Math.floor(Math.random() * 26)];
      return { g, placed };
    }
  }
  return { g: [] as string[][], placed: [] as { w: string; cells: [number, number][] }[] };
}

function WordSearch({ words, onWin, play }: { words: Word[]; onWin: () => void; play: (s: 'correct' | 'wrong' | 'pop' | 'win') => void }) {
  const [seed, setSeed] = useState(0);
  const { g, placed } = useMemo(() => buildSearch(words.map((w) => w.w)), [words, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [start, setStart] = useState<[number, number] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => { setFound([]); setStart(null); }, [g]);
  const foundCells = new Set(placed.filter((p) => found.includes(p.w)).flatMap((p) => p.cells.map(([r, c]) => `${r},${c}`)));
  const tap = (r: number, c: number) => {
    if (!start) { setStart([r, c]); play('pop'); return; }
    const [r0, c0] = start;
    setStart(null);
    const hit = placed.find((p) => {
      const a = p.cells[0], b = p.cells[p.cells.length - 1];
      return (a[0] === r0 && a[1] === c0 && b[0] === r && b[1] === c) || (b[0] === r0 && b[1] === c0 && a[0] === r && a[1] === c);
    });
    if (hit && !found.includes(hit.w)) {
      const n = [...found, hit.w];
      setFound(n);
      play('correct');
      if (n.length === placed.length) onWin();
    } else play('wrong');
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[auto_1fr]">
      <div className="mx-auto grid w-full max-w-[460px] grid-cols-10 gap-1 rounded-3xl bg-rose-100 p-2 dark:bg-rose-950">
        {g.map((row, r) => row.map((ch, c) => {
          const isStart = start && start[0] === r && start[1] === c;
          const isFound = foundCells.has(`${r},${c}`);
          return (
            <button key={`${r}-${c}`} onClick={() => tap(r, c)} aria-label={`Huruf ${ch}, baris ${r + 1}, lajur ${c + 1}`}
              className={`grid aspect-square place-items-center rounded-lg text-base font-extrabold sm:text-xl ${isStart ? 'bg-amber-400 text-white' : isFound ? 'bg-emerald-600 text-white' : 'bg-white text-ink-800 hover:bg-rose-50 dark:bg-ink-800 dark:text-white'}`}>
              {ch}
            </button>
          );
        }))}
      </div>
      <div>
        <p className="text-sm text-muted">Sentuh huruf <strong>pertama</strong>, kemudian huruf <strong>terakhir</strong> sesuatu perkataan. Perkataan tersusun mendatar, menegak atau menyerong.</p>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {words.map((w) => (
            <li key={w.w} className={`rounded-xl px-3 py-2 font-bold ${found.includes(w.w) ? 'bg-emerald-100 text-emerald-800 line-through dark:bg-emerald-950 dark:text-emerald-200' : 'bg-[rgb(var(--surface))] ring-1 ring-[rgb(var(--line))]'}`}>{w.w}</li>
          ))}
        </ul>
        <button className="btn-ghost mt-4" onClick={() => setSeed((s) => s + 1)}><RotateCcw className="h-4 w-4" aria-hidden /> Grid baharu</button>
      </div>
    </div>
  );
}

/* ================================ SILANG KATA ================================ */
type Placed = { w: string; clue: string; r: number; c: number; dir: 'A' | 'D'; num?: number };
function buildCrossword(words: Word[]) {
  const grid = new Map<string, { ch: string; dirs: Set<string> }>();
  const out: Placed[] = [];
  const key = (r: number, c: number) => `${r},${c}`;
  const fits = (w: string, r: number, c: number, dir: 'A' | 'D') => {
    const dr = dir === 'D' ? 1 : 0, dc = dir === 'A' ? 1 : 0;
    if (grid.has(key(r - dr, c - dc)) || grid.has(key(r + dr * w.length, c + dc * w.length))) return false;
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = r + dr * i, cc = c + dc * i, cell = grid.get(key(rr, cc));
      if (cell) {
        if (cell.ch !== w[i] || cell.dirs.has(dir)) return false;
        cross++;
      } else {
        // tiada huruf bersebelahan secara selari
        if (grid.has(key(rr + dc, cc + dr)) || grid.has(key(rr - dc, cc - dr))) return false;
      }
    }
    return out.length === 0 || cross > 0;
  };
  const put = (p: Placed) => {
    const dr = p.dir === 'D' ? 1 : 0, dc = p.dir === 'A' ? 1 : 0;
    for (let i = 0; i < p.w.length; i++) {
      const k = key(p.r + dr * i, p.c + dc * i);
      const cell = grid.get(k) || { ch: p.w[i], dirs: new Set<string>() };
      cell.dirs.add(p.dir);
      grid.set(k, cell);
    }
    out.push(p);
  };
  const sorted = [...words].sort((a, b) => b.w.length - a.w.length);
  put({ ...sorted[0], r: 0, c: 0, dir: 'A' });
  for (const wd of sorted.slice(1)) {
    let best: Placed | null = null;
    for (const [k, cell] of grid) {
      const [r, c] = k.split(',').map(Number);
      for (let i = 0; i < wd.w.length && !best; i++) {
        if (wd.w[i] !== cell.ch) continue;
        for (const dir of ['A', 'D'] as const) {
          if (cell.dirs.has(dir)) continue;
          const sr = dir === 'D' ? r - i : r, sc = dir === 'A' ? c - i : c;
          if (fits(wd.w, sr, sc, dir)) { best = { ...wd, r: sr, c: sc, dir }; break; }
        }
      }
      if (best) break;
    }
    if (best) put(best);
  }
  const rs = [...grid.keys()].map((k) => Number(k.split(',')[0])), cs = [...grid.keys()].map((k) => Number(k.split(',')[1]));
  const minR = Math.min(...rs), minC = Math.min(...cs);
  const rows = Math.max(...rs) - minR + 1, cols = Math.max(...cs) - minC + 1;
  out.forEach((p) => { p.r -= minR; p.c -= minC; });
  const starts = [...new Set(out.map((p) => `${p.r},${p.c}`))].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
  out.forEach((p) => (p.num = starts.indexOf(`${p.r},${p.c}`) + 1));
  const sol: Record<string, string> = {};
  out.forEach((p) => { for (let i = 0; i < p.w.length; i++) sol[key(p.r + (p.dir === 'D' ? i : 0), p.c + (p.dir === 'A' ? i : 0))] = p.w[i]; });
  return { placed: out, rows, cols, sol };
}

function Crossword({ words, onWin, play }: { words: Word[]; onWin: () => void; play: (s: 'correct' | 'wrong' | 'pop' | 'win') => void }) {
  const cw = useMemo(() => buildCrossword(shuffle(words).slice(0, 7)), [words]);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  useEffect(() => { setVals({}); setChecked(false); }, [cw]);
  const nums = new Map(cw.placed.map((p) => [`${p.r},${p.c}`, p.num!]));
  const check = () => {
    setChecked(true);
    const all = Object.entries(cw.sol).every(([k, v]) => vals[k] === v);
    play(all ? 'win' : 'wrong');
    if (all) onWin();
  };
  const move = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    document.getElementById(`cw-${r + d[0]}-${c + d[1]}`)?.focus();
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      <div className="mx-auto overflow-x-auto">
        <div className="grid gap-0.5 rounded-2xl bg-ink-800 p-1" style={{ gridTemplateColumns: `repeat(${cw.cols}, minmax(30px, 40px))` }}>
          {Array.from({ length: cw.rows * cw.cols }, (_, i) => {
            const r = Math.floor(i / cw.cols), c = i % cw.cols, k = `${r},${c}`;
            if (!cw.sol[k]) return <div key={k} className="aspect-square bg-ink-800" />;
            const wrong = checked && vals[k] && vals[k] !== cw.sol[k];
            const right = checked && vals[k] === cw.sol[k];
            return (
              <div key={k} className="relative aspect-square">
                {nums.has(k) && <span className="pointer-events-none absolute left-0.5 top-0 text-[9px] font-bold text-ink-500">{nums.get(k)}</span>}
                <input id={`cw-${r}-${c}`} maxLength={1} value={vals[k] || ''} aria-label={`Petak baris ${r + 1} lajur ${c + 1}`}
                  onKeyDown={(e) => move(r, c, e)}
                  onChange={(e) => { const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); setVals((x) => ({ ...x, [k]: v })); setChecked(false); }}
                  className={`h-full w-full rounded-sm text-center text-lg font-extrabold uppercase outline-none focus:bg-amber-100 ${wrong ? 'bg-rose-200 text-rose-900' : right ? 'bg-emerald-200 text-emerald-900' : 'bg-white text-ink-900'}`} />
              </div>
            );
          })}
        </div>
      </div>
      <div className="space-y-4">
        {(['A', 'D'] as const).map((dir) => (
          <div key={dir}>
            <p className="font-bold">{dir === 'A' ? 'Mendatar' : 'Menurun'}</p>
            <ul className="mt-1 space-y-1 text-[0.95rem]">
              {cw.placed.filter((p) => p.dir === dir).sort((a, b) => a.num! - b.num!).map((p) => <li key={p.w}><strong>{p.num}.</strong> {p.clue} <span className="text-muted">({p.w.length})</span></li>)}
            </ul>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={check}><Check className="h-4 w-4" aria-hidden /> Semak</button>
          <button className="btn-ghost" onClick={() => { setVals({ ...cw.sol }); setChecked(true); }}><Eye className="h-4 w-4" aria-hidden /> Tunjuk jawapan</button>
        </div>
      </div>
    </div>
  );
}

/* ============================ SUSUN & TEKA ============================ */
function Scramble({ words, onWin, play }: { words: Word[]; onWin: () => void; play: (s: 'correct' | 'wrong' | 'pop' | 'win') => void }) {
  const list = useMemo(() => shuffle(words).slice(0, 6), [words]);
  const [i, setI] = useState(0);
  const [tiles, setTiles] = useState<{ ch: string; k: number; used: boolean }[]>([]);
  const [ans, setAns] = useState<number[]>([]);
  const [state, setState] = useState<'play' | 'ok' | 'bad'>('play');
  const [score, setScore] = useState(0);
  const w = list[i];
  useEffect(() => {
    if (!w) return;
    let s = shuffle(w.w.split(''));
    if (s.join('') === w.w && w.w.length > 1) s = [...s.slice(1), s[0]];
    setTiles(s.map((ch, k) => ({ ch, k, used: false }))); setAns([]); setState('play');
  }, [w]);
  useEffect(() => { setI(0); setScore(0); }, [list]);
  if (!w) {
    return (
      <div className="text-center">
        <p className="text-3xl font-extrabold">Skor: {score}/{list.length}</p>
        <button className="btn-primary mt-4" onClick={() => { setI(0); setScore(0); }}><RotateCcw className="h-4 w-4" aria-hidden /> Main semula</button>
      </div>
    );
  }
  const add = (k: number) => { if (state !== 'play') return; play('pop'); setAns((a) => [...a, k]); setTiles((t) => t.map((x) => (x.k === k ? { ...x, used: true } : x))); };
  const remove = (k: number) => { if (state !== 'play') return; setAns((a) => a.filter((x) => x !== k)); setTiles((t) => t.map((x) => (x.k === k ? { ...x, used: false } : x))); };
  const check = () => {
    const guess = ans.map((k) => tiles.find((t) => t.k === k)!.ch).join('');
    if (guess === w.w) { setState('ok'); setScore((s) => s + 1); play('correct'); } else { setState('bad'); play('wrong'); }
  };
  const next = () => { if (i + 1 >= list.length) onWin(); setI(i + 1); };
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm text-muted">Perkataan {i + 1}/{list.length} · Skor {score}</p>
      <p className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-2 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100"><Lightbulb className="h-4 w-4" aria-hidden /> {w.clue}</p>
      <div className="mt-6 flex min-h-[64px] flex-wrap justify-center gap-2" aria-label="Jawapan anda">
        {ans.map((k) => (
          <button key={k} onClick={() => remove(k)} className={`grid h-14 w-12 place-items-center rounded-xl text-2xl font-extrabold text-white ${state === 'ok' ? 'bg-emerald-600' : state === 'bad' ? 'bg-rose-600' : 'bg-brand-600'}`}>{tiles.find((t) => t.k === k)?.ch}</button>
        ))}
        {Array.from({ length: w.w.length - ans.length }, (_, j) => <span key={j} className="h-14 w-12 rounded-xl border-2 border-dashed border-brand-300" />)}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {tiles.map((t) => (
          <button key={t.k} onClick={() => add(t.k)} disabled={t.used} className="grid h-14 w-12 place-items-center rounded-xl bg-white text-2xl font-extrabold shadow-soft ring-1 ring-brand-200 disabled:opacity-20 dark:bg-ink-800">{t.ch}</button>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {state === 'play' && <button className="btn-primary" onClick={check} disabled={ans.length !== w.w.length}><Check className="h-4 w-4" aria-hidden /> Semak</button>}
        {state === 'bad' && <p className="font-semibold text-rose-600">Jawapan: {w.w}</p>}
        {state !== 'play' && <button className="btn-primary" onClick={next}>Seterusnya <ChevronRight className="h-4 w-4" aria-hidden /></button>}
      </div>
    </div>
  );
}

function Guess({ words, onWin, play }: { words: Word[]; onWin: () => void; play: (s: 'correct' | 'wrong' | 'pop' | 'win') => void }) {
  const list = useMemo(() => shuffle(words).slice(0, 5), [words]);
  const [i, setI] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  useEffect(() => { setI(0); setScore(0); setGuessed([]); }, [list]);
  const w = list[i];
  if (!w) {
    return (
      <div className="text-center">
        <p className="text-3xl font-extrabold">Skor: {score}/{list.length}</p>
        <button className="btn-primary mt-4" onClick={() => { setI(0); setScore(0); setGuessed([]); }}><RotateCcw className="h-4 w-4" aria-hidden /> Main semula</button>
      </div>
    );
  }
  const lives = 6 - guessed.filter((g) => !w.w.includes(g)).length;
  const solved = w.w.split('').every((ch) => guessed.includes(ch));
  const lost = lives <= 0;
  const press = (ch: string) => {
    if (solved || lost || guessed.includes(ch)) return;
    const n = [...guessed, ch];
    setGuessed(n);
    if (w.w.includes(ch)) {
      play('pop');
      if (w.w.split('').every((c) => n.includes(c))) { play('correct'); setScore((s) => s + 1); }
    } else play('wrong');
  };
  const next = () => { if (i + 1 >= list.length) onWin(); setI(i + 1); setGuessed([]); };
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="flex items-center justify-center gap-3 text-sm text-muted">
        <span>Istilah {i + 1}/{list.length}</span>
        <span className="inline-flex gap-0.5" aria-label={`${lives} nyawa`}>{Array.from({ length: 6 }, (_, j) => <Heart key={j} className={`h-5 w-5 ${j < lives ? 'fill-rose-500 text-rose-500' : 'text-ink-300'}`} aria-hidden />)}</span>
      </div>
      <p className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-2 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100"><Lightbulb className="h-4 w-4" aria-hidden /> {w.clue}</p>
      <p className="mt-6 flex flex-wrap justify-center gap-2 text-3xl font-extrabold" aria-live="polite">
        {w.w.split('').map((ch, j) => <span key={j} className="grid h-14 w-11 place-items-center border-b-4 border-brand-500">{guessed.includes(ch) || lost ? ch : ''}</span>)}
      </p>
      {solved || lost ? (
        <div className="mt-6">
          <p className={`text-lg font-bold ${solved ? 'text-emerald-600' : 'text-rose-600'}`}>{solved ? '🎉 Betul!' : `Jawapan: ${w.w}`}</p>
          <button className="btn-primary mt-3" onClick={next}>Seterusnya <ChevronRight className="h-4 w-4" aria-hidden /></button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-7 gap-1.5 sm:grid-cols-9">
          {ABC.split('').map((ch) => (
            <button key={ch} onClick={() => press(ch)} disabled={guessed.includes(ch)}
              className={`h-12 rounded-xl text-lg font-bold ${guessed.includes(ch) ? (w.w.includes(ch) ? 'bg-emerald-200 text-emerald-900' : 'bg-ink-200 text-ink-500 dark:bg-ink-700') : 'bg-white shadow-soft ring-1 ring-brand-200 hover:bg-brand-50 dark:bg-ink-800'}`}>{ch}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================== UTAMA ================================== */
export default function WordPuzzle() {
  const { play, muted, toggle } = useSound();
  const [mode, setMode] = useState<ModeId>('cari');
  const [theme, setTheme] = useState(WORD_THEMES[0].id);
  const [round, setRound] = useState(0);
  const [win, setWin] = useState(false);
  const words = useMemo(() => WORD_THEMES.find((t) => t.id === theme)!.words, [theme, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { track('game_play', 'teka-kata'); }, []);
  const onWin = () => {
    setWin(true); play('win');
    recordGame(`teka-kata-${mode}`, 100);
    awardBadge('word-wizard');
    setTimeout(() => setWin(false), 3500);
  };
  const Comp = { cari: WordSearch, silang: Crossword, susun: Scramble, teka: Guess }[mode];
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="card space-y-4 p-4 sm:p-5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="Jenis permainan">
          {MODES.map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}
              className={`shrink-0 rounded-2xl px-4 py-3 font-bold ${mode === m.id ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-900 dark:bg-rose-950 dark:text-rose-100'}`}>
              <span aria-hidden>{m.emoji}</span> {m.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">Tema:</span>
          {WORD_THEMES.map((t) => (
            <button key={t.id} aria-pressed={theme === t.id} onClick={() => { setTheme(t.id); setRound((r) => r + 1); }}
              className={`chip border ${theme === t.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-line'}`}>{t.name}</button>
          ))}
          <span className="ml-auto"><MuteButton muted={muted} toggle={toggle} /></span>
        </div>
      </div>
      <div className="card p-4 sm:p-6" role="tabpanel">
        <Comp key={`${mode}-${theme}-${round}`} words={words} onWin={onWin} play={play} />
      </div>
      {win && <p className="text-center text-xl font-extrabold text-emerald-600" role="status">🎉 Tahniah! Anda menyelesaikan cabaran ini.</p>}
      <Confetti show={win} />
    </div>
  );
}
