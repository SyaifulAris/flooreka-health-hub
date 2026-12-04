'use client';
import { useEffect, useState } from 'react';
import { Volume2, Square, Printer } from 'lucide-react';
import { ShareButtons } from '../ui/ShareButtons';
import { track } from '@/lib/analytics';

export function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => track('article_view', slug), [slug]);
  return null;
}

/** Text-to-speech (jika disokong peranti), cetak dan kongsi. */
export function ArticleTools({ text, title }: { text: string; title: string }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);
  const speak = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const voices = synth.getVoices();
    const voice = voices.find((v) => /^ms|^id/i.test(v.lang)) || null; // Melayu, atau Indonesia sebagai sandaran
    // Pecahkan teks kepada ayat untuk mengelakkan had panjang pada sesetengah pelayar
    const chunks = text.match(/[^.!?]+[.!?]*/g) || [text];
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c.trim());
      u.lang = voice?.lang || 'ms-MY';
      if (voice) u.voice = voice;
      u.rate = 0.95;
      if (i === chunks.length - 1) u.onend = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
  };
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      {supported && (
        <button type="button" onClick={speak} className="btn-soft min-h-[44px] px-3 py-2 text-sm" aria-pressed={speaking}>
          {speaking ? <Square className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />} {speaking ? 'Henti bacaan' : 'Dengar artikel'}
        </button>
      )}
      <button type="button" onClick={() => window.print()} className="btn-soft min-h-[44px] px-3 py-2 text-sm">
        <Printer className="h-4 w-4" aria-hidden /> Cetak
      </button>
      <ShareButtons text={`${title} – info kesihatan daripada Poliklinik Flooreka Teras Jernang`} compact />
    </div>
  );
}
