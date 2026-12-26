'use client';
/**
 * Pad tandatangan doktor (jari, pen atau tetikus). Tandatangan hanya dimasukkan ke dalam
 * dokumen yang sedang dibuka – TIDAK disimpan di pelayan atau pelayar.
 */
import { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine } from 'lucide-react';


/** Potong ruang kosong di sekeliling dakwat supaya tandatangan kemas dalam dokumen. */
function cropped(canvas: HTMLCanvasElement): string | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const { width: w, height: h } = canvas;
  const data = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const pad = 6;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d')?.drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

export function SignaturePad({ value, onChange, label = 'Tandatangan doktor', ink = '#12307a' }: { value: string | null; onChange: (v: string | null) => void; label?: string; ink?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(!!value);

  useEffect(() => {
    if (!open) return;
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const r = c.getBoundingClientRect();
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
  }, [open, ink]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
    const ctx = e.currentTarget.getContext('2d');
    if (ctx && last.current) {
      ctx.beginPath();
      ctx.arc(last.current.x, last.current.y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
    }
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const up = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    onChange(cropped(e.currentTarget));
  };
  const clear = () => {
    const c = ref.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    onChange(null);
  };

  if (!open) {
    return (
      <button type="button" className="btn-soft min-h-[44px] w-full px-3 py-2 text-sm" onClick={() => setOpen(true)}>
        <PenLine className="h-4 w-4" aria-hidden /> {label} – digital (pilihan)
      </button>
    );
  }
  return (
    <div>
      <p className="label">{label}</p>
      <canvas
        ref={ref}
        role="img"
        aria-label={`Ruang ${label.toLowerCase()}. Lukis dengan jari, pen atau tetikus.`}
        className="h-36 w-full cursor-crosshair touch-none rounded-2xl border-2 border-dashed border-line bg-white"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-muted">{value ? 'Tandatangan dimasukkan ke dalam dokumen ini sahaja.' : 'Lukis tandatangan di dalam kotak.'}</p>
        <button type="button" className="btn-ghost min-h-[40px] px-3 py-1.5 text-sm" onClick={clear}>
          <Eraser className="h-4 w-4" aria-hidden /> Padam
        </button>
      </div>
    </div>
  );
}
