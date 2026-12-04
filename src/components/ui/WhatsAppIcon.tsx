import { MessageCircle } from 'lucide-react';
/** Ikon sembang generik (tidak menggunakan logo jenama pihak ketiga). */
export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return <MessageCircle className={className} aria-hidden />;
}
