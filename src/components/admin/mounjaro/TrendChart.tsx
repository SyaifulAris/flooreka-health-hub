'use client';
/** Graf garis ringkas (SVG) – berat / lemak badan mengikut tarikh, dengan penanda perubahan dos. */
import { fmtDate } from '../documents/doc-utils';

type Pt = { date: string; value: number };
const day = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

export function TrendChart({ points, unit, label, color = '#0f766e', target, marks = [] }: {
  points: Pt[];
  unit: string;
  label: string;
  color?: string;
  target?: number | null;
  marks?: { date: string; text: string }[];
}) {
  if (points.length < 2) return <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">Graf {label.toLowerCase()} dipaparkan selepas 2 bacaan.</p>;
  const W = 640, H = 230, L = 44, R = 16, T = 18, B = 34;
  const xs = points.map((p) => day(p.date));
  const vals = points.map((p) => p.value).concat(target ? [target] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const padV = Math.max(1, (hi - lo) * 0.12);
  lo = Math.floor(lo - padV); hi = Math.ceil(hi + padV);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const X = (t: number) => L + ((t - x0) / Math.max(1, x1 - x0)) * (W - L - R);
  const Y = (v: number) => T + (1 - (v - lo) / Math.max(1e-6, hi - lo)) * (H - T - B);
  const ticks = 4;
  const yt = Array.from({ length: ticks + 1 }, (_, i) => lo + ((hi - lo) * i) / ticks);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(day(p.date)).toFixed(1)},${Y(p.value).toFixed(1)}`).join(' ');
  const first = points[0], last = points[points.length - 1];
  const xLabels = points.length <= 8 ? points : points.filter((_, i) => i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0);
  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${label}: ${first.value} ${unit} pada ${fmtDate(first.date)} kepada ${last.value} ${unit} pada ${fmtDate(last.date)}, ${points.length} bacaan`}>
        {yt.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeOpacity="0.12" />
            <text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.65">{Math.round(v * 10) / 10}</text>
          </g>
        ))}
        {target ? (
          <g>
            <line x1={L} x2={W - R} y1={Y(target)} y2={Y(target)} stroke="#d97706" strokeDasharray="5 4" />
            <text x={W - R} y={Y(target) - 4} textAnchor="end" fontSize="11" fill="#b45309">Sasaran {target} {unit}</text>
          </g>
        ) : null}
        {marks.map((m) => (
          <g key={m.date + m.text}>
            <line x1={X(day(m.date))} x2={X(day(m.date))} y1={T} y2={H - B} stroke="#7c3aed" strokeOpacity="0.35" strokeDasharray="3 3" />
            <text x={X(day(m.date)) + 3} y={T + 10} fontSize="10" fill="#6d28d9">{m.text}</text>
          </g>
        ))}
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <circle key={p.date} cx={X(day(p.date))} cy={Y(p.value)} r="4" fill="#fff" stroke={color} strokeWidth="2">
            <title>{`${fmtDate(p.date)}: ${p.value} ${unit}`}</title>
          </circle>
        ))}
        {xLabels.map((p) => (
          <text key={p.date} x={X(day(p.date))} y={H - 12} textAnchor="middle" fontSize="10.5" fill="currentColor" fillOpacity="0.65">{fmtDate(p.date).slice(0, 5)}</text>
        ))}
      </svg>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}
