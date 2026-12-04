'use client';
import { useEffect, useMemo, useState } from 'react';
import { Timer, Target, ChevronRight, RotateCcw, Trophy, Check, X } from 'lucide-react';
import { Confetti, Modal, MuteButton, useSound } from './kit';
import { awardBadge, recordGame } from '@/lib/storage';
import { track } from '@/lib/analytics';

type ObjType = 'tire' | 'pot' | 'can' | 'bucket' | 'bucketUp' | 'jar' | 'jarLid' | 'box' | 'coconut' | 'bottle' | 'bowl' | 'tray' | 'vase' | 'drum' | 'bin' | 'gutter' | 'plant' | 'bench' | 'slipper' | 'plates' | 'towel' | 'slide' | 'sink';
type Obj = { id: string; type: ObjType; x: number; y: number; s?: number; breeding: boolean; label: string; fact: string };
type Scene = { id: string; name: string; bg: 'yard' | 'bath' | 'kitchen' | 'park'; objects: Obj[] };

const W = '#5fb3f0';
const Larvae = ({ x, y }: { x: number; y: number }) => (
  <g stroke="#1e3a5f" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".7">
    <path d={`M${x - 8} ${y} q2 -3 4 0 t4 0`} /><path d={`M${x + 2} ${y + 2} q2 -3 4 0 t4 0`} />
  </g>
);

function Shape({ t, wet }: { t: ObjType; wet: boolean }) {
  switch (t) {
    case 'tire': return <g><ellipse cx="0" cy="0" rx="46" ry="20" fill="#262626" /><ellipse cx="0" cy="-2" rx="28" ry="10" fill={wet ? W : '#4b4b4b'} />{wet && <Larvae x={0} y={-2} />}<ellipse cx="0" cy="0" rx="46" ry="20" fill="none" stroke="#3f3f3f" strokeWidth="4" strokeDasharray="5 5" /></g>;
    case 'pot': return <g><ellipse cx="0" cy="26" rx="38" ry="10" fill="#b45309" /><ellipse cx="0" cy="24" rx="32" ry="7" fill={wet ? W : '#c2410c'} />{wet && <Larvae x={0} y={24} />}<path d="M-24 -14h48l-8 38h-32z" fill="#ea580c" /><path d="M0 -14c-6-24-26-26-30-16 10 0 22 6 30 16Zm0 0c6-26 28-28 32-18-12 0-24 8-32 18Zm0 0c0-20 4-34 2-40-8 10-6 28-2 40Z" fill="#16a34a" /></g>;
    case 'can': return <g transform="rotate(-8)"><rect x="-16" y="-24" width="32" height="44" rx="4" fill="#9ca3af" /><rect x="-16" y="-10" width="32" height="14" fill="#ef4444" /><ellipse cx="0" cy="-24" rx="16" ry="6" fill={wet ? W : '#6b7280'} stroke="#6b7280" strokeWidth="2" />{wet && <Larvae x={2} y={-24} />}</g>;
    case 'bucket': return <g><path d="M-30 -22h60l-8 46h-44z" fill="#3b82f6" /><ellipse cx="0" cy="-22" rx="30" ry="9" fill={wet ? W : '#1d4ed8'} stroke="#1e40af" strokeWidth="2" />{wet && <Larvae x={0} y={-22} />}<path d="M-28 -22c0-26 56-26 56 0" stroke="#1e3a8a" strokeWidth="2.5" fill="none" /></g>;
    case 'bucketUp': return <g><path d="M-22 -24h44l8 46h-60z" fill="#3b82f6" /><ellipse cx="0" cy="22" rx="30" ry="6" fill="#1e40af" /><ellipse cx="0" cy="-24" rx="22" ry="5" fill="#60a5fa" /></g>;
    case 'jar': return <g><ellipse cx="0" cy="6" rx="40" ry="38" fill="#92400e" /><ellipse cx="0" cy="-30" rx="22" ry="7" fill={wet ? W : '#451a03'} stroke="#78350f" strokeWidth="4" />{wet && <Larvae x={0} y={-30} />}<path d="M-30 10h60" stroke="#b45309" strokeWidth="3" /></g>;
    case 'jarLid': return <g><ellipse cx="0" cy="6" rx="40" ry="38" fill="#92400e" /><ellipse cx="0" cy="-32" rx="28" ry="9" fill="#a3a3a3" stroke="#737373" strokeWidth="3" /><circle cx="0" cy="-38" r="5" fill="#737373" /><path d="M-30 10h60" stroke="#b45309" strokeWidth="3" /></g>;
    case 'box': return <g><rect x="-32" y="-18" width="64" height="38" rx="6" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="3" />{wet && <rect x="-29" y="-4" width="58" height="21" rx="4" fill={W} opacity=".85" />}{wet && <Larvae x={0} y={4} />}</g>;
    case 'coconut': return <g><path d="M-30 0a30 22 0 0 0 60 0z" fill="#78350f" /><ellipse cx="0" cy="0" rx="30" ry="8" fill={wet ? W : '#fef3c7'} stroke="#451a03" strokeWidth="3" />{wet && <Larvae x={0} y={0} />}</g>;
    case 'bottle': return <g><path d="M-14 -10c0-8 6-10 6-18v-10h16v10c0 8 6 10 6 18v40h-28z" fill="#bbf7d0" stroke="#22c55e" strokeWidth="2.5" opacity=".9" />{wet && <rect x="-12" y="6" width="24" height="22" fill={W} opacity=".8" />}<rect x="-8" y="-42" width="16" height="5" fill="#16a34a" opacity={wet ? 0 : 1} /></g>;
    case 'bowl': return <g><path d="M-30 -6h60c-4 22-16 26-30 26s-26-4-30-26z" fill="#f472b6" /><ellipse cx="0" cy="-6" rx="30" ry="7" fill={wet ? W : '#fbcfe8'} />{wet && <Larvae x={0} y={-6} />}<text x="0" y="14" textAnchor="middle" fontSize="12" fill="#fff">🐾</text></g>;
    case 'tray': return <g><rect x="-60" y="-110" width="120" height="96" rx="10" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="3" /><rect x="-50" y="-100" width="100" height="40" rx="6" fill="#f3f4f6" /><rect x="40" y="-94" width="5" height="26" rx="2" fill="#9ca3af" /><rect x="-58" y="-10" width="116" height="16" rx="4" fill="#d1d5db" />{wet && <rect x="-52" y="-8" width="104" height="9" rx="3" fill={W} />}{wet && <Larvae x={0} y={-4} />}</g>;
    case 'vase': return <g><path d="M-16 -10h32l-4 40h-24z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.5" />{wet && <path d="M-14 4h28l-2 24h-24z" fill={W} opacity=".85" />}<path d="M-4 -10c-4-20-14-24-18-30M4 -10c4-20 12-26 16-32M0 -10v-36" stroke="#16a34a" strokeWidth="3" fill="none" /><circle cx="-22" cy="-42" r="8" fill="#f472b6" /><circle cx="20" cy="-44" r="8" fill="#facc15" /><circle cx="0" cy="-50" r="8" fill="#fb7185" /></g>;
    case 'drum': return <g><rect x="-34" y="-36" width="68" height="74" rx="10" fill="#2563eb" /><ellipse cx="0" cy="-38" rx="36" ry="10" fill="#1e3a8a" /><circle cx="0" cy="-42" r="6" fill="#93c5fd" /><path d="M-34 -8h68M-34 18h68" stroke="#1d4ed8" strokeWidth="3" /></g>;
    case 'bin': return <g><path d="M-26 -26h52l-6 58h-40z" fill="#16a34a" /><rect x="-30" y="-34" width="60" height="10" rx="4" fill="#15803d" /><rect x="-8" y="-40" width="16" height="6" rx="2" fill="#15803d" /></g>;
    case 'gutter': return <g><rect x="-110" y="-10" width="220" height="18" rx="4" fill="#9ca3af" />{wet && <rect x="-104" y="-6" width="208" height="8" rx="3" fill={W} />}<path d="M-80 -8c6-6 12-2 14 2M30 -8c6-6 14-2 14 2" stroke="#65a30d" strokeWidth="4" />{wet && <Larvae x={-20} y={-2} />}</g>;
    case 'plant': return <g><rect x="-6" y="0" width="12" height="40" fill="#78350f" /><circle cx="0" cy="-12" r="32" fill="#22c55e" /><circle cx="-18" cy="-24" r="18" fill="#4ade80" /><circle cx="16" cy="-28" r="16" fill="#4ade80" /></g>;
    case 'bench': return <g><rect x="-60" y="-14" width="120" height="12" rx="4" fill="#a16207" /><rect x="-60" y="-34" width="120" height="10" rx="4" fill="#a16207" /><rect x="-52" y="-2" width="8" height="30" fill="#525252" /><rect x="44" y="-2" width="8" height="30" fill="#525252" /></g>;
    case 'slipper': return <g><ellipse cx="-14" cy="0" rx="12" ry="24" fill="#f97316" transform="rotate(-10)" /><ellipse cx="14" cy="2" rx="12" ry="24" fill="#f97316" transform="rotate(10)" /><path d="M-20 -8l6 8 6-8M8 -6l6 8 6-8" stroke="#fff" strokeWidth="3" fill="none" /></g>;
    case 'plates': return <g>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx="0" cy={-i * 7} rx="36" ry="9" fill={i % 2 ? '#f8fafc' : '#e2e8f0'} stroke="#94a3b8" strokeWidth="2" />)}</g>;
    case 'towel': return <g><rect x="-44" y="-40" width="88" height="8" rx="4" fill="#737373" /><path d="M-34 -36h68v60h-68z" fill="#f472b6" /><path d="M-34 10h68" stroke="#fff" strokeWidth="5" /></g>;
    case 'slide': return <g><rect x="30" y="-80" width="8" height="110" fill="#ef4444" /><rect x="60" y="-80" width="8" height="110" fill="#ef4444" /><path d="M30 -70l-90 90h20l84-84z" fill="#facc15" /><path d="M34 -60h30M34 -40h30M34 -20h30M34 0h30" stroke="#ef4444" strokeWidth="4" /></g>;
    case 'sink': return <g><rect x="-50" y="-10" width="100" height="40" rx="8" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="3" /><ellipse cx="0" cy="0" rx="36" ry="9" fill="#cbd5e1" /><path d="M0 -10v-24h20" stroke="#64748b" strokeWidth="6" fill="none" strokeLinecap="round" /></g>;
  }
}

const SCENES: Scene[] = [
  { id: 'halaman', name: 'Halaman Rumah', bg: 'yard', objects: [
    { id: 'y1', type: 'tire', x: 140, y: 420, breeding: true, label: 'Tayar lama berisi air hujan', fact: 'Tayar lama mudah menakung air hujan. Simpan di tempat beratap, tebuk lubang atau lupuskan.' },
    { id: 'y2', type: 'pot', x: 330, y: 380, breeding: true, label: 'Piring pasu bunga berair', fact: 'Buang air dalam piring pasu sekurang-kurangnya seminggu sekali atau isi dengan pasir.' },
    { id: 'y3', type: 'can', x: 520, y: 445, breeding: true, label: 'Tin kosong terbiar', fact: 'Tin kosong boleh menakung sedikit air – cukup untuk nyamuk Aedes bertelur. Buang ke dalam tong sampah bertutup.' },
    { id: 'y4', type: 'bucketUp', x: 640, y: 395, breeding: false, label: 'Baldi diterbalikkan', fact: 'Bagus! Baldi yang diterbalikkan tidak boleh menakung air.' },
    { id: 'y5', type: 'jarLid', x: 720, y: 300, breeding: false, label: 'Tempayan bertutup rapat', fact: 'Bagus! Bekas simpanan air yang ditutup rapat menghalang nyamuk bertelur.' },
    { id: 'y6', type: 'coconut', x: 450, y: 330, breeding: true, label: 'Tempurung kelapa berisi air', fact: 'Tempurung kelapa perlu diterbalikkan, dibelah kecil atau dibuang.' },
    { id: 'y7', type: 'gutter', x: 360, y: 92, breeding: true, label: 'Talang atap tersumbat', fact: 'Talang yang tersumbat daun menakung air. Bersihkan talang secara berkala.' },
    { id: 'y8', type: 'plant', x: 70, y: 260, breeding: false, label: 'Pokok di laman', fact: 'Pokok yang ditanam di tanah bukan tempat pembiakan, tetapi periksa ketiak daun dan lubang pada batang.' },
    { id: 'y9', type: 'bin', x: 230, y: 285, breeding: false, label: 'Tong sampah bertutup', fact: 'Bagus! Tong sampah bertutup menghalang air hujan bertakung di dalamnya.' },
    { id: 'y10', type: 'slipper', x: 590, y: 300, breeding: false, label: 'Selipar', fact: 'Selipar tidak menakung air – bukan tempat pembiakan.' },
  ] },
  { id: 'bilik-air', name: 'Bilik Air', bg: 'bath', objects: [
    { id: 'b1', type: 'bucket', x: 160, y: 400, breeding: true, label: 'Baldi berisi air yang tidak digunakan berhari-hari', fact: 'Air yang disimpan lebih daripada seminggu boleh menjadi tempat pembiakan. Kosongkan, sental dan tutup baldi.' },
    { id: 'b2', type: 'vase', x: 650, y: 210, breeding: true, label: 'Pasu bunga berisi air', fact: 'Tukar air pasu bunga sekurang-kurangnya seminggu sekali dan sental dinding pasu.' },
    { id: 'b3', type: 'drum', x: 340, y: 380, breeding: false, label: 'Tong air bertutup rapat', fact: 'Bagus! Pastikan penutup sentiasa rapat dan tiada celah.' },
    { id: 'b4', type: 'towel', x: 520, y: 170, breeding: false, label: 'Tuala tergantung', fact: 'Tuala tidak menakung air.' },
    { id: 'b5', type: 'bottle', x: 520, y: 400, breeding: true, label: 'Botol terbuka berisi air', fact: 'Botol tanpa penutup yang berisi air mesti dikosongkan atau dibuang.' },
    { id: 'b6', type: 'box', x: 690, y: 420, breeding: true, label: 'Bekas plastik berisi air', fact: 'Bekas plastik yang menakung air perlu dikosongkan dan diterbalikkan.' },
    { id: 'b7', type: 'sink', x: 200, y: 200, breeding: false, label: 'Sinki kering', fact: 'Sinki yang digunakan setiap hari dan kering bukan tempat pembiakan.' },
    { id: 'b8', type: 'slipper', x: 420, y: 455, breeding: false, label: 'Selipar bilik air', fact: 'Selipar tidak menakung air.' },
  ] },
  { id: 'dapur', name: 'Dapur', bg: 'kitchen', objects: [
    { id: 'k1', type: 'tray', x: 110, y: 430, breeding: true, label: 'Dulang di bawah peti sejuk', fact: 'Dulang air di bawah peti sejuk sering terlepas pandang. Periksa dan kosongkan setiap minggu.' },
    { id: 'k2', type: 'bowl', x: 330, y: 440, breeding: true, label: 'Bekas air haiwan peliharaan yang tidak ditukar', fact: 'Tukar air minuman haiwan peliharaan setiap hari dan cuci bekasnya.' },
    { id: 'k3', type: 'plates', x: 470, y: 215, breeding: false, label: 'Pinggan tersusun kering', fact: 'Pinggan yang kering dan tersusun bukan tempat pembiakan.' },
    { id: 'k4', type: 'box', x: 640, y: 215, breeding: true, label: 'Bekas plastik dengan sisa air', fact: 'Cuci dan keringkan bekas sebelum disimpan.' },
    { id: 'k5', type: 'jarLid', x: 520, y: 400, breeding: false, label: 'Bekas simpanan air bertutup', fact: 'Bagus! Penutup yang rapat menghalang nyamuk masuk.' },
    { id: 'k6', type: 'bottle', x: 720, y: 420, breeding: true, label: 'Botol kaca terbuka berisi air', fact: 'Kosongkan botol dan simpan secara terbalik.' },
    { id: 'k7', type: 'sink', x: 290, y: 215, breeding: false, label: 'Sinki dapur kering', fact: 'Sinki yang kering bukan tempat pembiakan, tetapi pastikan saluran tidak tersumbat.' },
  ] },
  { id: 'taman', name: 'Taman Permainan', bg: 'park', objects: [
    { id: 'p1', type: 'tire', x: 230, y: 420, breeding: true, label: 'Tayar permainan berisi air', fact: 'Tayar di taman permainan perlu ditebuk supaya air dapat mengalir keluar.' },
    { id: 'p2', type: 'bucket', x: 420, y: 440, breeding: true, label: 'Baldi mainan pasir berisi air', fact: 'Bawa pulang atau terbalikkan mainan selepas bermain.' },
    { id: 'p3', type: 'can', x: 600, y: 455, breeding: true, label: 'Tin minuman dibuang merata', fact: 'Buang sampah ke dalam tong sampah – tin dan cawan plastik boleh menakung air.' },
    { id: 'p4', type: 'bin', x: 720, y: 360, breeding: false, label: 'Tong sampah bertutup', fact: 'Bagus! Tong sampah bertutup membantu menjaga kebersihan taman.' },
    { id: 'p5', type: 'slide', x: 120, y: 300, breeding: false, label: 'Gelongsor', fact: 'Gelongsor tidak menakung air.' },
    { id: 'p6', type: 'bench', x: 520, y: 330, breeding: false, label: 'Bangku taman', fact: 'Bangku tidak menakung air.' },
    { id: 'p7', type: 'coconut', x: 340, y: 330, breeding: true, label: 'Tempurung kelapa di bawah pokok', fact: 'Kutip dan buang tempurung kelapa yang boleh menakung air hujan.' },
    { id: 'p8', type: 'plant', x: 680, y: 220, breeding: false, label: 'Pokok teduh', fact: 'Pokok yang sihat bukan tempat pembiakan.' },
    { id: 'p9', type: 'bottle', x: 60, y: 450, breeding: true, label: 'Botol plastik terbiar berisi air', fact: 'Kitar semula botol plastik selepas digunakan.' },
  ] },
];

function Background({ bg }: { bg: Scene['bg'] }) {
  if (bg === 'yard') return <g><rect width="800" height="500" fill="#bae6fd" /><rect x="200" y="70" width="420" height="200" fill="#fef3c7" /><path d="M180 100 410 20 640 100z" fill="#b91c1c" /><rect x="360" y="170" width="70" height="100" fill="#92400e" /><rect x="230" y="140" width="80" height="60" fill="#93c5fd" stroke="#fff" strokeWidth="5" /><rect x="500" y="140" width="80" height="60" fill="#93c5fd" stroke="#fff" strokeWidth="5" /><rect y="260" width="800" height="240" fill="#86efac" /><circle cx="740" cy="60" r="34" fill="#fde047" /></g>;
  if (bg === 'bath') return <g><rect width="800" height="500" fill="#e0f2fe" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 100} 0v330`} stroke="#bae6fd" strokeWidth="3" />)}{Array.from({ length: 4 }, (_, i) => <path key={i} d={`M0 ${i * 90 + 40}h800`} stroke="#bae6fd" strokeWidth="3" />)}<rect y="330" width="800" height="170" fill="#cbd5e1" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 100} 330v170`} stroke="#94a3b8" strokeWidth="2" />)}</g>;
  if (bg === 'kitchen') return <g><rect width="800" height="500" fill="#fef9c3" /><rect x="0" y="240" width="800" height="30" fill="#a16207" /><rect x="0" y="270" width="800" height="90" fill="#ca8a04" />{[100, 300, 500, 700].map((x) => <rect key={x} x={x - 60} y="285" width="110" height="60" rx="6" fill="#eab308" />)}<rect y="360" width="800" height="140" fill="#e7e5e4" /><rect x="40" y="40" width="160" height="110" rx="10" fill="#93c5fd" stroke="#fff" strokeWidth="6" /></g>;
  return <g><rect width="800" height="500" fill="#bae6fd" /><circle cx="90" cy="70" r="30" fill="#fde047" /><ellipse cx="300" cy="80" rx="60" ry="18" fill="#fff" /><rect y="240" width="800" height="260" fill="#4ade80" /><ellipse cx="420" cy="430" rx="160" ry="40" fill="#fde68a" /></g>;
}

const SECONDS = 60;

export default function AedesHunt() {
  const { play, muted, toggle } = useSound();
  const [si, setSi] = useState(0);
  const [found, setFound] = useState<Record<string, 'ok' | 'bad'>>({});
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(SECONDS);
  const [phase, setPhase] = useState<'intro' | 'play' | 'sceneEnd' | 'final'>('intro');
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [totalFound, setTotalFound] = useState(0);
  const scene = SCENES[si];
  const targets = useMemo(() => scene.objects.filter((o) => o.breeding).length, [scene]);
  const foundHere = scene.objects.filter((o) => o.breeding && found[o.id] === 'ok').length;
  const totalTargets = SCENES.reduce((n, s) => n + s.objects.filter((o) => o.breeding).length, 0);

  useEffect(() => {
    if (phase !== 'play') return;
    if (time <= 0) { setPhase('sceneEnd'); return; }
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, time]);

  useEffect(() => {
    if (phase === 'play' && foundHere === targets) {
      const t = setTimeout(() => { setScore((s) => s + time); setPhase('sceneEnd'); play('win'); }, 700);
      return () => clearTimeout(t);
    }
  }, [foundHere, targets, phase, time, play]);

  const tap = (o: Obj) => {
    if (phase !== 'play' || found[o.id]) return;
    if (o.breeding) { play('correct'); setScore((s) => s + 10); setTotalFound((n) => n + 1); setFound((f) => ({ ...f, [o.id]: 'ok' })); }
    else { play('wrong'); setScore((s) => Math.max(0, s - 5)); setFound((f) => ({ ...f, [o.id]: 'bad' })); }
    setToast({ text: `${o.breeding ? '✅' : '❌'} ${o.label}: ${o.fact}`, ok: o.breeding });
  };

  const startScene = (i: number) => { setSi(i); setFound({}); setTime(SECONDS); setToast(null); setPhase('play'); };
  const begin = () => { setScore(0); setTotalFound(0); track('game_play', 'tangkap-aedes'); startScene(0); };
  const next = () => {
    if (si < SCENES.length - 1) startScene(si + 1);
    else {
      setPhase('final');
      recordGame('tangkap-aedes', score);
      if (totalFound / totalTargets >= 0.8) awardBadge('dengue-fighter');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-sm text-muted">Lokasi {si + 1}/{SCENES.length}</p>
          <p className="text-xl font-extrabold">{scene.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-amber-100 text-amber-900"><Target className="h-4 w-4" aria-hidden /> {foundHere}/{targets} ditemui</span>
          <span className={`chip ${time <= 10 ? 'bg-rose-100 text-rose-800' : 'bg-brand-50 text-brand-800'}`}><Timer className="h-4 w-4" aria-hidden /> {time}s</span>
          <span className="chip bg-violet-100 text-violet-800">⭐ {score}</span>
          <MuteButton muted={muted} toggle={toggle} />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-4 border-amber-400 shadow-lift">
        <svg viewBox="0 0 800 500" className="block h-auto w-full touch-manipulation" role="group" aria-label={`Pemandangan ${scene.name}`}>
          <Background bg={scene.bg} />
          {scene.objects.map((o) => {
            const st = found[o.id];
            return (
              <g key={o.id} transform={`translate(${o.x} ${o.y}) scale(${o.s || 1})`} onClick={() => tap(o)} role="button" tabIndex={phase === 'play' ? 0 : -1}
                aria-label={o.label} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tap(o)} className="cursor-pointer outline-none [&:focus-visible]:opacity-80">
                <Shape t={o.type} wet={o.breeding} />
                <rect x="-60" y="-60" width="120" height="110" fill="transparent" />
                {st === 'ok' && <g><circle cx="34" cy="-34" r="16" fill="#16a34a" stroke="#fff" strokeWidth="3" /><path d="M26 -34l6 6 10-12" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></g>}
                {st === 'bad' && <g><circle cx="34" cy="-34" r="16" fill="#e11d48" stroke="#fff" strokeWidth="3" /><path d="M28 -40l12 12M40 -40l-12 12" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>}
              </g>
            );
          })}
        </svg>
        {toast && phase === 'play' && (
          <div className={`absolute inset-x-3 bottom-3 rounded-2xl p-3 text-sm font-medium shadow-lift sm:text-base ${toast.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`} role="status" aria-live="polite">{toast.text}</div>
        )}
      </div>
      <p className="text-center text-sm text-muted">Sentuh bekas atau kawasan yang boleh menjadi tempat pembiakan nyamuk Aedes. +10 mata jika betul, −5 jika salah, bonus masa jika semua ditemui.</p>

      <Modal open={phase === 'intro'} label="Tangkap Aedes">
        <div className="text-center">
          <p className="text-6xl" aria-hidden>🦟🔍</p>
          <h3 className="mt-3 text-2xl">Misi: Tangkap Aedes!</h3>
          <p className="mt-2 text-muted">Nyamuk Aedes membiak dalam air bertakung yang jernih. Cari semua tempat pembiakan di 4 lokasi dalam masa {SECONDS} saat setiap satu.</p>
          <button className="btn-accent mt-6 w-full text-lg" onClick={begin}>Mula misi</button>
        </div>
      </Modal>
      <Modal open={phase === 'sceneEnd'} label="Lokasi selesai">
        <div>
          <h3 className="text-2xl">{foundHere === targets ? '🎉 Semua ditemui!' : '⏰ Masa tamat!'}</h3>
          <p className="mt-1 text-muted">{scene.name}: {foundHere}/{targets} tempat pembiakan ditemui.</p>
          <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto text-sm">
            {scene.objects.filter((o) => o.breeding).map((o) => (
              <li key={o.id} className="flex gap-2">{found[o.id] === 'ok' ? <Check className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden /> : <X className="h-5 w-5 shrink-0 text-rose-600" aria-hidden />}<span><strong>{o.label}.</strong> {o.fact}</span></li>
            ))}
          </ul>
          <button className="btn-primary mt-6 w-full" onClick={next}>{si < SCENES.length - 1 ? <>Lokasi seterusnya <ChevronRight className="h-5 w-5" aria-hidden /></> : 'Lihat keputusan'}</button>
        </div>
      </Modal>
      <Modal open={phase === 'final'} label="Keputusan">
        <div className="text-center">
          <Trophy className="mx-auto h-14 w-14 text-amber-500" aria-hidden />
          <h3 className="mt-3 text-3xl">Skor: {score}</h3>
          <p className="mt-2 text-muted">Anda menemui {totalFound} daripada {totalTargets} tempat pembiakan.</p>
          {totalFound / totalTargets >= 0.8 && <p className="chip mt-3 bg-emerald-100 text-emerald-800">🏅 Lencana Dengue Fighter diperoleh!</p>}
          <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">Ingat: luangkan 10 minit setiap minggu untuk mencari dan memusnahkan tempat pembiakan nyamuk di rumah anda.</p>
          <button className="btn-accent mt-6 w-full" onClick={begin}><RotateCcw className="h-4 w-4" aria-hidden /> Main semula</button>
        </div>
      </Modal>
      <Confetti show={phase === 'final' && totalFound / totalTargets >= 0.8} />
    </div>
  );
}
