'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Timer, Play, RotateCcw, CalendarDays, Trophy, CheckCircle2, XCircle, ListChecks, Sparkles } from 'lucide-react';
import { QUIZ, QUIZ_CATEGORIES, LEVELS } from '@/content/quiz';
import type { QuizCategory, QuizQuestion } from '@/lib/types';
import { useExtraQuiz } from '@/lib/remote';
import { Confetti, MuteButton, useSound } from '../games/kit';
import { Icon } from '../ui/Icon';
import { awardBadge, getAchievements, save, ACH_KEY } from '@/lib/storage';
import { track } from '@/lib/analytics';
import { BADGES } from '../games/Achievements';

type Setup = { cat: QuizCategory | 'semua'; level: 0 | 1 | 2 | 3; count: number; timer: boolean; daily?: boolean };
type Item = QuizQuestion & { order: number[] };
type Answer = { picked: number | null; correct: boolean };

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuf = <T,>(a: T[], r = Math.random) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const todayKey = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
const PER_Q = 20;

export function QuizApp() {
  const { play, muted, toggle } = useSound();
  const { data: extra } = useExtraQuiz();
  const bank = useMemo(() => [...QUIZ, ...extra], [extra]);
  const [setup, setSetup] = useState<Setup>({ cat: 'semua', level: 0, count: 10, timer: false });
  const [items, setItems] = useState<Item[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [phase, setPhase] = useState<'setup' | 'play' | 'result'>('setup');
  const [left, setLeft] = useState(PER_Q);
  const [dailyDone, setDailyDone] = useState(false);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [showReview, setShowReview] = useState(false);
  const autoStarted = useRef(false);

  useEffect(() => {
    setDailyDone(getAchievements().dailyDone === todayKey());
    if (!autoStarted.current && new URLSearchParams(window.location.search).get('harian') === '1') {
      autoStarted.current = true;
      startDaily();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = (s: Setup, pool: QuizQuestion[], r = Math.random) => {
    const list = shuf(pool, r).slice(0, s.count).map((q) => ({ ...q, order: shuf(q.options.map((_, i) => i), r) }));
    setSetup(s); setItems(list); setIdx(0); setAnswers([]); setLeft(PER_Q); setNewBadges([]); setShowReview(false); setPhase('play');
  };
  const start = (s: Setup = setup) => {
    const pool = bank.filter((q) => (s.cat === 'semua' || q.category === s.cat) && (s.level === 0 || q.level === s.level));
    begin(s, pool.length ? pool : bank);
  };
  function startDaily() {
    const seed = Number(todayKey().replace(/-/g, ''));
    begin({ cat: 'semua', level: 0, count: 5, timer: true, daily: true }, QUIZ, rng(seed));
  }

  const cur = items[idx];
  const answered = answers[idx];

  const pick = (opt: number | null) => {
    if (!cur || answered) return;
    const correct = opt === cur.answer;
    play(correct ? 'correct' : 'wrong');
    setAnswers((a) => { const n = [...a]; n[idx] = { picked: opt, correct }; return n; });
  };

  useEffect(() => {
    if (phase !== 'play' || !setup.timer || answered) return;
    if (left <= 0) { pick(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, setup.timer, left, answered]);

  const next = () => {
    if (idx + 1 < items.length) { setIdx(idx + 1); setLeft(PER_Q); return; }
    finish();
  };

  const finish = () => {
    const score = answers.filter((a) => a?.correct).length;
    const pct = Math.round((score / items.length) * 100);
    const a = getAchievements();
    a.quizzesDone += 1;
    const key = setup.daily ? 'harian' : `${setup.cat}-${setup.level}`;
    a.bestScores[`kuiz-${key}`] = Math.max(a.bestScores[`kuiz-${key}`] || 0, pct);
    if (setup.daily) { a.dailyStreak = a.dailyDone === new Date(Date.now() - 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }) ? (a.dailyStreak || 0) + 1 : 1; a.dailyDone = todayKey(); }
    save(ACH_KEY, a);
    const got: string[] = [];
    const tryBadge = (id: string) => awardBadge(id) && got.push(id);
    tryBadge('health-explorer');
    if (setup.daily) { tryBadge('daily-streak'); setDailyDone(true); }
    if (pct >= 80 && setup.cat === 'pemakanan') tryBadge('nutrition-champion');
    if (pct >= 80 && setup.cat === 'berjangkit') tryBadge('dengue-fighter');
    if (pct >= 80 && setup.cat === 'ubat') tryBadge('hygiene-hero');
    if (pct === 100 && setup.level === 3 && items.length >= 5) tryBadge('flooreka-champion');
    setNewBadges(got);
    track('quiz_complete', setup.daily ? 'harian' : setup.cat, pct);
    if (pct >= 80) play('win');
    setPhase('result');
  };

  if (phase === 'setup') {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card p-6 sm:p-8">
          <h2 className="text-2xl">Sediakan kuiz anda</h2>
          <fieldset className="mt-5">
            <legend className="label">Kategori</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[{ id: 'semua' as const, name: 'Semua kategori', icon: 'Sparkles' }, ...QUIZ_CATEGORIES].map((c) => (
                <button key={c.id} type="button" aria-pressed={setup.cat === c.id} onClick={() => setSetup({ ...setup, cat: c.id })}
                  className={`flex min-h-[56px] items-center gap-2 rounded-2xl border px-3 py-2 text-left text-sm font-semibold transition ${setup.cat === c.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-line hover:bg-brand-50 dark:hover:bg-brand-950'}`}>
                  <Icon name={c.icon} className="h-5 w-5 shrink-0" /> {c.name}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="label">Tahap</legend>
              <div className="grid grid-cols-2 gap-2">
                {[{ id: 0, name: 'Campuran' }, ...LEVELS].map((l) => (
                  <button key={l.id} type="button" aria-pressed={setup.level === l.id} onClick={() => setSetup({ ...setup, level: l.id as Setup['level'] })}
                    className={`min-h-[48px] rounded-2xl px-3 font-semibold ${setup.level === l.id ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-900 dark:bg-violet-950 dark:text-violet-100'}`}>{l.name}</button>
                ))}
              </div>
            </fieldset>
            <div className="space-y-3">
              <label className="block">
                <span className="label">Bilangan soalan</span>
                <select className="input" value={setup.count} onChange={(e) => setSetup({ ...setup, count: Number(e.target.value) })}>
                  {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} soalan</option>)}
                </select>
              </label>
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl border px-4 border-line">
                <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={setup.timer} onChange={(e) => setSetup({ ...setup, timer: e.target.checked })} />
                <Timer className="h-5 w-5" aria-hidden /> Pemasa ({PER_Q} saat setiap soalan)
              </label>
            </div>
          </div>
          <button className="btn-primary mt-6 w-full text-lg" onClick={() => start()}><Play className="h-5 w-5" aria-hidden /> Mula kuiz</button>
          <p className="mt-3 text-center text-xs text-muted">Bank soalan: {bank.length} soalan pendidikan kesihatan. Soalan dan pilihan jawapan dirawakkan.</p>
        </div>
        <div className="card relative overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white">
          <CalendarDays className="h-10 w-10" aria-hidden />
          <h2 className="mt-3 text-2xl text-white">Cabaran Kesihatan Harian</h2>
          <p className="mt-2 text-white/90">5 soalan baharu setiap hari – sama untuk semua pengguna. Pemasa {PER_Q} saat.</p>
          {dailyDone && <p className="chip mt-3 bg-white/20 text-white">✓ Anda telah menyelesaikan cabaran hari ini</p>}
          <button className="btn mt-5 w-full bg-white text-orange-700 hover:bg-orange-50" onClick={startDaily}><Sparkles className="h-5 w-5" aria-hidden /> {dailyDone ? 'Main semula' : 'Sahut cabaran'}</button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const score = answers.filter((a) => a?.correct).length;
    const pct = Math.round((score / items.length) * 100);
    const wrong = items.map((q, i) => ({ q, a: answers[i] })).filter((x) => !x.a?.correct);
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="card p-8 text-center">
          <Trophy className={`mx-auto h-16 w-16 ${pct >= 80 ? 'text-amber-500' : 'text-brand-500'}`} aria-hidden />
          <h2 className="mt-3 text-4xl">{score}/{items.length}</h2>
          <p className="text-lg font-semibold text-muted">Markah: {pct}%</p>
          <p className="mt-2">{pct === 100 ? '🌟 Sempurna! Anda pakar kesihatan!' : pct >= 80 ? '🎉 Cemerlang!' : pct >= 50 ? '👍 Bagus! Teruskan belajar.' : '📘 Jangan putus asa – baca penjelasan dan cuba lagi.'}</p>
          {newBadges.length > 0 && <p className="chip mt-3 bg-amber-100 text-amber-900">🏅 Lencana baharu: {newBadges.map((b) => `${BADGES[b]?.emoji || ''} ${BADGES[b]?.name || b}`).join(', ')}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button className="btn-primary" onClick={() => (setup.daily ? startDaily() : start())}><RotateCcw className="h-4 w-4" aria-hidden /> Cuba lagi</button>
            {wrong.length > 0 && <button className="btn-soft" onClick={() => setShowReview((v) => !v)}><ListChecks className="h-4 w-4" aria-hidden /> Semak jawapan salah ({wrong.length})</button>}
            <button className="btn-ghost" onClick={() => setPhase('setup')}>Kuiz baharu</button>
          </div>
        </div>
        {showReview && (
          <ol className="space-y-3">
            {wrong.map(({ q, a }) => (
              <li key={q.id} className="card p-5">
                <p className="font-bold">{q.q}</p>
                <p className="mt-2 flex gap-2 text-rose-700 dark:text-rose-300"><XCircle className="h-5 w-5 shrink-0" aria-hidden /> Jawapan anda: {a?.picked === null || a?.picked === undefined ? '(tiada – masa tamat)' : q.options[a.picked]}</p>
                <p className="mt-1 flex gap-2 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> Jawapan betul: {q.options[q.answer]}</p>
                <p className="mt-2 text-sm text-muted">{q.explain}</p>
              </li>
            ))}
          </ol>
        )}
        <Confetti show={pct >= 80} />
      </div>
    );
  }

  const cat = QUIZ_CATEGORIES.find((c) => c.id === cur.category);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-brand-100 dark:bg-brand-950" role="progressbar" aria-label="Kemajuan kuiz" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={idx + (answered ? 1 : 0)}>
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-leaf-500 transition-all" style={{ width: `${((idx + (answered ? 1 : 0)) / items.length) * 100}%` }} />
        </div>
        <span className="text-sm font-bold tabular-nums">{idx + 1}/{items.length}</span>
        <MuteButton muted={muted} toggle={toggle} />
      </div>
      <div className="card p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          {setup.daily && <span className="chip bg-orange-100 text-orange-800">📅 Cabaran Harian</span>}
          <span className="chip bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200">{cat?.name}</span>
          <span className="chip bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-200">{LEVELS.find((l) => l.id === cur.level)?.name}</span>
          {setup.timer && !answered && <span className={`chip ml-auto tabular-nums ${left <= 5 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}><Timer className="h-4 w-4" aria-hidden /> {left}s</span>}
        </div>
        {setup.timer && !answered && <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-amber-100"><div className="h-full bg-amber-500 transition-all duration-1000 ease-linear" style={{ width: `${(left / PER_Q) * 100}%` }} /></div>}
        <h2 className="text-xl sm:text-2xl">{cur.q}</h2>
        <div className="mt-5 grid gap-2">
          {cur.order.map((oi, k) => {
            const isAns = oi === cur.answer, isPicked = answered?.picked === oi;
            const cls = !answered ? 'border-line hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950' : isAns ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950' : isPicked ? 'border-rose-500 bg-rose-50 dark:bg-rose-950' : 'border-line opacity-60';
            return (
              <button key={oi} type="button" disabled={!!answered} onClick={() => pick(oi)} className={`flex min-h-[56px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${cls}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800 dark:bg-brand-900 dark:text-brand-100">{String.fromCharCode(65 + k)}</span>
                <span className="flex-1">{cur.options[oi]}</span>
                {answered && isAns && <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden />}
                {answered && isPicked && !isAns && <XCircle className="h-6 w-6 text-rose-600" aria-hidden />}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className={`mt-5 animate-fadeup rounded-2xl p-4 ${answered.correct ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-100'}`} role="status" aria-live="polite">
            <p className="font-bold">{answered.correct ? '✅ Betul!' : answered.picked === null ? '⏰ Masa tamat.' : '❌ Kurang tepat.'}</p>
            <p className="mt-1">{cur.explain}</p>
            <button className="btn-primary mt-4 w-full" onClick={next} autoFocus>{idx + 1 < items.length ? 'Soalan seterusnya' : 'Lihat keputusan'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
