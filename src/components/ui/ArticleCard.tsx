import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Article } from '@/lib/types';
import { CATEGORIES } from '@/content/articles';
import { Icon } from './Icon';

export function ArticleCard({ a }: { a: Pick<Article, 'slug' | 'title' | 'titleEn' | 'summary' | 'category'> }) {
  const cat = CATEGORIES.find((c) => c.id === a.category)!;
  return (
    <Link href={`/info-kesihatan/${a.slug}`} className="card card-hover group flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className={`icon-tile bg-gradient-to-br ${cat.color}`}>
          <Icon name={cat.icon} className="h-6 w-6" />
        </span>
        <span className="text-xs font-semibold text-muted">{cat.name}</span>
      </div>
      <h3 className="text-lg group-hover:text-brand-700 dark:group-hover:text-brand-300">{a.title}</h3>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{a.titleEn}</p>
      <p className="mt-2 line-clamp-3 flex-1 text-[0.95rem] text-muted">{a.summary}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">
        Baca lanjut <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}
