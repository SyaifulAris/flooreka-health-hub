'use client';
import type { ReactNode } from 'react';
import { track, type AnalyticsEvent } from '@/lib/analytics';

export function TrackedLink({
  href, children, className, external, event, target,
}: { href: string; children: ReactNode; className?: string; external?: boolean; event: AnalyticsEvent; target?: string }) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => track(event, target || '')}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}
