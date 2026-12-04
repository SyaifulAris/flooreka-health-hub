import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { breadcrumbLd, jsonLd } from '@/lib/seo';
import type { ReactNode } from 'react';

export function PageHeader({
  title, description, crumbs, icon, children, tone = 'brand',
}: {
  title: ReactNode; description?: ReactNode; crumbs: { name: string; path: string }[]; icon?: ReactNode; children?: ReactNode; tone?: 'brand' | 'play';
}) {
  const all = [{ name: 'Utama', path: '/' }, ...crumbs];
  return (
    <section className={`relative overflow-hidden border-b border-line ${tone === 'play' ? 'game-surface' : 'bg-gradient-to-br from-brand-50 via-[rgb(var(--bg))] to-leaf-50 dark:from-brand-950 dark:via-[rgb(var(--bg))] dark:to-ink-950'}`}>
      <div className="dotted-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-800/30" aria-hidden />
      <div className="container-x relative py-10 sm:py-14">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd(all))} />
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-4 w-4 opacity-60" aria-hidden />}
                {i === all.length - 1 ? (
                  <span aria-current="page" className="font-semibold text-[rgb(var(--text))]">{c.name}</span>
                ) : (
                  <Link href={c.path} className="inline-flex items-center gap-1 hover:text-brand-700 hover:underline dark:hover:text-brand-300">
                    {i === 0 && <Home className="h-4 w-4" aria-hidden />} {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-3xl items-start gap-4">
            {icon && <div className="icon-tile hidden h-16 w-16 bg-white text-brand-600 shadow-soft dark:bg-brand-900 dark:text-brand-200 sm:grid">{icon}</div>}
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl">{title}</h1>
              {description && <p className="mt-3 text-lg text-muted">{description}</p>}
            </div>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
