'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { CATEGORIES, searchArticles, SYNONYMS } from '@/content/articles';
import type { Article, ArticleCategory } from '@/lib/types';
import { ArticleCard } from '../ui/ArticleCard';
import { Icon } from '../ui/Icon';
import { track } from '@/lib/analytics';

type Lite = Pick<Article, 'slug' | 'title' | 'titleEn' | 'summary' | 'category' | 'keywords' | 'what' | 'symptoms'>;

const EXAMPLES = ['Kencing manis', 'Darah tinggi', 'Sakit tekak', 'Semput', 'Cirit-birit', 'Demam panas'];

export function LibraryClient({ articles }: { articles: Lite[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get('q') || '');
  const [cat, setCat] = useState<ArticleCategory | 'semua'>((params.get('kategori') as ArticleCategory) || 'semua');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set('q', q.trim());
      if (cat !== 'semua') sp.set('kategori', cat);
      router.replace(`/info-kesihatan${sp.toString() ? `?${sp}` : ''}`, { scroll: false });
      if (q.trim().length >= 3) track('search', q.trim().toLowerCase());
    }, 600);
    return () => clearTimeout(timer.current);
  }, [q, cat, router]);

  const results = useMemo(() => {
    const base = cat === 'semua' ? articles : articles.filter((a) => a.category === cat);
    return searchArticles(base as Article[], q) as Lite[];
  }, [articles, q, cat]);

  const mapped = useMemo(() => {
    const nq = q.toLowerCase().trim();
    if (!nq) return null;
    const hit = Object.entries(SYNONYMS).find(([k]) => nq.includes(k) || k === nq);
    if (!hit) return null;
    const names = hit[1].map((s) => articles.find((a) => a.slug === s)?.title).filter(Boolean);
    return names.length ? `“${hit[0]}” → ${names.join(', ')}` : null;
  }, [q, articles]);

  return (
    <div>
      <div className="card sticky top-[84px] z-20 mb-8 p-4 sm:p-5">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="flex gap-2">
          <label htmlFor="lib-search" className="sr-only">Cari topik kesihatan</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="lib-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="input pl-12 pr-12 text-lg"
              placeholder="Contoh: kencing manis, semput, demam panas…"
              autoComplete="off"
              enterKeyHint="search"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl hover:bg-brand-50 dark:hover:bg-brand-950" aria-label="Kosongkan carian">
                <X className="h-5 w-5" aria-hidden />
              </button>
            )}
          </div>
        </form>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Tapis kategori">
          {[{ id: 'semua' as const, name: 'Semua', icon: 'Sparkles' }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              aria-pressed={cat === c.id}
              className={`chip shrink-0 whitespace-nowrap border py-2 transition ${cat === c.id ? 'border-brand-600 bg-brand-600 text-white' : 'bg-transparent border-line hover:bg-brand-50 dark:hover:bg-brand-950'}`}
            >
              <Icon name={c.icon} className="h-4 w-4" /> {c.name}
            </button>
          ))}
        </div>
        {!q && (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            Cuba:{' '}
            {EXAMPLES.map((e) => (
              <button key={e} type="button" onClick={() => setQ(e)} className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-800 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-200">
                {e}
              </button>
            ))}
          </p>
        )}
        {mapped && <p className="mt-3 text-sm font-semibold text-brand-700 dark:text-brand-300">💡 {mapped}</p>}
      </div>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        {results.length} topik {q ? `untuk “${q}”` : 'tersedia'}
      </p>

      {results.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-xl font-bold">Tiada topik ditemui</p>
          <p className="mt-2 text-muted">Cuba perkataan lain atau semak ejaan. Anda juga boleh bertanya kepada doktor semasa lawatan ke klinik.</p>
        </div>
      ) : q || cat !== 'semua' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((a) => <ArticleCard key={a.slug} a={a} />)}
        </div>
      ) : (
        <div className="space-y-12">
          {CATEGORIES.map((c) => (
            <section key={c.id} aria-labelledby={`cat-${c.id}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className={`icon-tile bg-gradient-to-br ${c.color}`}><Icon name={c.icon} className="h-6 w-6" /></span>
                <h2 id={`cat-${c.id}`} className="text-2xl">{c.name}</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {articles.filter((a) => a.category === c.id).map((a) => <ArticleCard key={a.slug} a={a} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
