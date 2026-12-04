'use client';
import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { LanguageProvider } from '@/lib/i18n';
import { PrefsProvider } from './Prefs';
import { track } from '@/lib/analytics';

function PageTracker() {
  const path = usePathname();
  useEffect(() => {
    if (path && !path.startsWith('/admin')) track('page_view', path);
  }, [path]);
  return null;
}

function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if ('serviceWorker' in navigator) {
      const onLoad = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
      if (document.readyState === 'complete') onLoad();
      else window.addEventListener('load', onLoad, { once: true });
    }
  }, []);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <PrefsProvider>
        <PageTracker />
        <ServiceWorker />
        {children}
      </PrefsProvider>
    </LanguageProvider>
  );
}
