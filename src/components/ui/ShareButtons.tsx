'use client';
import { useState } from 'react';
import { Share2, Link2, Check } from 'lucide-react';
import { track } from '@/lib/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

export function ShareButtons({ text, url, compact = false }: { text: string; url?: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const getUrl = () => url || (typeof window !== 'undefined' ? window.location.href : '');
  const shareWa = () => {
    track('tip_share', 'whatsapp');
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n\n${getUrl()}`)}`, '_blank', 'noopener,noreferrer');
  };
  const shareNative = async () => {
    track('tip_share', 'native');
    try {
      if (navigator.share) await navigator.share({ text, url: getUrl() });
      else throw new Error('x');
    } catch {
      copy();
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${getUrl()}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const cls = compact ? 'btn-soft min-h-[44px] px-3 py-2 text-sm' : 'btn-soft';
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={shareWa} className={`${cls} !bg-emerald-50 !text-emerald-800 hover:!bg-emerald-100 dark:!bg-emerald-950 dark:!text-emerald-200`}>
        <WhatsAppIcon className="h-4 w-4" /> WhatsApp
      </button>
      <button type="button" onClick={shareNative} className={cls}>
        <Share2 className="h-4 w-4" aria-hidden /> Kongsi
      </button>
      <button type="button" onClick={copy} className={cls} aria-live="polite">
        {copied ? <Check className="h-4 w-4" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />} {copied ? 'Disalin' : 'Salin'}
      </button>
    </div>
  );
}
