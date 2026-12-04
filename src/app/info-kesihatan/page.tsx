import { Suspense } from 'react';
import { BookOpen } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';
import { Disclaimer } from '@/components/ui/Notices';
import { LibraryClient } from '@/components/library/LibraryClient';
import { getAllArticles } from '@/lib/server-data';
import { CATEGORIES } from '@/content/articles';
import { ArticleCard } from '@/components/ui/ArticleCard';

export const revalidate = 3600;

export const metadata = pageMeta({
  title: 'Info Kesihatan Bahasa Melayu – Perpustakaan Kesihatan',
  description:
    'Perpustakaan info kesihatan dalam Bahasa Melayu: demam, denggi, darah tinggi, kencing manis, asma, HFMD, kesihatan mental dan banyak lagi. Disediakan oleh Poliklinik Flooreka Teras Jernang, Kajang.',
  path: '/info-kesihatan',
  keywords: ['info kesihatan Bahasa Melayu', 'maklumat kesihatan', 'penyakit lazim', 'denggi', 'darah tinggi', 'kencing manis'],
});

export default async function LibraryPage() {
  const articles = await getAllArticles();
  const lite = articles.map(({ slug, title, titleEn, summary, category, keywords, what, symptoms }) => ({ slug, title, titleEn, summary, category, keywords, what, symptoms }));
  return (
    <>
      <PageHeader
        title="Info Kesihatan"
        description="Cari maklumat kesihatan menggunakan istilah perubatan atau bahasa harian. Semua topik ditulis dalam Bahasa Melayu yang mudah difahami."
        crumbs={[{ name: 'Info Kesihatan', path: '/info-kesihatan' }]}
        icon={<BookOpen className="h-8 w-8" aria-hidden />}
      />
      <div className="container-x py-10">
        <Disclaimer className="mb-8" />
        <Suspense
          fallback={
            <div className="space-y-10">
              {CATEGORIES.map((c) => (
                <section key={c.id}>
                  <h2 className="mb-4 text-2xl">{c.name}</h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {articles.filter((a) => a.category === c.id).map((a) => <ArticleCard key={a.slug} a={a} />)}
                  </div>
                </section>
              ))}
            </div>
          }
        >
          <LibraryClient articles={lite} />
        </Suspense>
      </div>
    </>
  );
}
