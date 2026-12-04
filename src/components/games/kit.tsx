'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/* ---------------------------- Kesan bunyi (WebAudio) ---------------------------- */
type Sfx = 'roll' | 'step' | 'up' | 'down' | 'correct' | 'wrong' | 'win' | 'flip' | 'pop';
let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.02);
}

export function useSound() {
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    try { setMuted(localStorage.getItem('fhh-mute') === '1'); } catch {}
  }, []);
  const toggle = useCallback(() => {
    setMuted((m) => {
      try { localStorage.setItem('fhh-mute', m ? '0' : '1'); } catch {}
      return !m;
    });
  }, []);
  const play = useCallback((s: Sfx) => {
    if (muted || typeof window === 'undefined') return;
    try {
      if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      if (ctx.state === 'suspended') void ctx.resume();
      switch (s) {
        case 'roll': for (let i = 0; i < 6; i++) tone(200 + Math.random() * 300, i * 0.06, 0.05, 'square', 0.05); break;
        case 'step': tone(660, 0, 0.06, 'triangle', 0.08); break;
        case 'up': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.12, 'triangle')); break;
        case 'down': [600, 480, 360, 240].forEach((f, i) => tone(f, i * 0.09, 0.14, 'sawtooth', 0.06)); break;
        case 'correct': tone(784, 0, 0.1, 'triangle'); tone(1047, 0.1, 0.18, 'triangle'); break;
        case 'wrong': tone(220, 0, 0.18, 'square', 0.06); tone(180, 0.15, 0.22, 'square', 0.06); break;
        case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.2, 'triangle', 0.1)); break;
        case 'flip': tone(440, 0, 0.05, 'sine', 0.06); break;
        case 'pop': tone(880, 0, 0.07, 'sine', 0.1); break;
      }
    } catch {}
  }, [muted]);
  return { play, muted, toggle };
}

export function MuteButton({ muted, toggle }: { muted: boolean; toggle: () => void }) {
  return (
    <button type="button" onClick={toggle} className="btn-ghost h-12 w-12 !px-0" aria-pressed={muted} aria-label={muted ? 'Hidupkan bunyi' : 'Matikan bunyi'} title={muted ? 'Hidupkan bunyi' : 'Matikan bunyi'}>
      {muted ? <VolumeX className="h-5 w-5" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
    </button>
  );
}

/* ---------------------------- Konfeti perayaan ---------------------------- */
export function Confetti({ show }: { show: boolean }) {
  const pieces = useMemo(
    () => Array.from({ length: 60 }, (_, i) => ({
      left: Math.random() * 100, delay: Math.random() * 0.8, dur: 2.2 + Math.random() * 1.6,
      color: ['#33998d', '#abc83c', '#fb7f3c', '#f472b6', '#60a5fa', '#facc15'][i % 6], size: 6 + Math.random() * 8, round: i % 3 === 0,
    })),
    [],
  );
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`, width: p.size, height: p.size * (p.round ? 1 : 0.5), background: p.color, borderRadius: p.round ? '50%' : 2,
            animation: `confetti ${p.dur}s ${p.delay}s ease-in forwards`, top: 0, position: 'absolute',
          }}
        />
      ))}
    </div>
  );
}

/* ---------------------------- Modal ringkas ---------------------------- */
export function Modal({ open, children, label, onClose }: { open: boolean; children: ReactNode; label: string; onClose?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const el = ref.current?.querySelector<HTMLElement>('button, [href], input');
    el?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[65] grid place-items-center bg-ink-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={label}>
      <div ref={ref} className="card max-h-[90vh] w-full max-w-lg animate-pop overflow-y-auto p-6 sm:p-8">{children}</div>
    </div>
  );
}

export const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function useTimer(running: boolean) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!running) return;
    const i = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [running]);
  return [sec, setSec] as const;
}

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
