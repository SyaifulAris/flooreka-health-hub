'use client';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { PLATE_FOODS, PLATE_ZONES, type PlateZone } from '@/content/games';
import { Confetti, Modal, MuteButton, shuffle, useSound } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

type Food = (typeof PLATE_FOODS)[number];

export default function HealthyPlate() {
  const { play, muted, toggle } = useSound();
  const [tray, setTray] = useState<Food[]>([]);
  const [placed, setPlaced] = useState<Record<PlateZone, Food[]>>({ karbo: [], protein: [], sayur: [], hadkan: [] });
  const [selected, setSelected] = useState<Food | null>(null);
  const [drag, setDrag] = useState<{ f: Food; x: number; y: number } | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState<string | null>(null);
  const started = useRef(false);

  const reset = () => {
    setTray(shuffle([...PLATE_FOODS]));
    setPlaced({ karbo: [], protein: [], sayur: [], hadkan: [] });
    setSelected(null); setFeedback(null); setMistakes(0); setDone(false);
  };
  useEffect(reset, []);

  const drop = (f: Food, zone: PlateZone) => {
    if (!started.current) { started.current = true; track('game_play', 'pinggan-sihat'); }
    if (f.zone === zone) {
      play('pop');
      setPlaced((p) => ({ ...p, [zone]: [...p[zone], f] }));
      const remaining = tray.filter((x) => x.id !== f.id);
      setTray(remaining);
      if (remaining.length === 0) {
        setDone(true); play('win');
        recordGame('pinggan-sihat', Math.max(0, 100 - mistakes * 5));
        if (mistakes <= 2) awardBadge('nutrition-champion');
      }
      setFeedback({ text: `✅ ${f.n} – ${PLATE_ZONES[zone].name}. ${PLATE_ZONES[zone].hint}.`, ok: true });
    } else {
      play('wrong');
      setMistakes((m) => m + 1);
      setShake(f.id); setTimeout(() => setShake(null), 500);
      setFeedback({ text: `🤔 ${f.n} bukan di "${PLATE_ZONES[zone].name}". Petunjuk: ${PLATE_ZONES[f.zone].hint.toLowerCase()}.`, ok: false });
    }
    setSelected(null);
  };

  const onPointerDown = (e: React.PointerEvent, f: Food) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ f, x: e.clientX, y: e.clientY });
  };
  const onPointerMove = (e: React.PointerEvent) => drag && setDrag({ ...drag, x: e.clientX, y: e.clientY });
  const onPointerUp = (e: React.PointerEvent, f: Food) => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    setDrag(null);
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.zone) as HTMLElement | undefined;
    if (el?.dataset.zone) drop(f, el.dataset.zone as PlateZone);
    else if (moved < 6) setSelected((s) => (s?.id === f.id ? null : f));
  };

  const Zone = ({ z, className }: { z: PlateZone; className: string }) => (
    <button type="button" data-zone={z} onClick={() => selected && drop(selected, z)}
      className={`relative flex flex-col items-center justify-center p-2 text-center transition ${className} ${selected ? 'ring-4 ring-inset ring-white/80 hover:brightness-110' : ''}`}
      aria-label={`${PLATE_ZONES[z].name}${selected ? ` – letak ${selected.n} di sini` : ''}`}>
      <span data-zone={z} className="pointer-events-none flex flex-col text-white drop-shadow">
        <span data-zone={z} className="text-[10px] font-bold uppercase tracking-widest opacity-90 sm:text-xs">{PLATE_ZONES[z].name.split(':')[0]}</span>
        <span data-zone={z} className="text-sm font-extrabold leading-tight sm:text-base">{PLATE_ZONES[z].name.split(':')[1]?.trim() || PLATE_ZONES[z].name}</span>
      </span>
      <span data-zone={z} className="pointer-events-none mt-1 flex max-w-[90%] flex-wrap justify-center gap-0.5 text-2xl sm:text-3xl">
        {placed[z].map((f) => <span key={f.id} className="animate-pop" title={f.n}>{f.e}</span>)}
      </span>
    </button>
  );

  return (
    <div className="mx-auto max-w-5xl" onPointerMove={onPointerMove}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
        <div className="space-y-4">
          <div className="relative mx-auto aspect-square w-full max-w-[440px] rounded-full bg-white p-4 shadow-lift ring-8 ring-ink-100 dark:bg-ink-800 dark:ring-ink-700">
            <div className="grid h-full w-full grid-cols-2 overflow-hidden rounded-full">
              <Zone z="sayur" className="row-span-2 bg-green-500" />
              <div className="grid grid-rows-2">
                <Zone z="protein" className="border-b-4 border-l-4 border-white bg-red-500 pr-6 pt-6 dark:border-ink-800" />
                <Zone z="karbo" className="border-l-4 border-white bg-amber-500 pb-6 pr-6 dark:border-ink-800" />
              </div>
            </div>
          </div>
          <Zone z="hadkan" className="min-h-[90px] w-full rounded-3xl bg-slate-500" />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold">Susun makanan ke dalam pinggan</p>
                <p className="text-sm text-muted">Seret makanan, atau sentuh makanan kemudian sentuh bahagian pinggan.</p>
              </div>
              <MuteButton muted={muted} toggle={toggle} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {tray.map((f) => (
                <button key={f.id} type="button"
                  onPointerDown={(e) => onPointerDown(e, f)} onPointerUp={(e) => onPointerUp(e, f)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(f))}
                  aria-pressed={selected?.id === f.id}
                  className={`flex touch-none select-none flex-col items-center gap-1 rounded-2xl border-2 bg-[rgb(var(--surface))] p-2 text-center transition ${selected?.id === f.id ? 'border-brand-500 ring-4 ring-brand-200' : 'border-line hover:border-brand-300'} ${shake === f.id ? 'animate-wiggle' : ''} ${drag?.f.id === f.id ? 'opacity-40' : ''}`}>
                  <span className="text-3xl" aria-hidden>{f.e}</span>
                  <span className="text-xs font-semibold leading-tight">{f.n}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">Baki: {tray.length} · Kesilapan: {mistakes}</p>
          </div>
          {feedback && <p className={`rounded-2xl p-4 font-medium ${feedback.ok ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100'}`} role="status" aria-live="polite">{feedback.text}</p>}
          <button className="btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden /> Mula semula</button>
        </div>
      </div>

      {drag && (
        <div className="pointer-events-none fixed z-[80] -translate-x-1/2 -translate-y-1/2 text-5xl drop-shadow-xl" style={{ left: drag.x, top: drag.y }} aria-hidden>{drag.f.e}</div>
      )}

      <Modal open={done} label="Pinggan lengkap" onClose={() => setDone(false)}>
        <div>
          <div className="text-center">
            <Trophy className="mx-auto h-14 w-14 text-amber-500" aria-hidden />
            <h3 className="mt-3 text-3xl">Pinggan Sihat Lengkap!</h3>
            <p className="mt-1 text-muted">Skor anda: {Math.max(0, 100 - mistakes * 5)} ({mistakes} kesilapan)</p>
          </div>
          <div className="mt-5 space-y-2 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">
            <p className="font-bold">Konsep Suku-Suku-Separuh (Pinggan Sihat Malaysia):</p>
            <p>🥦 <strong>Separuh</strong> pinggan: sayur-sayuran dan buah-buahan pelbagai warna.</p>
            <p>🐟 <strong>Suku</strong> pinggan: protein seperti ikan, ayam, telur, tauhu dan kekacang.</p>
            <p>🍚 <strong>Suku</strong> pinggan: karbohidrat, utamakan bijirin penuh.</p>
            <p>🥤 Hadkan makanan dan minuman tinggi gula, garam dan lemak. Pilih air kosong.</p>
          </div>
          <button className="btn-primary mt-6 w-full" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden /> Main semula</button>
        </div>
      </Modal>
      <Confetti show={done} />
    </div>
  );
}
